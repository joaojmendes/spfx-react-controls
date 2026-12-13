# OrganizationChart Graph hook migration

The source is `src/widgets/OrganizationChartWidget/hooks/useGraphAPIs.ts` at `m365-widgets` commit `88498bdf5006113776fe9757dcd980048a04bc6e`. Its Git-tracked content is the baseline for the function comparison below. [Original widget hook](https://github.com/joaojmendes/m365-widgets/blob/88498bdf5006113776fe9757dcd980048a04bc6e/src/widgets/OrganizationChartWidget/hooks/useGraphAPIs.ts)

The target exports `useOrganizationChartGraphAPI` and resolves the explicit SPFx context before falling back to the library context. It uses the library's existing `IPerson` types, base64 helper and sanitizer. The widget's sortable-property list and field projections carry over. The operation set is memoized because the target control uses it in effect dependencies. Callback dependency lists follow the target context and logger so the callbacks use the current SPFx client. The existing `useGraphAPI` file is byte-identical to the target baseline.

| Source function | Behavior and compatibility differences |
| --- | --- |
| `getGraphClient` | Calls `msGraphClientFactory.getClient("3")` as in the widget. Missing context uses the target's typed `contextUnavailable` error, including the fallback functions returned by the hook. |
| `handleGraphError` | Retains the source console diagnostic and sanitized operation data. The local SPFx logger supplies the component tag and error level in place of the widget logger's source and `SYSTEM` arguments. The returned error retains the target's domain classification for the chart's public error callback. |
| `getUserPhoto` | Callback body matches the source. It uses the same user and current-user photo endpoints, validates the blob through the existing port of the source helper and preserves the expected missing-photo behavior. |
| `getUserProfile` | Retains the original endpoint, extended projection, field defaults and photo URL. The optional target context is reflected in the photo lookup reference. |
| `getUserManager` | Retains the original endpoint, projection, field mapping, photo URL and expected 404 behavior. It uses the optional target context reference and retains `personKind` on organizational contacts for existing chart consumers. |
| `getTotalDirectReports` | Retains the original count request, eventual consistency header, numeric conversion and zero on failure. The diagnostic uses the target logger signature. |
| `getAllManagers` | Retains the SDK `.expand()` call, chain traversal, parallel count reads, fallback counts and most-senior-first ordering. Compatibility edits cover logging, the optional photo context and the chart's existing organizational-contact marker. |
| `getUserDirectReports` | Retains the first-page request, response shape, per-person photo mapping and settled-result filtering. The existing host and collection validation runs before the SDK receives the original absolute continuation URL. The result also exposes `items` for current callers, and organizational contacts retain their marker. |
| `getUserPeers` | Retains the sequence of resolving the manager, reading that manager's reports, excluding the subject and adjusting the total. The page carries the target's `items` alias and the diagnostic uses the target logger signature. |
| `searchUsers` | Retains the source OData handling, `startswith` search, page limit, photo mapping and settled-result filtering. The photo lookup uses the optional target context reference. |
| `hasDirectReports` | Callback body matches the source, including `.top(1)` and the false fallback. This operation was missing from the prior target hook. |
| `getUsers` | Retains the original `/users` request, fixed page size, sort and filter logic, removal filtering, DTO projection and `@odata.nextLink` handling. Trusted continuation URLs pass through unchanged. The result includes the original `users` field and the target's `items` alias. Invalid-sort diagnostics use the target logger signature. |

The chart continues using the shared PeoplePicker. An empty query starts a directory browse with `getUsers(undefined, 20)`. Every subsequent page uses that browse's last `@odata.nextLink`. The picker's numeric argument only signals a new browse when it is zero and never becomes a Graph offset or an increased page size. Nonempty queries use one `searchUsers(query, 20)` page, matching the original widget. [Original widget picker](https://github.com/joaojmendes/m365-widgets/blob/88498bdf5006113776fe9757dcd980048a04bc6e/src/widgets/OrganizationChartWidget/components/UserPicker/UserPicker.tsx)

The simulated directory regression exercises the chart's actual picker adapter with 10,000 users. It asserts 500 requests, 20 records per response, exact continuation URLs, a single initial `.top(20)` call and complete ordered results. It also checks the fixed-size typed search and a fresh browse after clearing the query.

## Verification

- A TypeScript syntax-tree comparison matched 52 Graph SDK call sites and their argument expressions across the 12 original callbacks.
- `npm run verify` passed with 1,176 unit tests and 10 package-export smoke tests. Library lint reported 34 existing warnings and zero errors.
- `git diff --check` passed.
