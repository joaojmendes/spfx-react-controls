# FieldCollectionData

A schema-driven collection editor built with Fluent UI 9. The control keeps a
compact collection summary on the page and opens a responsive drawer for data
entry, or renders the editor inline.

## Features

- Controlled and uncontrolled values
- Text, number, URL, date, boolean, select, multi-select, and custom fields
- Required, type, custom, and asynchronous field validation
- Custom field renderers
- Add, duplicate, delete, and drag-and-drop row reordering (pointer, touch, and keyboard)
- Search and paging
- Save/cancel draft behavior
- Full-width drawer or inline presentation
- Fluent UI 9 theme tokens in light and dark SharePoint themes

## Usage

```tsx
import {
  FieldCollectionData,
  FieldCollectionDataFieldType,
} from '@spteck/spfx-react-controls';
import type { IFieldCollectionDataField } from '@spteck/spfx-react-controls';

interface ServiceItem {
  name: string;
  owner: string;
  environment: string;
  active: boolean;
}

const fields: IFieldCollectionDataField<ServiceItem>[] = [
  {
    id: 'name',
    label: 'Service',
    type: FieldCollectionDataFieldType.Text,
    required: true,
  },
  {
    id: 'owner',
    label: 'Owner',
    type: FieldCollectionDataFieldType.Text,
    required: true,
  },
  {
    id: 'environment',
    label: 'Environment',
    type: FieldCollectionDataFieldType.Select,
    options: [
      { key: 'production', text: 'Production' },
      { key: 'staging', text: 'Staging' },
    ],
  },
  {
    id: 'active',
    label: 'Active',
    type: FieldCollectionDataFieldType.Boolean,
  },
];

<FieldCollectionData<ServiceItem>
  label="Service catalogue"
  panelHeader="Manage services"
  fields={fields}
  value={services}
  onChange={setServices}
  allowReorder
  allowDuplicate
  searchable
  pageSize={6}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/field-collection-data`.

## Inline editor

```tsx
<FieldCollectionData
  fields={fields}
  value={value}
  onChange={setValue}
  presentation="inline"
  searchable={false}
/>;
```

Changes in the drawer are isolated until **Save** is selected. Cancel discards
the draft. Inline presentation uses the same draft and explicit save behavior.

## Field definition

| Property | Description |
| --- | --- |
| `id` | Row property to read and update. |
| `label` / `title` | Column label. `label` is preferred. |
| `type` | One of `FieldCollectionDataFieldType`. |
| `required` | Makes empty values invalid. |
| `placeholder` | Input placeholder. |
| `disabled` / `readOnly` / `disableEdit` | Prevents editing the field. |
| `defaultValue` | Value used when a new row is created. |
| `options` | Options for select and multi-select fields. |
| `minWidth` / `width` | Column sizing hints. |
| `validate` | Sync or async field validation `(value, rowIndex, item)`. Return an error message or `undefined`. |
| `validationDelay` | Delay in milliseconds before `validate` runs while editing. Default: `200`. |
| `renderEditor` | Editor for `Custom` fields. Receives the value, item, row, `disabled`, `error`, `onChange`, and `onError`. |
| `renderValue` | Custom read-only value for disabled/read-only fields. |

`onGetErrorMessage`, `deferredValidationTime`, and `onCustomRender` are legacy aliases of
`validate`, `validationDelay`, and `renderEditor`.

## Custom editor

```tsx
import { Input } from '@fluentui/react-components';

{
  id: 'owner',
  label: 'Owner',
  type: FieldCollectionDataFieldType.Custom,
  renderEditor: ({ value, onChange, disabled, error }) => (
    <Input
      value={String(value ?? '')}
      disabled={disabled}
      aria-invalid={Boolean(error)}
      onChange={(_, data) => onChange(data.value)}
    />
  ),
}
```

## Main props

| Property | Default | Description |
| --- | --- | --- |
| `fields` | — | **Required.** Field definitions; one column per field. |
| `value` | — | Controlled rows. |
| `defaultValue` | `[]` | Initial uncontrolled rows. |
| `onChange` | — | Receives the committed row array. |
| `onCancel` | — | Called when the draft is discarded. |
| `label` | — | Label above the control. |
| `description` | — | Text below the label. |
| `panelHeader` | `label`, then the manage button label | Drawer title. |
| `panelDescription` | — | Text at the top of the drawer. |
| `manageButtonLabel` | `"Manage collection"` | Label of the button that opens the drawer. |
| `saveButtonLabel` | Localized "Save" | Save button label. |
| `cancelButtonLabel` | Localized "Cancel" | Cancel button label. |
| `addButtonLabel` | `"Add item"` | Add button label. |
| `noDataMessage` | `"No items yet"` | Title of the empty state. |
| `presentation` | `"drawer"` | `"drawer"` or `"inline"`. |
| `drawerSize` | `"large"` | `"small"`, `"medium"`, `"large"`, or `"full"`. |
| `open` | — | Controlled drawer open state. |
| `defaultOpen` | `false` | Initial drawer open state. |
| `onOpenChange` | — | Called when the drawer opens or closes. |
| `disabled` | `false` | Disables editing. |
| `allowAdd` | `true` | Enables row creation. |
| `allowDelete` | `true` | Enables row deletion. |
| `allowDuplicate` | `true` | Enables row duplication. |
| `allowReorder` | `false` | Shows a drag handle to reorder rows on the current page. Keyboard: focus the handle, press Space, move with the arrow keys, and press Space to drop. Disabled while searching. |
| `searchable` | `true` | Shows collection search. |
| `filter` | Matches field values | Custom search predicate `(searchText, item) => boolean`. |
| `pageSize` | — | Rows per page. Omit for no paging. |
| `createItem` | — | Returns the initial values of a new row. Field `defaultValue`s fill the properties it does not set. |
| `getItemKey` | — | Returns a stable key for each row. |
| `onBeforeSave` | — | Sync or async collection-level validation before commit. Return an error message to block saving. |
| `renderSummary` | — | Custom summary shown below the item count in drawer mode. |
| `strings` | — | Partial label overrides. |
| `className` | — | Class name on the root element. |
| `panelClassName` | — | Class name on the drawer body. |
| `tableClassName` | — | Class name on the editor table. |
| `style` | — | Inline style on the root element. |
| `width` | `"100%"` | Width of the root element. |

Legacy-shaped aliases such as `onChanged`, `title`, `usePanel`, `manageBtnLabel`,
`saveBtnLabel`, `cancelBtnLabel`, `disableItemCreation`, `disableItemDeletion`,
`enableSorting`, `itemsPerPage`, and `executeFiltering` are supported for incremental
migrations.

