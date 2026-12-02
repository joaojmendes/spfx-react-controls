# Governance

`@spteck/spfx-react-controls` is an open-source project. **Anyone can use it,
open issues, and submit pull requests.** This document explains how decisions
are made and who has final say.

## Roles

| Role | Who | Responsibilities |
| --- | --- | --- |
| **Maintainer** | [@joaojmendes](https://github.com/joaojmendes) | Reviews and merges every pull request, sets the roadmap, cuts releases, and manages repository settings. |
| **Contributor** | Anyone | Opens issues, proposes controls and features, and submits pull requests. |

There is currently a **single maintainer**. This is intentional: it keeps the
public API, code style, and release cadence consistent.

## Decision making

- **Anyone can propose.** Open an issue using the appropriate template. Ideas
  are discussed in the open.
- **The maintainer decides.** The maintainer approves or declines proposals,
  and is the only person who can approve and merge pull requests.
- **Approvals from other contributors are welcome feedback** but do not count
  toward merging. See [CODEOWNERS](./.github/CODEOWNERS).
- **Silence is not approval.** A pull request without maintainer approval is not
  merged, however good the code is.

## What needs prior approval

Open an issue and wait for the maintainer's approval **before** writing code for:

- A new control.
- A new feature on an existing control.
- A new runtime dependency.
- A breaking change to a public prop, type, or export.
- A change to the build, CI, or release process.

Small fixes — typos, broken links, documentation corrections, and focused bug
fixes with a linked issue — can go straight to a pull request.

## Pull request lifecycle

1. A contributor opens a pull request against `dev` and completes the template.
2. CI runs type checking, linting, tests, and builds. It must pass.
3. The maintainer reviews and approves. Only the maintainer can merge.
4. The maintainer squashes the commits when merging.
5. Pull requests without activity for 30 days after a change request may be
   closed. They can be reopened when work resumes.

## Branch model

| Branch | Purpose |
| --- | --- |
| `dev` | Active development. All pull requests target this branch. |
| `main` | Released code only. Always matches the latest published version. |

The maintainer promotes `dev` to `main` when cutting a release. Contributors
never open pull requests against `main`.

## Releases

Only the maintainer publishes releases. Versioning follows
[Semantic Versioning](https://semver.org). See
[Releasing](./docs/maintainers/releasing.md).

## Changing this document

Changes to governance require maintainer approval like any other change.

## Code of Conduct

All participation is governed by the
[Contributor Covenant Code of Conduct](./CODE_OF_CONDUCT.md). Report concerns
to the maintainer at [joao.j.mendes@spteck.com](mailto:joao.j.mendes@spteck.com).
