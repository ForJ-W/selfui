# Release and reference governance

Effective for new CI changes from 2026-11-14. Historical immutable releases remain valid.

- Self-developed applications and image-packaging repositories use exactly one long-lived branch, `main`.
- Forked source repositories use exactly one internal long-lived branch, `shenmo`; official upstream branches and tags remain on `origin`.
- Do not create or push version-maintenance, `release/*`, `feature/*`, `fix/*`, `hotfix/*`, `nai`, or other long-lived branches.
- Release only from an immutable direct version tag on the exact commit of `main`. Append `.1`, `.2`, and so on to the existing product version; a new product version restarts at `.1`. Application SemVer, npm package versions, and database migration versions remain separate.
- Do not use `release/*` tags for publication. Historical tags are read-only and must not be moved, recreated, or deleted.
- Branch checks run only on `main`. Version-tag jobs are the only automatic release path and must verify the live tag, exact commit, `main` ancestry, committed product version where applicable, successful checks, and artifact digests. Missing executors, credentials, or architecture support fail closed.
- Build verified artifacts once, then publish or promote those exact artifacts. Release receipts record the commit, product version, release tag, CI build, and content digest.
- OneDev preserves ordinary builds for 7 days, failed/cancelled/timed-out builds for 14 days, and the latest 3 successful builds per job and canonical branch. All tag builds and the recorded CMP native-DMG check are preserved; dependency cache retention is 7 days.
- Never rewrite repository history, force-push, delete published or pinned tags, run server GC/prune, or delete active worktrees without a separately reviewed scope.

## This repository

Maintenance branch: `main`. New release tag format: `<product-version>.<release-sequence>`. Historical tags are read-only. The tag release and npm publication do not deploy production.
