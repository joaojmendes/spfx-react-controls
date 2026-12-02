# Releasing

Only the maintainer publishes releases. This guide covers versioning, the
changelog, and the npm publish flow for `@spteck/spfx-react-controls`.

## Versioning

The library follows [Semantic Versioning](https://semver.org):

| Change | Version bump |
| --- | --- |
| Bug fix, docs, internal refactor with no API change | **Patch** (`1.0.0` → `1.0.1`) |
| New control, new prop, new export (backward compatible) | **Minor** (`1.0.0` → `1.1.0`) |
| Removed or renamed prop/export, changed default behavior | **Major** (`1.0.0` → `2.0.0`) |

While the library is in prerelease (`1.0.0-beta.N`), breaking changes may ship
in a new beta. Announce them in the changelog.

## Changelog

Every user-facing change gets an entry in
[`packages/spfx-react-controls/CHANGELOG.md`](../../packages/spfx-react-controls/CHANGELOG.md)
under `## [Unreleased]`, in the right section:

- `Added` — new controls, props, or features.
- `Changed` — changes to existing behavior.
- `Deprecated` — features scheduled for removal.
- `Removed` — removed features.
- `Fixed` — bug fixes.
- `Security` — vulnerability fixes.

Start each entry with the control name and describe the change from the
consumer's point of view:

```markdown
- `FolderPicker`: root sites now show their folders. The picker no longer trims the `/` web URL.
```

Documentation-only and CI-only changes do not need an entry.

## Release checklist

1. **Confirm `main` is green.** CI must pass on the latest commit.
2. **Update the changelog.** Move `## [Unreleased]` entries under a new version
   heading with today's date:

   ```markdown
   ## [1.1.0] - 2026-12-02

   ### Added
   - `OrgChart`: new control for hierarchical people views.
   ```

3. **Bump the version** in `packages/spfx-react-controls/package.json`:

   ```console
   npm version <patch|minor|major> --workspace @spteck/spfx-react-controls --no-git-tag-version
   ```

4. **Verify the build and package contents.**

   ```console
   npm run verify
   npm pack --workspace @spteck/spfx-react-controls --dry-run
   ```

   Confirm the tarball contains `dist/`, `README.md`, `LICENSE`, and
   `CHANGELOG.md`, and no source or test files.

5. **Commit and tag.**

   ```console
   git add packages/spfx-react-controls/package.json packages/spfx-react-controls/CHANGELOG.md
   git commit -m "release: @spteck/spfx-react-controls v1.1.0"
   git tag @spteck/spfx-react-controls@1.1.0
   git push origin main --tags
   ```

6. **Publish to npm.** The package runs `prepublishOnly` (`npm run build`)
   automatically.

   ```console
   npm publish --workspace @spteck/spfx-react-controls
   ```

   For a prerelease, add `--tag next`:

   ```console
   npm publish --workspace @spteck/spfx-react-controls --tag next
   ```

7. **Create a GitHub release** from the tag, using the changelog section as the
   release notes.

## Prereleases

- Publish prereleases with `--tag next` so `npm install @spteck/spfx-react-controls`
  keeps resolving the latest stable version.
- Promote to `latest` by publishing the stable version without `--tag`.

## Hotfixes

For a security or critical bug fix:

1. Branch from the release tag, apply the fix, and add a `Security` or `Fixed`
   changelog entry.
2. Bump the **patch** version.
3. Run the release checklist.
4. If the issue is a vulnerability, publish the GitHub security advisory after
   the fix is released.

## Rollback

npm does not allow unpublishing after 72 hours. If a release is broken:

1. Publish a fixed patch version immediately.
2. Deprecate the broken version:

   ```console
   npm deprecate @spteck/spfx-react-controls@1.1.0 "Broken release. Use 1.1.1."
   ```
