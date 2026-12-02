# Repository settings

Settings the maintainer configures on GitHub so that **only the maintainer can
approve and merge pull requests**, while anyone can contribute.

## Branch protection for `main`

Configure under **Settings → Branches → Branch protection rules** for `main`:

- [x] **Require a pull request before merging.**
  - [x] **Require approvals** — set to **1**.
  - [x] **Require review from Code Owners** — this is what restricts approval to
    the maintainer, because [`.github/CODEOWNERS`](../../.github/CODEOWNERS)
    assigns `*` to `@joaojmendes`.
  - [x] **Dismiss stale pull request approvals when new commits are pushed.**
  - [x] **Require approval of the most recent reviewable push.**
- [x] **Require status checks to pass before merging.**
  - [x] **Require branches to be up to date before merging.**
  - Required checks (from [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)):
    - `Library (@spteck/spfx-react-controls)`
    - `Showcase (spfx-react-controls-web)`
    - `SPFx full-page showcase (spfx-showcase-spa)`
    - `SPFx web part (spfx-showcase-webpart)`
- [x] **Require conversation resolution before merging.**
- [x] **Require linear history** (the maintainer squashes on merge).
- [x] **Do not allow bypassing the above settings** — applies to administrators too.
- [ ] Allow force pushes — **off**.
- [ ] Allow deletions — **off**.

> **Why Code Owners matters.** With "Require review from Code Owners" enabled and
> `*  @joaojmendes` in `CODEOWNERS`, a pull request cannot be merged until the
> maintainer approves it. Approvals from other contributors are welcome feedback
> but do not satisfy the requirement.

## Merge settings

Under **Settings → General → Pull requests**:

- [x] Allow squash merging — **default**, and the only enabled merge method.
- [ ] Allow merge commits — off.
- [ ] Allow rebase merging — off.
- [x] Automatically delete head branches.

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
