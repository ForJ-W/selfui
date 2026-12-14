"""Generate standard English GitHub-style release notes and publish to Forgejo Releases."""
from __future__ import annotations

import json
import os
from pathlib import Path
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

USER_AGENT = "pub-release-notes-action/1"
MAX_API_BYTES = 8 * 1024 * 1024
MAX_AI_PROMPT_CHARS = 8000
MAX_COMMITS = 100
DEFAULT_TIMEOUT = 25.0

REPO_RE = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")
VERSION_RE = re.compile(
    r"^v?(?P<nums>(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){1,4})"
    r"(?:-(?P<pre>[0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$"
)
CONVENTIONAL_RE = re.compile(
    r"^(?P<type>[A-Za-z][A-Za-z0-9_-]*)(?:\((?P<scope>[^)]+)\))?(?P<bang>!)?:\s*(?P<desc>.+)$"
)
PR_REF_RE = re.compile(r"\(#([1-9][0-9]*)\)")

BUILTIN_CATEGORY_ORDER = (
    "Breaking Changes",
    "Features",
    "Bug Fixes",
    "Performance & Refactoring",
    "Documentation",
    "Build, CI & Maintenance",
    "Other Changes",
)

TYPE_TO_CATEGORY = {
    "feat": "Features",
    "feature": "Features",
    "fix": "Bug Fixes",
    "bugfix": "Bug Fixes",
    "hotfix": "Bug Fixes",
    "perf": "Performance & Refactoring",
    "refactor": "Performance & Refactoring",
    "docs": "Documentation",
    "doc": "Documentation",
    "ci": "Build, CI & Maintenance",
    "build": "Build, CI & Maintenance",
    "chore": "Build, CI & Maintenance",
    "style": "Build, CI & Maintenance",
    "test": "Build, CI & Maintenance",
    "tests": "Build, CI & Maintenance",
    "ops": "Build, CI & Maintenance",
    "deps": "Build, CI & Maintenance",
}


class Failure(RuntimeError):
    """Non-secret operational error for release notes generation or publication."""


def _secret_variants(secrets):
    variants = []
    for raw in secrets:
        if not raw:
            continue
        variants.extend((raw, urllib.parse.quote(raw, safe=""), json.dumps(raw)[1:-1]))
    return sorted(set(v for v in variants if v), key=len, reverse=True)


def redact(text, secrets=()):
    result = str(text)
    for item in _secret_variants(secrets):
        result = result.replace(item, "[REDACTED]")
    result = re.sub(r"(https?://[^?\s\"'<>]+)\?[^\s\"'<>]+", r"\1?[REDACTED]", result)
    return result


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def checked_origin(value):
    parsed = urllib.parse.urlsplit((value or "").strip())
    if parsed.scheme not in ("http", "https") or not parsed.netloc or parsed.username or parsed.password:
        raise Failure("Invalid Forgejo server URL")
    if parsed.scheme == "http" and parsed.hostname not in ("127.0.0.1", "localhost", "::1"):
        raise Failure("Forgejo server URL must use HTTPS")
    return f"{parsed.scheme}://{parsed.netloc}"


def checked_repo(value):
    repo = (value or "").strip()
    if not REPO_RE.fullmatch(repo):
        raise Failure(f"Invalid Forgejo repository: {repo!r}")
    return repo


def parse_version(tag):
    match = VERSION_RE.fullmatch((tag or "").strip())
    if not match:
        return None
    nums = tuple(int(part) for part in match.group("nums").split("."))
    pre_raw = match.group("pre")
    if pre_raw is None:
        return (nums, True, ())
    pre_parts = []
    for item in pre_raw.split("."):
        if item.isdigit():
            pre_parts.append((0, int(item), ""))
        else:
            pre_parts.append((1, 0, item))
    return (nums, False, tuple(pre_parts))


def compare_versions(a, b):
    """Compare two parsed version tuples (-1, 0, 1), normalizing tuple lengths."""
    nums_a, stable_a, pre_a = a
    nums_b, stable_b, pre_b = b
    width = max(len(nums_a), len(nums_b))
    pad_a = nums_a + (0,) * (width - len(nums_a))
    pad_b = nums_b + (0,) * (width - len(nums_b))
    if pad_a != pad_b:
        return -1 if pad_a < pad_b else 1
    if stable_a != stable_b:
        return 1 if stable_a else -1
    if pre_a == pre_b:
        return 0
    return -1 if pre_a < pre_b else 1


def select_previous_tag(curr_tag, tag_names):
    candidates = [name for name in tag_names if name and name != curr_tag]
    if not candidates:
        return None
    curr_ver = parse_version(curr_tag)
    if curr_ver is None:
        return candidates[0]

    parsed = []
    for name in candidates:
        ver = parse_version(name)
        if ver is not None and compare_versions(ver, curr_ver) < 0:
            parsed.append((ver, name))
    if not parsed:
        return None

    # Sort descending using a simple key wrapper so varying lengths compare cleanly.
    from functools import cmp_to_key

    parsed.sort(key=cmp_to_key(lambda left, right: compare_versions(left[0], right[0])), reverse=True)
    curr_is_stable = curr_ver[1]
    if curr_is_stable:
        for ver, name in parsed:
            if ver[1]:
                return name
    return parsed[0][1]


class ForgejoClient:
    def __init__(self, server_url, token="", secrets=()):
        self.origin = checked_origin(server_url)
        self.token = (token or "").strip()
        if self.token and re.search(r"[\r\n\0]", self.token):
            raise Failure("Invalid Forgejo token")
        self.secrets = list(secrets) + ([self.token] if self.token else [])
        self.opener = urllib.request.build_opener(NoRedirect())

    def request_json(self, method, path, *, payload=None, allow_statuses=(200,)):
        headers = {"Accept": "application/json", "User-Agent": USER_AGENT}
        if self.token:
            headers["Authorization"] = "token " + self.token
        data = None
        if payload is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(self.origin + path, data=data, headers=headers, method=method)
        try:
            with self.opener.open(req, timeout=30) as resp:
                raw = resp.read(MAX_API_BYTES + 1)
                if len(raw) > MAX_API_BYTES:
                    raise Failure(f"Forgejo response exceeded {MAX_API_BYTES} bytes")
                return resp.status, (json.loads(raw) if raw else None)
        except urllib.error.HTTPError as exc:
            body = exc.read(4096)
            if exc.code in allow_statuses:
                return exc.code, (json.loads(body) if body else None)
            detail = redact(body.decode("utf-8", "replace")[:300], self.secrets)
            raise Failure(f"Forgejo API {method} {path} failed with HTTP {exc.code}: {detail}") from None
        except (urllib.error.URLError, TimeoutError) as exc:
            raise Failure(f"Forgejo API {method} {path} failed: {redact(exc, self.secrets)}") from None

    def list_tags(self, repo):
        names = []
        for page in range(1, 21):
            _, items = self.request_json(
                "GET",
                f"/api/v1/repos/{repo}/tags?limit=100&page={page}",
            )
            if not isinstance(items, list) or not items:
                break
            for item in items:
                name = item.get("name") if isinstance(item, dict) else None
                if isinstance(name, str) and name:
                    names.append(name)
            if len(items) < 100:
                break
        return names

    def compare(self, repo, prev_tag, curr_tag):
        spec = f"{urllib.parse.quote(prev_tag, safe='')}...{urllib.parse.quote(curr_tag, safe='')}"
        status, data = self.request_json("GET", f"/api/v1/repos/{repo}/compare/{spec}", allow_statuses=(200, 404))
        if status != 200 or not isinstance(data, dict):
            return [], []
        commits = data.get("commits") if isinstance(data.get("commits"), list) else []
        files = data.get("files") if isinstance(data.get("files"), list) else []
        return commits, files

    def recent_commits(self, repo, ref):
        query = urllib.parse.urlencode({"sha": ref, "limit": 50})
        status, data = self.request_json("GET", f"/api/v1/repos/{repo}/commits?{query}", allow_statuses=(200, 404))
        if status != 200 or not isinstance(data, list):
            return []
        return data

    def upsert_release(self, target_repo, tag, *, commit, name, body, prerelease):
        encoded_tag = urllib.parse.quote(tag, safe="")
        status, existing = self.request_json(
            "GET",
            f"/api/v1/repos/{target_repo}/releases/tags/{encoded_tag}",
            allow_statuses=(200, 404),
        )
        if status == 404 or not isinstance(existing, dict):
            payload = {
                "tag_name": tag,
                "name": name,
                "body": body,
                "draft": False,
                "prerelease": bool(prerelease),
            }
            if commit:
                payload["target_commitish"] = commit
            _, created = self.request_json(
                "POST",
                f"/api/v1/repos/{target_repo}/releases",
                payload=payload,
                allow_statuses=(201,),
            )
            return created
        release_id = existing.get("id")
        if not isinstance(release_id, int):
            raise Failure("Forgejo existing release has invalid id")
        _, updated = self.request_json(
            "PATCH",
            f"/api/v1/repos/{target_repo}/releases/{release_id}",
            payload={
                "name": name,
                "body": body,
                "draft": False,
                "prerelease": bool(prerelease),
            },
            allow_statuses=(200,),
        )
        return updated


def load_release_config(path_str):
    """Parse minimal subset of GitHub/Forgejo .forgejo/release.yml without PyYAML."""
    candidates = []
    if path_str:
        candidates.append(Path(path_str))
    if path_str == ".forgejo/release.yml":
        candidates.append(Path(".github/release.yml"))
    chosen = next((p for p in candidates if p.is_file()), None)
    config = {"exclude_authors": set(), "exclude_prefixes": set(), "categories": []}
    if chosen is None:
        return config

    lines = chosen.read_text(encoding="utf-8", errors="replace").splitlines()
    section = None
    sub = None
    current_cat = None
    current_list_key = None
    list_indent = -1

    def clean_scalar(val):
        val = val.strip()
        if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
            return val[1:-1]
        return val

    def add_inline_list(target_set, raw_val, *, strip_at=False):
        if raw_val.startswith("[") and raw_val.endswith("]"):
            for item in raw_val[1:-1].split(","):
                if item.strip():
                    val = clean_scalar(item).lower()
                    target_set.add(val.lstrip("@") if strip_at else val)
            return True
        return False

    for raw in lines:
        if not raw.strip() or raw.lstrip().startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        stripped = raw.strip()
        if indent == 0 and stripped.endswith(":"):
            section = stripped[:-1]
            sub = None
            current_cat = None
            current_list_key = None
            list_indent = -1
            continue
        if section != "changelog":
            continue
        if indent == 2 and stripped.endswith(":"):
            sub = stripped[:-1]
            current_cat = None
            current_list_key = None
            list_indent = -1
            continue
        if sub == "exclude":
            if ":" in stripped and not stripped.startswith("- "):
                key, val = stripped.split(":", 1)
                key = key.strip()
                val = val.strip()
                if key == "authors":
                    if add_inline_list(config["exclude_authors"], val, strip_at=True):
                        current_list_key = None
                    else:
                        current_list_key = key
                        list_indent = indent
                elif key in ("labels", "prefixes"):
                    if add_inline_list(config["exclude_prefixes"], val):
                        current_list_key = None
                    else:
                        current_list_key = key
                        list_indent = indent
            elif stripped.startswith("- ") and current_list_key == "authors" and indent > list_indent:
                config["exclude_authors"].add(clean_scalar(stripped[2:]).lstrip("@").lower())
            elif stripped.startswith("- ") and current_list_key in ("labels", "prefixes") and indent > list_indent:
                config["exclude_prefixes"].add(clean_scalar(stripped[2:]).lower())
        elif sub == "categories":
            if stripped.startswith("- ") and current_list_key in ("labels", "prefixes") and indent > list_indent and current_cat is not None:
                current_cat["prefixes"].add(clean_scalar(stripped[2:]).lower())
            elif stripped.startswith("- "):
                rest = stripped[2:].strip()
                current_cat = {"title": "", "prefixes": set()}
                config["categories"].append(current_cat)
                current_list_key = None
                list_indent = -1
                if rest.startswith("title:"):
                    current_cat["title"] = clean_scalar(rest.split(":", 1)[1])
            elif current_cat is not None:
                if stripped.startswith("title:"):
                    current_cat["title"] = clean_scalar(stripped.split(":", 1)[1])
                    current_list_key = None
                    list_indent = -1
                elif ":" in stripped:
                    key, val = stripped.split(":", 1)
                    key = key.strip()
                    val = val.strip()
                    if key in ("labels", "prefixes"):
                        if add_inline_list(current_cat["prefixes"], val):
                            current_list_key = None
                            list_indent = -1
                        else:
                            current_list_key = key
                            list_indent = indent
    config["categories"] = [c for c in config["categories"] if c["title"]]
    return config


def _commit_fields(entry):
    if not isinstance(entry, dict):
        return None
    sha = entry.get("sha") or entry.get("id") or ""
    commit_obj = entry.get("commit") if isinstance(entry.get("commit"), dict) else {}
    message = commit_obj.get("message") or entry.get("message") or ""
    if not sha or not message:
        return None
    subject = message.splitlines()[0].strip()
    body = "\n".join(message.splitlines()[1:]).strip()
    author_obj = entry.get("author") if isinstance(entry.get("author"), dict) else {}
    login = (author_obj.get("login") or author_obj.get("username") or "").strip()
    git_author = (commit_obj.get("author") or {}).get("name") or ""
    author_display = f"@{login}" if login else (git_author.strip() or "unknown")
    match = CONVENTIONAL_RE.match(subject)
    ctype = match.group("type").lower() if match else ""
    breaking = bool((match and match.group("bang")) or re.search(r"(?m)^BREAKING[ -]CHANGE:", body))
    return {
        "sha": sha,
        "short_sha": sha[:7],
        "subject": subject,
        "type": ctype,
        "breaking": breaking,
        "author": author_display,
        "author_key": (login or git_author).strip().lstrip("@").lower(),
    }


def categorize_commits(raw_commits, config):
    parsed = []
    seen_sha = set()
    for entry in raw_commits:
        info = _commit_fields(entry)
        if not info or info["sha"] in seen_sha:
            continue
        seen_sha.add(info["sha"])
        if info["author_key"] in config["exclude_authors"]:
            continue
        if info["type"] and info["type"] in config["exclude_prefixes"]:
            continue
        parsed.append(info)

    custom_cats = config.get("categories") or []
    grouped = {}
    if custom_cats:
        for cat in custom_cats:
            grouped[cat["title"]] = []
        grouped["Other Changes"] = []
        for info in parsed:
            placed = False
            if info["breaking"]:
                for cat in custom_cats:
                    if "breaking" in cat["prefixes"]:
                        grouped[cat["title"]].append(info)
                        placed = True
                        break
            if not placed:
                for cat in custom_cats:
                    if info["type"] and info["type"] in cat["prefixes"]:
                        grouped[cat["title"]].append(info)
                        placed = True
                        break
                    if "*" in cat["prefixes"]:
                        grouped[cat["title"]].append(info)
                        placed = True
                        break
            if not placed:
                grouped["Other Changes"].append(info)
        ordered = [(title, items) for title, items in grouped.items() if items]
        return parsed, ordered

    for title in BUILTIN_CATEGORY_ORDER:
        grouped[title] = []
    for info in parsed:
        if info["breaking"]:
            grouped["Breaking Changes"].append(info)
        else:
            category = TYPE_TO_CATEGORY.get(info["type"], "Other Changes")
            grouped[category].append(info)
    ordered = [(title, grouped[title]) for title in BUILTIN_CATEGORY_ORDER if grouped[title]]
    return parsed, ordered


def format_commit_bullet(info, server_url, repo):
    subject = PR_REF_RE.sub(
        lambda m: f"[#{m.group(1)}]({server_url}/{repo}/pulls/{m.group(1)})",
        info["subject"],
    )
    return f"* {subject} by {info['author']} in [`{info['short_sha']}`]({server_url}/{repo}/commit/{info['sha']})"


def generate_ai_highlights(
    *,
    base_url,
    model,
    api_key,
    timeout,
    repo,
    tag,
    prev_tag,
    commits,
    files,
    secrets=(),
):
    if not (base_url and model and api_key):
        return None
    if not commits:
        return None
    try:
        timeout_sec = max(5.0, min(120.0, float(timeout or DEFAULT_TIMEOUT)))
    except ValueError:
        timeout_sec = DEFAULT_TIMEOUT

    url = base_url.strip().rstrip("/")
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc or parsed.username or parsed.password:
        print("[release-notes] Skipping AI highlights: invalid ai-base-url", file=sys.stderr)
        return None
    if parsed.scheme == "http" and parsed.hostname not in ("127.0.0.1", "localhost", "::1"):
        print("[release-notes] Skipping AI highlights: ai-base-url must use HTTPS", file=sys.stderr)
        return None
    if not url.endswith("/chat/completions"):
        url += "/chat/completions"

    commit_lines = [f"- {c['subject']}" for c in commits[:60]]
    file_names = [f.get("filename") for f in (files or []) if isinstance(f, dict) and f.get("filename")]
    context = (
        f"Repository: {repo}\nRelease: {tag}\nPrevious tag: {prev_tag or 'none'}\n\n"
        f"Commits ({len(commits)} total):\n" + "\n".join(commit_lines)
    )
    if file_names:
        context += "\n\nChanged files sample:\n" + "\n".join(f"- {name}" for name in file_names[:40])
    context = redact(context[:MAX_AI_PROMPT_CHARS], secrets)

    payload = {
        "model": model.strip(),
        "temperature": 0.2,
        "max_tokens": 350,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You write concise English GitHub Release Highlights from commit subjects. "
                    "Output strictly 2 to 5 markdown bullet points starting with '- '. "
                    "Summarize key user-facing features, bug fixes, or architectural changes. "
                    "Do not output headings, code fences, intro text, commit SHAs, version numbers, digests, or URLs. "
                    "Never invent changes not evidenced in the commit list."
                ),
            },
            {"role": "user", "content": context},
        ],
    }

    last_err = None
    for attempt in range(2):
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": "Bearer " + api_key.strip(),
                "Content-Type": "application/json",
                "User-Agent": USER_AGENT,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
                raw = json.loads(resp.read(256 * 1024))
            content = (
                raw.get("choices", [{}])[0]
                .get("message", {})
                .get("content", "")
            )
            cleaned = _sanitize_ai_highlights(content)
            if cleaned:
                return cleaned
            return None
        except urllib.error.HTTPError as exc:
            last_err = f"HTTP {exc.code}"
            if exc.code in (429, 500, 502, 503, 504) and attempt == 0:
                continue
            break
        except (urllib.error.URLError, TimeoutError, ValueError, KeyError, IndexError) as exc:
            last_err = redact(exc, secrets)
            if attempt == 0:
                continue
            break
    print(f"[release-notes] AI highlights unavailable ({last_err}); using deterministic notes", file=sys.stderr)
    return None


def _sanitize_ai_highlights(text):
    if not isinstance(text, str):
        return None
    lines = []
    for raw in text.strip().splitlines():
        line = raw.strip()
        if not line or line.startswith("```") or line.lower().startswith("#"):
            continue
        if line.startswith("* "):
            line = "- " + line[2:]
        if not line.startswith("- "):
            line = "- " + line.lstrip("•").strip()
        if len(line) > 2:
            lines.append(line)
    if not lines:
        return None
    return "\n".join(lines[:5])


def _parse_receipt_list(value):
    if not value:
        return []
    return [Path(part.strip()) for part in re.split(r"[\s,]+", value.strip()) if part.strip()]


def format_artifacts_section(receipt_paths):
    lines = []
    for path in receipt_paths:
        if not path.is_file():
            print(f"[release-notes] Receipt not found (skipping): {path}", file=sys.stderr)
            continue
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            print(f"[release-notes] Invalid JSON receipt (skipping): {path}", file=sys.stderr)
            continue
        if not isinstance(data, dict):
            continue

        # 1. SelfUI / npm multi-package receipt
        if isinstance(data.get("packages"), list):
            for pkg in data["packages"]:
                if isinstance(pkg, dict) and pkg.get("name"):
                    ver = pkg.get("version") or data.get("version") or ""
                    integ = pkg.get("integrity") or ""
                    suffix = f" (`{integ}`)" if integ else ""
                    lines.append(f"* npm package: `{pkg['name']}@{ver}`{suffix}")
            continue

        # 2. Container OCI receipt (pipeline.py registry-report.json or image.py image.json)
        if data.get("registryDigest") and (data.get("versionRef") or data.get("image")):
            ref = data.get("versionRef") or data.get("image")
            digest = data["registryDigest"]
            platforms = data.get("platforms") or data.get("architectures")
            plat_str = ""
            if isinstance(platforms, dict):
                plat_str = ", ".join(sorted(platforms.keys()))
            elif isinstance(platforms, list):
                plat_str = ", ".join(f"linux/{p}" if "/" not in str(p) else str(p) for p in platforms)
            plat_note = f" ({plat_str})" if plat_str else ""
            lines.append(f"* OCI image: `{ref}` (`{digest}`){plat_note}")
            if data.get("latestRef"):
                lines.append(f"* Latest tag: `{data['latestRef']}`")
            if data.get("publicLatestRef"):
                lines.append(f"* Public mirror: `{data['publicLatestRef']}` (`{data.get('publicLatestDigest') or digest}`)")
            continue

        # 3. ZuO Runner HOST binaries receipt (host-release.json)
        if isinstance(data.get("artifacts"), dict) and data.get("manifestURL"):
            for key, entry in sorted(data["artifacts"].items()):
                if isinstance(entry, dict) and entry.get("url"):
                    lines.append(f"* HOST asset `{key}`: {entry['url']} (`sha256:{entry.get('sha256', '')}`)")
            lines.append(f"* HOST manifest: {data['manifestURL']} (`sha256:{data.get('manifestSHA256', '')}`)")
            continue

        # 4. GPTP release-proof.json (artifacts: {platform: {name, size, sha256}})
        if isinstance(data.get("artifacts"), dict) and data.get("version"):
            for platform, entry in data["artifacts"].items():
                if isinstance(entry, dict) and entry.get("name"):
                    size_mib = entry.get("size", 0) / (1024 * 1024)
                    lines.append(
                        f"* `{entry['name']}` ({platform}, {size_mib:.1f} MiB): `sha256:{entry.get('sha256', '')}`"
                    )
            continue

        # 5. GPTP latest.json (platforms: {platform: {url, sha256}})
        if isinstance(data.get("platforms"), dict) and data.get("version"):
            for platform, entry in data["platforms"].items():
                if isinstance(entry, dict) and entry.get("sha256"):
                    lines.append(f"* `{platform}` installer: `sha256:{entry['sha256']}`")
            continue

        # 6. Deploy bundle receipt (wen-server / wen-web artifacts/ci/artifact.json or manifest.json)
        if data.get("component") and data.get("sha256") and data.get("size"):
            size_mib = data["size"] / (1024 * 1024)
            lines.append(
                f"* Deployment bundle (`{data['component']}`, {size_mib:.1f} MiB): `sha256:{data['sha256']}`"
            )
            continue
        if isinstance(data.get("files"), dict) and data.get("commit"):
            bundle_sha = data["files"].get("bundle.tar.gz") or data["files"].get("site.tar.gz")
            if bundle_sha:
                archive_name = "bundle.tar.gz" if "bundle.tar.gz" in data["files"] else "site.tar.gz"
                lines.append(f"* Deployment archive `{archive_name}`: `sha256:{bundle_sha}`")
            elif data.get("version"):
                lines.append(f"* Verified build `{data['version']}` (`{data['commit'][:12]}`)")
            continue

    return lines


def render_release_notes(
    *,
    server_url,
    repo,
    tag,
    commit,
    prev_tag,
    grouped_commits,
    highlights,
    artifact_lines,
):
    parts = []
    if highlights:
        parts.append("## Highlights\n\n" + highlights)

    if grouped_commits:
        changelog_sections = ["## What's Changed"]
        for title, items in grouped_commits:
            changelog_sections.append(f"### {title}\n" + "\n".join(format_commit_bullet(item, server_url, repo) for item in items))
        parts.append("\n\n".join(changelog_sections))
    elif prev_tag:
        parts.append(f"## What's Changed\n\n* No commit differences between `{prev_tag}` and `{tag}`.")
    else:
        parts.append(f"## What's Changed\n\n* Initial tracked release at `{commit or tag}`.")

    if artifact_lines:
        parts.append("## Artifacts & Checksums\n\n" + "\n".join(artifact_lines))

    if prev_tag:
        compare_url = f"{server_url}/{repo}/compare/{urllib.parse.quote(prev_tag, safe='')}...{urllib.parse.quote(tag, safe='')}"
        parts.append(f"**Full Changelog**: {compare_url}")
    elif commit:
        parts.append(f"**Commit**: `{commit}`")

    return "\n\n".join(parts).strip() + "\n"


def determine_prerelease(mode, tag):
    mode = (mode or "auto").strip().lower()
    if mode == "true":
        return True
    if mode == "false":
        return False
    parsed = parse_version(tag)
    if parsed is not None:
        return not parsed[1]
    return False


def release_title_for(tag):
    return tag if tag.startswith("v") else f"v{tag}"


def write_github_output(values):
    out_path = os.environ.get("GITHUB_OUTPUT")
    if not out_path:
        return
    with Path(out_path).open("a", encoding="utf-8") as handle:
        for key, value in values.items():
            handle.write(f"{key}={value}\n")


def write_step_summary(markdown):
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if not summary_path:
        return
    with Path(summary_path).open("a", encoding="utf-8") as handle:
        handle.write(markdown + "\n")


def run_from_env(environ=None):
    env = environ if environ is not None else os.environ
    server_url = checked_origin(env.get("RN_SERVER_URL") or "https://for.shenmo.club")
    repo = checked_repo(env.get("RN_REPOSITORY") or env.get("GITHUB_REPOSITORY") or "")
    target_repo = checked_repo(env.get("RN_TARGET_REPOSITORY") or repo)
    tag = (env.get("RN_TAG") or env.get("GITHUB_REF_NAME") or "").strip()
    if not tag:
        raise Failure("Missing release tag")
    commit = (env.get("RN_COMMIT") or env.get("GITHUB_SHA") or "").strip()
    token = (env.get("RN_TOKEN") or "").strip()
    publish = (env.get("RN_PUBLISH") or "true").strip().lower() != "false"
    output_file = Path((env.get("RN_OUTPUT_FILE") or "artifacts/ci/release-notes.md").strip())
    body_file = (env.get("RN_BODY_FILE") or "").strip()
    ai_key = (env.get("RN_AI_API_KEY") or "").strip()
    secrets = [s for s in (token, ai_key) if s]

    client = ForgejoClient(server_url, token=token, secrets=secrets)
    prev_tag = ""

    if body_file:
        body_path = Path(body_file)
        if not body_path.is_file():
            raise Failure(f"Release notes body-file does not exist: {body_file}")
        markdown = body_path.read_text(encoding="utf-8")
    else:
        tags = client.list_tags(repo)
        prev = select_previous_tag(tag, tags)
        prev_tag = prev or ""
        if prev:
            raw_commits, files = client.compare(repo, prev, tag)
        else:
            raw_commits = client.recent_commits(repo, commit or tag)
            files = []
        config = load_release_config((env.get("RN_CONFIG") or ".forgejo/release.yml").strip())
        parsed_commits, grouped = categorize_commits(raw_commits, config)
        highlights = generate_ai_highlights(
            base_url=env.get("RN_AI_BASE_URL") or "",
            model=env.get("RN_AI_MODEL") or "",
            api_key=ai_key,
            timeout=env.get("RN_AI_TIMEOUT") or str(DEFAULT_TIMEOUT),
            repo=repo,
            tag=tag,
            prev_tag=prev_tag,
            commits=parsed_commits,
            files=files,
            secrets=secrets,
        )
        artifact_lines = format_artifacts_section(_parse_receipt_list(env.get("RN_RECEIPTS") or ""))
        markdown = render_release_notes(
            server_url=server_url,
            repo=repo,
            tag=tag,
            commit=commit,
            prev_tag=prev_tag,
            grouped_commits=grouped,
            highlights=highlights,
            artifact_lines=artifact_lines,
        )

    if not body_file or Path(body_file).resolve() != output_file.resolve():
        output_file.parent.mkdir(parents=True, exist_ok=True)
        output_file.write_text(markdown, encoding="utf-8")

    release_url = ""
    if publish:
        if not token:
            raise Failure("Missing Forgejo token required to publish release notes")
        result = client.upsert_release(
            target_repo,
            tag,
            commit=commit,
            name=release_title_for(tag),
            body=markdown,
            prerelease=determine_prerelease(env.get("RN_PRERELEASE"), tag),
        )
        if isinstance(result, dict):
            release_url = result.get("html_url") or ""
        print(f"Published Forgejo release notes for {target_repo} {tag}: {release_url or '(created/updated)'}")
    else:
        print(f"Generated release notes at {output_file} (publish=false)")

    write_github_output({
        "notes-file": output_file.as_posix(),
        "previous-tag": prev_tag,
        "release-url": release_url,
    })
    write_step_summary(markdown)
    return {"notes_file": output_file.as_posix(), "previous_tag": prev_tag, "release_url": release_url, "markdown": markdown}


def main():
    try:
        run_from_env()
        return 0
    except Failure as exc:
        print(f"Release notes failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
