# Security policy

## Supported versions

Security fixes are released for the latest published version only.

| Version | Supported |
| --- | --- |
| Latest `1.x` release (including prereleases) | Yes |
| Older versions | No. Upgrade to the latest version. |

## Report a vulnerability

Do not open a public issue, discussion, or pull request for a security
problem.

Report it privately in one of these ways:

- [Open a private security advisory](https://github.com/joaojmendes/spfx-react-controls/security/advisories/new)
  on GitHub (preferred).
- Email [joao.j.mendes@spteck.com](mailto:joao.j.mendes@spteck.com).

Include the affected control and version, the impact, and steps or code to
reproduce. You will get a first response within 7 days. Once a fix is
released, the advisory is published and you are credited unless you ask not
to be.

## Scope

The library runs inside SharePoint Framework solutions in the user's browser.
It relies on the SPFx runtime for authentication and calls SharePoint and
Microsoft Graph with the signed-in user's delegated permissions. It does not
store credentials or tokens. Token acquisition is delegated to the SPFx
`AadTokenProvider` and `MSGraphClientV3`.

In scope:

- Cross-site scripting through content a control renders, for example
  Markdown, HTML, rich text, SVG, Adaptive Cards, or Mermaid diagrams.
- A control that sends data to a destination the documentation does not
  mention.
- A control that requests more data or permissions than it documents.

Out of scope:

- Vulnerabilities in SharePoint Online, Microsoft Graph, or the SPFx runtime.
  Report them to the [Microsoft Security Response Center](https://msrc.microsoft.com).
- Vulnerabilities in third-party dependencies that do not affect this library.
  Report them to the dependency's maintainers.
- Data that a user can already access with their own permissions.
