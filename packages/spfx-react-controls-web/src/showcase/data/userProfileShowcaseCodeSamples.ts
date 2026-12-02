/*     UserProfile Showcase — Code Samples     */

export const userProfileEditCode = `import { useState } from 'react';
import { UserProfile } from '@spteck/spfx-react-controls';
import type { IUserProfileData } from '@spteck/spfx-react-controls';

const INITIAL_USER: IUserProfileData = {
  displayName: 'John Doe',
  givenName: 'John',
  surname: 'Doe',
  jobTitle: 'Senior Engineer',
  department: 'Engineering',
  companyName: 'Contoso Ltd.',
  mail: 'john.doe@contoso.com',
  mobilePhone: '+1 555 000 1234',
  officeLocation: 'Building A',
  city: 'Seattle',
  state: 'WA',
  country: 'US',
  accountEnabled: true,
  preferredLanguage: 'en-US',
};

const [user, setUser] = useState<IUserProfileData>(INITIAL_USER);

<div style={{ height: 600 }}>
  <UserProfile
    mode="edit"
    userData={user}
    canUpdate
    canDelete
    onUpdate={async (data) => {
      await myApi.updateUser(data);
      setUser(data);
    }}
    onDelete={async () => {
      await myApi.deleteUser();
    }}
    onReset={() => void('reset')}
  />
</div>`;

export const userProfileNewCode = `import { UserProfile } from '@spteck/spfx-react-controls';
import type { IUserProfileData } from '@spteck/spfx-react-controls';

<div style={{ height: 600 }}>
  <UserProfile
    mode="new"
    canCreate
    onCreate={async (data) => {
      const newUser = await myApi.createUser(data);
      navigate(\`/users/\${newUser.id}\`);
    }}
  />
</div>`;

export const userProfileLoadingCode = `import { useState, useEffect } from 'react';
import { UserProfile } from '@spteck/spfx-react-controls';
import type { IUserProfileData } from '@spteck/spfx-react-controls';

const [user, setUser] = useState<IUserProfileData | undefined>(undefined);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  myApi.getUser(userId).then((data) => {
    setUser(data);
    setIsLoading(false);
  });
}, [userId]);

<div style={{ height: 600 }}>
  <UserProfile
    mode="edit"
    userData={user}
    isLoadingData={isLoading}
    canUpdate
    canDelete
    onUpdate={async (data) => { await myApi.updateUser(data); }}
    onDelete={async () => { await myApi.deleteUser(); }}
  />
</div>`;

export const userProfileReadOnlyCode = `import { UserProfile } from '@spteck/spfx-react-controls';
import type { IUserProfileData } from '@spteck/spfx-react-controls';

{/* Passing no can* flags means no action buttons are rendered.
    The form is fully read-only — inputs are still visible but no
    save/create/delete operations are available. */}
<div style={{ height: 600 }}>
  <UserProfile
    mode="edit"
    userData={user}
  />
</div>`;
