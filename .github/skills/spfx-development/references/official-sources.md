# Official sources

Consult these before version-sensitive or uncertain decisions. Prefer current official documentation over memory.

## SharePoint Framework (SPFx)

- SPFx overview and development: https://learn.microsoft.com/sharepoint/dev/spfx/sharepoint-framework-overview
- SPFx client-side Microsoft Graph (`MSGraphClientV3`, `msGraphClientFactory`): https://learn.microsoft.com/sharepoint/dev/spfx/use-msgraph
- SPFx SharePoint REST (`SPHttpClient`): https://learn.microsoft.com/sharepoint/dev/spfx/sharepoint-framework-overview (REST/API sections) and https://learn.microsoft.com/sharepoint/dev/spfx/web-parts/guidance/call-sharepoint-rest-api-from-client-side-web-part
- SPFx deployment/hosting and workbench: https://learn.microsoft.com/sharepoint/dev/spfx/set-up-your-development-environment

## Microsoft Graph

- Pagination (`@odata.nextLink`, `$skiptoken`, `$top`, `$skip`): https://learn.microsoft.com/graph/json-basics#pagination
- Throttling and limits: https://learn.microsoft.com/graph/throttling
- Users API (`/me`, `/users`, manager, direct reports, peers): https://learn.microsoft.com/graph/api/user-get
- People API: https://learn.microsoft.com/graph/api/people-list-people
- Least-privileged permissions and consent: https://learn.microsoft.com/graph/permissions-reference

## Fluent UI React v9

- Overview and install: https://fluentui.github.io/react-components/getting-started/install
- Component API reference: https://fluentui.github.io/react-components/components/
- Theming and design tokens: https://fluentui.github.io/react-components/theming/theming

## Microsoft 365 Copilot components

- Copilot extensibility overview: https://learn.microsoft.com/microsoft-365-copilot/extensibility/
- Declarative agents / Copilot connectors (as applicable to the task): https://learn.microsoft.com/microsoft-365-copilot/extensibility/overview-copilot-extensibility

## Language and tooling

- TypeScript handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- React docs (hooks rules, refs, effects): https://react.dev/reference/react
- Emotion (`@emotion/css`): https://emotion.sh/docs/@emotion/css

## Repository-local sources

- SPTECK library samples and README: `packages/spfx-react-controls/README.md` and component `README.md` files in `packages/spfx-react-controls/src/components/<Component>/`.
- Public API surface: `packages/spfx-react-controls/src/index.ts` and subpath barrels `src/<entrypoint>.ts`.