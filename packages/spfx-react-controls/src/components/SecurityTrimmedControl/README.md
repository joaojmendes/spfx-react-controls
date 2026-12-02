# SecurityTrimmedControl

A Fluent UI 9 wrapper that reveals content only when the signed-in user has the
required SharePoint permissions.

It supports permission checks for the current web, current list, remote web,
remote list or library, remote list item, and remote folder.

## Basic usage

```tsx
import { Button } from '@fluentui/react-components';
import { SPPermission } from '@microsoft/sp-page-context';
import {
  PermissionLevel,
  SecurityTrimmedControl,
  TypographyControl,
} from '@spteck/spfx-react-controls';

<SecurityTrimmedControl
  level={PermissionLevel.currentWeb}
  permissions={[SPPermission.addAndCustomizePages]}
  showLoadingAnimation
  noPermissionsControl={
    <TypographyControl>You do not have access to this action.</TypographyControl>
  }
>
  <Button appearance="primary">Configure site</Button>
</SecurityTrimmedControl>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/security-trimmed-control`.

Wrap the application in `SPFxControlsProvider`, or pass `context` explicitly.

## Remote list item

```tsx
<SecurityTrimmedControl
  context={context}
  level={PermissionLevel.remoteListItem}
  remoteSiteUrl="https://contoso.sharepoint.com/sites/operations"
  relativeLibOrListUrl="/sites/operations/Lists/Projects"
  itemId={42}
  permissions={[SPPermission.editListItems]}
  noPermissionsControl={<TypographyControl>Read-only</TypographyControl>}
>
  <EditProjectForm itemId={42} />
</SecurityTrimmedControl>
```

`folderPath` can be a full server-relative path or a folder path relative to
`relativeLibOrListUrl`.

## All or any permission matching

By default, every requested permission must be present. Use
`permissionMatchMode="any"` to reveal content when at least one permission is
available.

```tsx
<SecurityTrimmedControl
  level={PermissionLevel.currentWeb}
  permissions={[SPPermission.manageWeb, SPPermission.manageLists]}
  permissionMatchMode="any"
>
  <AdminTools />
</SecurityTrimmedControl>
```

## Custom checks

Use `checkPermissions` for precomputed permission services, mocks, and delegated
data sources:

```tsx
<SecurityTrimmedControl
  level={PermissionLevel.currentWeb}
  permissions={[SPPermission.viewPages]}
  checkPermissions={async () => accessService.canViewAdminPanel()}
>
  <AdminPanel />
</SecurityTrimmedControl>
```

## Permission levels

| Level | Target | Additional props |
| --- | --- | --- |
| `currentWeb` | Current SharePoint web | — |
| `currentList` | List hosting the current page | — |
| `remoteWeb` | Remote SharePoint web | `remoteSiteUrl` |
| `remoteListOrLib` | Remote list or library | `remoteSiteUrl`, `relativeLibOrListUrl` |
| `remoteListItem` | Remote list item | `remoteSiteUrl`, `relativeLibOrListUrl`, `itemId` |
| `remoteFolder` | Remote folder | `remoteSiteUrl`, `relativeLibOrListUrl`, `folderPath` |

Remote `401`, `403`, and `404` responses are treated as a denied permission
decision. Other request and parsing failures render the Fluent error state and
can be retried.

Client-side trimming improves the user experience; it is not an authorization
boundary. SharePoint or the target API must still enforce permissions for every
read and write operation.

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. Not needed when `checkPermissions` supplies its own data source.
- `currentWeb` and `currentList` checks read the permissions from the SPFx page context and
  send no request. Remote checks call SharePoint REST as the signed-in user and need no API
  permission request.

| Request | Delegated permission |
| --- | --- |
| `GET {remoteSiteUrl}/_api/web/EffectiveBasePermissions` (`remoteWeb`) | None (SharePoint REST) |
| `GET {remoteSiteUrl}/_api/web/GetList('{relativeLibOrListUrl}')/EffectiveBasePermissions` (`remoteListOrLib`) | None (SharePoint REST) |
| `GET {remoteSiteUrl}/_api/web/GetList('{relativeLibOrListUrl}')/Items({itemId})/EffectiveBasePermissions` (`remoteListItem`) | None (SharePoint REST) |
| `GET {remoteSiteUrl}/_api/web/GetFolderByServerRelativeUrl('{folderPath}')/EffectiveBasePermissions` (`remoteFolder`) | None (SharePoint REST) |

## Props

### `SecurityTrimmedControl`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `level` | `PermissionLevel` | — | **Required.** SharePoint object whose effective permissions are checked. |
| `permissions` | `readonly SecurityTrimmedPermission[]` | — | **Required.** Permissions required to show the content, for example `SPPermission.editListItems`. |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. |
| `permissionMatchMode` | `'all' \| 'any'` | `'all'` | Requires every permission, or at least one with `'any'`. |
| `remoteSiteUrl` | `string` | — | Absolute URL of the remote web. Used by the remote levels. |
| `relativeLibOrListUrl` | `string` | — | Server-relative URL of the remote list or library. |
| `folderPath` | `string` | — | Full server-relative folder path, or a path relative to `relativeLibOrListUrl`. |
| `itemId` | `number` | — | Remote list item id. Must be a positive integer. |
| `checkPermissions` | `(options) => boolean \| Promise<boolean>` | — | Replaces the built-in check, for cached, delegated, or mocked checks. Receives the check options. |
| `children` | `React.ReactNode` | — | Content shown when the permissions match. |
| `showLoadingAnimation` | `boolean` | `false` | Shows a spinner while permissions are checked. Without it, nothing renders during the check. |
| `loadingControl` | `React.ReactNode` | — | Custom content shown during the check. Takes precedence over `showLoadingAnimation`. |
| `noPermissionsControl` | `React.ReactNode` | — | Content shown when the permissions do not match. Nothing renders when omitted. |
| `errorControl` | `React.ReactNode \| ((error: Error) => React.ReactNode)` | — | Custom content shown when the check fails. Replaces the default error message bar. |
| `onPermissionsChecked` | `(hasPermissions: boolean) => void` | — | Called after a permission decision. |
| `onError` | `(error: Error) => void` | — | Called when the check fails. |
| `loadingMessage` | `string` | localized | Spinner label. |
| `errorMessage` | `string` | error message | Text of the default error message bar. |
| `retryMessage` | `string` | localized | Retry action label of the default error message bar. |
| `className` | `string` | — | Extra class applied to the root container. |
| `style` | `React.CSSProperties` | — | Inline styles applied to the root container. |

`SecurityTrimmedPermission` is `Pick<SPPermission, 'value'>`, so the static `SPPermission`
members from `@microsoft/sp-page-context` can be passed directly.

The `useSecurityTrimmedControl` hook runs the same check and returns `hasPermissions`,
`isLoading`, `error`, and `retry`.
