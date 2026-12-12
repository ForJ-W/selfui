# SelfUI release

The [branch and tag policy](../BRANCH_TAG_POLICY.md) defines the release version. Only Forgejo Actions are active; `.onedev-buildspec.yml` is kept for reference.

1. A push to `main` runs the `ci` job in [CI](../.forgejo/workflows/ci.yml) on `p60-termux`. It creates `npm`, a checked artifact containing the five npm tarballs, site archive and manifest.
2. Before pushing an immutable `X.Y.Z` tag, verify it matches the committed version, its exact `main` commit has successful `ci` on `main`, and the registry version is not occupied by different bytes. Confirm the npm publishing credential (`REGISTRY_ACCESS_TOKEN`) is configured before tagging.
3. Pushing an authorized `X.Y.Z` tag runs `publish` on `p60-termux` inside the [release workflow](../.forgejo/workflows/release.yml). It checks the live tag, main ancestry, successful same-commit `ci` run, package contents and digests, then promotes all five packages to npm `latest` and uploads `selfui-release`.
4. Immediately after `publish` succeeds on the tag push, `deploy` runs automatically on the local Mac runner (`mbp17-c02`, running as `a1`). It restores the verified `selfui-release` artifact from the current run, copies files locally into `/Users/a1/home/selfui/releases/`, executes `deploy/mac-selfui/deploy.py` directly on the Mac without remote connections, and verifies the container is unchanged and the public site serves the expected bytes. See [operational details](../docs/ci-release.md).

Use the built-in `FORGEJO_TOKEN` for same-repository Git and artifact reads. The `REGISTRY_ACCESS_TOKEN` repository secret is for npm publication and must be a Forgejo package writer with access to the owner of `@selfui` (`ui`) and `write:package`. Map it only into the npm publish step; never use a local administrator or a deployment credential for it. A missing credential, source run, artifact, or digest mismatch blocks release. Never move or delete a tag to retry a release.
