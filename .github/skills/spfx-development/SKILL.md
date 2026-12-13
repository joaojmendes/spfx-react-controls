---
name: spfx-development
description: Mandatory SPFx development and review workflow for SharePoint Framework web parts, extensions, applications, and Microsoft 365 Copilot components. Use BEFORE planning, coding, refactoring, migrating, testing, or reviewing SPFx React/TypeScript work. Inventory @spteck/spfx-react-controls first, prefer Fluent UI React v9, small composition-based components, separate interface files, React data/style hooks, @emotion/css, correct server-side pagination, and exact source behavior for migrations.
---

# SPFx development — SPTECK engineering standard

## Entry gate — do this BEFORE any SPFx implementation

1. Read the user request and applicable repository instructions. Establish the exact scope, existing code and acceptance criteria. **Do not invent features or change unrequested behavior.** If an essential requirement is genuinely ambiguous, ask a focused question before implementing.
2. Discover the installed or referenced @spteck/spfx-react-controls **version, entrypoints, exported components, exported hooks, props and examples**. Read references/verified-library-catalog.md, then generate/update a project-specific inventory using scripts/inventory.mjs (commands in the reference). Do not rely solely on memory, folder names, this snapshot, or undocumented imports.
3. Prepare a short **reuse decision** for the requested feature: (a) matching SPTECK control/hook; (b) matching Fluent UI React v9 primitive; (c) smallest custom composition, only if neither fits. Cite inspected imports/types and the reason for any new component/hook or direct data request.
4. Check the project's SPFx/React/TypeScript/Node versions, deployment host, accessibility, permissions and existing patterns. Respect installed versions and existing public contracts. Consult current official documentation when uncertain or version-sensitive.
5. Implement **one small, reviewable step**. State expected files and test cases before broad changes. No extra refactors, formatting sweeps, renames, installs or Git commits unless explicitly requested.

## Component and UI architecture

- **Reuse-first hierarchy:** @spteck/spfx-react-controls -> @fluentui/react-components (Fluent UI 9) -> a minimal custom React composition when both lack the required capability. Prefer existing controls for DetailsList, pickers, dialogs, hierarchy, cards, layout, navigation, notifications and loading states.
- Inspect the library's real props, source/barrel exports, samples and hooks before choosing or coding. Do **not** invent exports or import private implementation files via undocumented deep paths. Use approved package entrypoints.
- Build **small, single-responsibility React function components** using composition. Keep view/presentation, data access, state coordination, domain mapping and styling separate. Avoid giant TSX files and duplicated abstractions.
- **Every new interface belongs in its own file** (IMyControlProps.ts, IPeoplePage.ts, etc.). One interface per file; use meaningful PascalCase names. Reuse existing contracts instead of redeclaring them. Component directories and component .tsx filenames use **PascalCase**; preserve established non-component naming (index.ts, useX.ts, *.test.tsx). Imports must match exact Git-tracked casing (including Linux); use Git-safe two-step case-only renames when needed.
- Prefer dedicated hooks for data/async state (use<Component>Data.ts) and styling (use<Component>Styles.ts). Factor reusable behavior into hooks only when it reduces actual complexity. Use stable dependencies, cancellation/stale-response protection and typed errors.
- Styling: **use @emotion/css** for necessary custom styles (css class names in use<Component>Styles.ts), preferably Fluent UI theme tokens/CSS variables. **Do not directly import or write @griffel/react / makeStyles / mergeClasses from Griffel** in new custom styling. Note: Fluent UI 9 may internally depend on Griffel; this prohibition applies to our own application code.
- Prefer Fluent UI 9 controls to hand-built inputs, buttons, dialogs, menus, grids and other interactive widgets. Semantic HTML (section, main, h2, div, ul, etc.) is appropriate for layout/semantics; **do not create a custom interactive HTML control when Fluent UI 9 supplies the control**.
- Keep keyboard access, screen-reader semantics, focus, loading/empty/error states, responsive rendering, and SharePoint/Teams/Copilot-host compatibility.

## Data access, SharePoint and Microsoft Graph

1. **Reuse existing SPTECK data hooks/providers/services or current app abstractions first.** Do not add a Graph/SharePoint HTTP request when an appropriate existing API already supplies the feature.
2. If direct access is needed and justified, use the SPFx-supported client: MSGraphClientV3 via msGraphClientFactory for Graph; SPHttpClient or the already-established SharePoint data abstraction for SharePoint REST. Request the **least-privileged** scopes, respect SharePoint permissions, and do not invent endpoints or consent assumptions.
3. Use server-side $select, $filter, $top/equivalents and stable ordering only when the endpoint supports them. Validate query inputs and continuation URLs; preserve cloud, tenant and endpoint scope. Follow Graph/SharePoint throttling guidance, avoid redundant N+1 calls, and surface typed errors.
4. **Mandatory collection paging:** large list/browse experiences must use **true server-side paging and infinite scroll** (with an accessible Load more fallback). First request fetches only the configured page size. Subsequent requests follow Graph's opaque @odata.nextLink or SharePoint's returned next-link/`$skiptoken` equivalent. Never fetch the complete collection, use growing $top=from+size, or repeatedly refetch preceding pages to apply slice().
5. **Search:** server-side filtering with a **small bounded result limit** and debouncing where appropriate; do not fetch the whole tenant to filter locally. If search paging is explicitly required, use genuine server continuation tokens. Static in-memory data can be sliced; Graph/SharePoint collections cannot be paged by client-side slicing.
6. Reset paging on new filters or search, reject stale responses, guard concurrent duplicate loads, deduplicate results by stable ID and stop when no continuation exists. Test at least 10,000 simulated entries and verify exact request count/tokens/page size when paging is in scope.

## Migrations: preserve behavior first

- **Source implementation is the source of truth** when the user requests a port or rename. Copy first, rename and adapt *only* imports/types/host integration that must change. Do not silently rewrite algorithms, UI, pagination, callbacks, caching or error semantics.
- Compare source and target **function by function and behavior by behavior**, and document every unavoidable difference with evidence. A passing test suite does not prove parity.
- Keep existing public API and unrelated hooks untouched unless the user approves changes. Do not implement the next feature until the current migration meets its acceptance criteria.

## Documentation and verification

- When in doubt, consult official **Microsoft Learn SPFx, Graph and SharePoint**, **Fluent UI 9**, **TypeScript**, React and the installed SPTECK library samples. Check version-specific rules before changes. See references/official-sources.md.
- Test behavior at the **real integration seam**, not only mocked child components. Include pagination / race / stale response / 403 / 429 / empty / error recovery cases as relevant. For React controls, verify user interaction, keyboard and accessibility. Run the repository's existing tests, typecheck, lint and build/verify commands; inspect git diff --check and changed-file scope.
- Do not claim a command passed unless it was actually executed and its exit code checked. Clearly separate **verified**, **inferred**, **untested**, and **blocked** claims.
- Final report: reuse decision and inspected exports; files changed; behavior/source differences; tests with exit codes; assumptions and unresolved issues. **Do not commit/push without explicit authorization**. Pause for independent review when requested.

## Required first response for a coding task
Before code, provide a compact checkpoint: **scope**, **SPTECK controls/hooks inspected and selected**, **Fluent UI 9 alternatives considered**, **data source & paging plan**, **files planned**, and **the first small step**. Keep it brief. If this is a targeted bug fix, avoid irrelevant architectural exploration.