# Release and reference governance

Effective for new CI changes from 2026-11-11. Historical immutable releases remain valid.

- Self-developed applications and image packaging repositories use `main` as their default maintenance branch. Forked source repositories retain their documented upstream-version maintenance branch; one branch per supported upstream baseline, not per patch release.
- New external releases use exactly one immutable `release/<version>` tag. Upstream tags and historical published tags are preserved. Test retries, deployments and rollbacks use build IDs and digests, never new release tags.
- Publish jobs must validate the live tag and maintenance-branch ancestry, committed version where applicable, successful checks, and verified artifact checksums. Missing executors/credentials/architecture support must fail closed. No tag auto-deploys production.
- Build verified artifacts once, publish/promote the same artifacts; release receipts record commit, version, CI build and content digest. New namespace enablement must not activate an incomplete publish chain.
- Branch protection restricts direct release-tag creation/update/deletion. Feature and fix branches are short lived; only merged, unreferenced branches without active tasks qualify for cleanup.
- Retention changes preserve releases, current production and rollback artifacts; normal CI artifacts target seven days plus the latest three successes per maintained branch. Never apply a blanket build deletion policy before confirming OneDev effective inheritance and available artifact-only cleanup semantics.
- Never rewrite repository history, force-push, delete published/pinned tags, run server GC/prune, or delete active worktrees under this policy without a separately reviewed scope.

Implementation receipts and exceptions are maintained in the release-governance audit directory.

## This repository

Maintenance branch: `main`. New external release tags: `release/<version>`. Historical tags are read-only. Pushes do not authorize production changes.
