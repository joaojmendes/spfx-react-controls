# Repository settings

Settings the maintainer configures on GitHub so that **only the maintainer can
merge pull requests**, while anyone can contribute.

## Branch model

| Branch | Purpose | Protection |
| --- | --- | --- |
| `dev` | Active development. All pull requests target this branch. | PR required, 1 approval, CI must pass |
| `main` | Released code only. Matches the latest published version. | PR required, CI must pass, admins enforced |

The maintainer promotes `dev` to `main` when cutting a release. See
[releasing.md](./releasing.md).

## Branch protection for `dev`

- [x] **Require a pull request before merging.**
  - [x] **Require approvals** — set to **1**. Contributor pull requests need the
    maintainer's approval.
  - [ ] **Require review from Code Owners** — off.
  - [x] **Dismiss stale pull request approvals when new commits are pushed.**
- [x] **Require status checks to pass before merging.**
  - [x] **Require branches to be up to date before merging.**
  - Required checks (from [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)):
    - `Library (@spteck/spfx-react-controls)`
    - `Showcase (spfx-react-controls-web)`
    - `SPFx full-page showcase (spfx-showcase-spa)`
    - `SPFx web part (spfx-showcase-webpart)`
- [x] **Require conversation resolution before merging.**
- [x] **Require linear history.**
- [ ] **Do not allow bypassing the above settings** — **off**. This lets the
  maintainer merge their own pull requests, which GitHub would otherwise block
  because a pull request author cannot approve their own pull request.
- [ ] Allow force pushes — **off**.
- [ ] Allow deletions — **off**.

## Branch protection for `main`

- [x] **Require a pull request before merging.**
  - [ ] **Require approvals** — **off**. See the note below.
  - [ ] **Require review from Code Owners** — **off**. See the note below.
- [x] **Require status checks to pass before merging.**
  - [x] **Require branches to be up to date before merging.**
  - Same four checks as `dev`.
- [x] **Require conversation resolution before merging.**
- [x] **Require linear history.**
- [x] **Do not allow bypassing the above settings** — applies to administrators too.
- [ ] Allow force pushes — **off**.
- [ ] Allow deletions — **off**.

> **Why approvals are off on `main`.** GitHub does not allow a pull request
> author to approve their own pull request. Because `@joaojmendes` is the sole
> maintainer and the sole code owner, enabling "Require approvals" or "Require
> review from Code Owners" on `main` creates a deadlock: no pull request can
> ever satisfy the requirement, so nothing can be merged.
>
> Merge control comes from **write access** instead. Only the maintainer has
> `push`/`maintain`/`admin` on this repository, so only the maintainer can merge
> a pull request. External contributors can open pull requests but cannot merge
> them. CI must still pass before any merge is allowed.

> **If a second trusted reviewer is ever added**, re-enable "Require approvals"
> (count 1) and "Require review from Code Owners" on both branches so that every
> change needs a second pair of eyes.

## Merge settings

Use squash merging for contributions and releases. Although GitHub exposes
other merge methods at the repository level, `dev` and `main` require linear
history. Use the [release checklist](./releasing.md#release-checklist) when
preparing a promotion after an earlier squash merge.

## Actions permissions

Under **Settings → Actions → General**:

- **Fork pull request workflows** — require approval for first-time contributors.
- **Workflow permissions** — read-only by default. The CI workflow already
  declares `permissions: contents: read`, so pull requests from forks run with a
  read-only token and no secrets.

## Security

Under **Settings → Code security and analysis**:

- [x] Dependency graph.
- [x] Dependabot alerts.
- [x] Dependabot security updates.
- [x] Secret scanning and push protection.
- [x] Private vulnerability reporting (used by [SECURITY.md](../../SECURITY.md)).

## Labels

Create these labels so the issue templates apply them automatically:

| Label | Purpose |
| --- | --- |
| `bug` | Confirmed defect. |
| `enhancement` | Feature on an existing control. |
| `new-control` | New control proposal. |
| `documentation` | Documentation change. |
| `question` | Usage question. |
| `needs-triage` | Awaiting maintainer review. |
| `approved` | Proposal approved for implementation. |
| `breaking-change` | Breaking change. |

## CODEOWNERS

[`.github/CODEOWNERS`](../../.github/CODEOWNERS) assigns every path to the
maintainer:

```text
*  @joaojmendes
```

If additional maintainers are added later, list them here and update
[GOVERNANCE.md](../../GOVERNANCE.md).
