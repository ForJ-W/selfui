# Release and reference governance

> 本仓库的分支、版本与 tag 唯一规范：[BRANCH_TAG_POLICY.md](../../BRANCH_TAG_POLICY.md)。若本文件其他描述与其冲突，以该文件为准。

Effective for new CI changes from 2026-11-14. Historical immutable releases remain valid.

- Self-developed applications and image-packaging repositories use exactly one long-lived branch, `main`.
- This repository has exactly one long-lived branch; its project-specific branch, version increment, and tag rules are defined in BRANCH_TAG_POLICY.md.
- Do not create or push version-maintenance, `release/*`, `feature/*`, `fix/*`, `hotfix/*`, `nai`, or other long-lived branches.
- Release only from an immutable `X.Y.Z` tag on the exact commit of `main`. The tag must equal the committed version shared by all five npm packages, without `v`, a prerelease suffix, or a fourth segment.
- Do not use `release/*` tags for publication. Historical tags are read-only and must not be moved, recreated, or deleted.
- Branch checks run only on `main`. Version-tag jobs are the only automatic release path and must verify the live tag, exact commit, `main` ancestry, committed product version where applicable, successful checks, and artifact digests. Missing executors, credentials, or architecture support fail closed.
- Build verified artifacts once, then publish or promote those exact artifacts. Release receipts record the commit, product version, release tag, CI build, and content digest.
- OneDev preserves ordinary builds for 7 days, failed/cancelled/timed-out builds for 14 days, and the latest 3 successful builds per job and canonical branch. All tag builds and the recorded CMP native-DMG check are preserved; dependency cache retention is 7 days.
- Never rewrite repository history, force-push, delete published or pinned tags, run server GC/prune, or delete active worktrees without a separately reviewed scope.

## This repository

Maintenance branch: `main`. New release tag format: `X.Y.Z`. Historical tags are read-only. The tag release and npm publication do not deploy production.

## Reuse of branch CI on version tags

`ci` runs on `main`. `publish` never schedules that job on a tag. It accepts only the successful OneDev build from `refs/heads/main` for this project and the exact tagged commit, and records the source build number in `artifacts/ci/source-ci.json`. The gate uses the existing OneDev job secret `access-token`. Authorize it for this release job to read the specified build and, when reused, its artifacts. Do not use production deployment credentials for the gate. Missing access, a missing or unsuccessful build, or a mismatched artifact blocks release; it never falls back to rebuilding or retesting the source.
The tag restores the previously verified files from that build ID and verifies their digests before publication.

The OneDev release job reads npm/Git credentials only from the project job
secret `selfui-forgejo-release-token`, not from its OneDev worker token or
build-read secret. Provision a dedicated Forgejo release identity with access
restricted to this project/package owner; it needs `read:repository` for the
live Forgejo tag and `main`, and `write:package` for the five `ui` packages.
Authorize the secret for the trusted `publish` job on release refs only.
Forgejo does not expose `gitHead` in npm metadata, so `publish` checks the
source commit inside the CI tarballs and verifies the bytes downloaded back
from the registry before promoting any package to `latest`.
