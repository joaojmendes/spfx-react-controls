# UserProfile

Renders a user profile form grouped in collapsible sections (basic information, job and
organization, location, contact information, preferences and account) with Create, Update,
Delete, and Reset actions. Use it for user creation or profile editing screens. The control
doesn't load or save data: you pass the values in and persist them in the callbacks.

## Features

- Field names match the Microsoft Graph `user` resource properties (`givenName`, `jobTitle`,
  `businessPhones`, `usageLocation`, and so on).
- First name, last name, and email are required, and the email format is validated. Create and
  Update stay disabled until the form is valid.
- In `UserProfileMode.New`, the display name is built from the first and last name and is
  read-only.
- Business phones and other email addresses are editable lists with add and remove buttons.
- Update and Reset are enabled only when the form differs from the last loaded or saved values.
- Callbacks can return a promise: a progress bar shows while it's pending, and a rejected
  promise shows its message in a dismissible error bar.
- `fields` limits which fields can be edited; the others stay visible but disabled.
- Skeleton placeholder while `isLoadingData` is `true`.

## Usage

```tsx
import * as React from 'react';
import {
  UserProfile,
  UserProfileMode,
  type IUserProfileData,
} from '@spteck/spfx-react-controls';

const initialUser: IUserProfileData = {
  displayName: 'Adele Vance',
  givenName: 'Adele',
  surname: 'Vance',
  jobTitle: 'Retail Manager',
  department: 'Retail',
  companyName: 'Contoso Ltd.',
  mail: 'adele.vance@contoso.com',
  businessPhones: ['+1 425 555 0109'],
  officeLocation: '18/2111',
  city: 'Seattle',
  state: 'WA',
  country: 'United States',
  usageLocation: 'US',
  accountEnabled: true,
  preferredLanguage: 'en-US',
};

// Replace with your own data layer.
const saveUser = async (data: IUserProfileData): Promise<void> => {
  console.log('Saving', data);
};

export const EditProfile: React.FC = () => {
  const [user, setUser] = React.useState<IUserProfileData>(initialUser);

  return (
    <div style={{ height: 600 }}>
      <UserProfile
        mode={UserProfileMode.Edit}
        userData={user}
        canUpdate
        onUpdate={async (data) => {
          await saveUser(data);
          setUser(data);
        }}
      />
    </div>
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/user-profile`.

The form area is sized relative to its parent (`calc(100% - 150px)`) and scrolls, so render the
control inside a container with a fixed height.

### Create a user

```tsx
<div style={{ height: 600 }}>
  <UserProfile
    mode={UserProfileMode.New}
    canCreate
    onCreate={async (data) => {
      await saveUser(data);
    }}
  />
</div>
```

### Limit editable fields and load data asynchronously

```tsx
const [user, setUser] = React.useState<IUserProfileData>();

<UserProfile
  mode={UserProfileMode.Edit}
  userData={user}
  isLoadingData={!user}
  fields={['jobTitle', 'department', 'officeLocation', 'mobilePhone', 'businessPhones']}
  canUpdate
  canDelete
  onUpdate={async (data) => {
    await saveUser(data);
  }}
  onDelete={async () => {
    await deleteUser(user?.mail);
  }}
/>;
```

`deleteUser` stands for your own API call. When no `canCreate`, `canUpdate`, or `canDelete` flag
is set, no action buttons (including Reset) are rendered. The inputs stay editable.

## Props

### `UserProfile`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `UserProfileMode` | — | **Required.** `UserProfileMode.New` shows Create; `UserProfileMode.Edit` shows Update and Delete. |
| `userData` | `IUserProfileData` | — | Values shown in the form. When this prop changes, the form resets to the new values. |
| `fields` | `(keyof IUserProfileData)[]` | — | Fields the user can edit. Fields not listed are visible but disabled. When omitted, all fields are editable. |
| `isLoadingData` | `boolean` | `false` | Shows a skeleton instead of the form and disables the actions. |
| `canCreate` | `boolean` | `false` | Shows the Create button in `New` mode. |
| `canUpdate` | `boolean` | `false` | Shows the Update button in `Edit` mode. |
| `canDelete` | `boolean` | `false` | Shows the Delete button in `Edit` mode. |
| `onCreate` | `(data: IUserProfileData) => void \| Promise<void>` | — | Called with the form data when Create is clicked. |
| `onUpdate` | `(data: IUserProfileData) => void \| Promise<void>` | — | Called with the form data when Update is clicked. |
| `onDelete` | `() => void \| Promise<void>` | — | Called when Delete is clicked. |
| `onReset` | `() => void` | — | Called after Reset reverts the form to the last loaded or saved values. |
| `className` | `string` | — | CSS class applied to the scrollable form container. |

## Types

### `UserProfileMode`

| Member | Value | Description |
| --- | --- | --- |
| `New` | `'new'` | Create mode: shows Create (with `canCreate`). |
| `Edit` | `'edit'` | Edit mode: shows Update (with `canUpdate`) and Delete (with `canDelete`). |

### `IUserProfileData`

All properties are optional.

| Section | Properties |
| --- | --- |
| Basic information | `displayName`, `givenName`, `surname` (`string`) |
| Job and organization | `jobTitle`, `department`, `companyName`, `employeeId`, `employeeType` (`string`) |
| Location | `officeLocation`, `streetAddress`, `city`, `state`, `postalCode`, `country`, `usageLocation` (`string`) |
| Contact information | `mobilePhone`, `mail` (`string`); `businessPhones`, `otherMails` (`string[]`) |
| Preferences and account | `preferredLanguage`, `mailNickname`, `userType` (`string`); `accountEnabled` (`boolean`) |
