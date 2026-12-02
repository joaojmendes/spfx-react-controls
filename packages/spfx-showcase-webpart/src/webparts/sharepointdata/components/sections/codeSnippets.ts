export const sitePickerCode = `import { useState } from 'react';
import { SitePicker, type ISitePickerOption } from '@spteck/spfx-react-controls/site-picker';

export const SitePickerDemo = () => {
  const [sites, setSites] = useState<ISitePickerOption[]>([]);

  return (
    <SitePicker
      selectedOptions={sites}
      onSelectionChange={setSites}
      maxSelectedOptions={3}
      pageSize={25}
      placeholder="Search SharePoint sites"
    />
  );
};`;

export const teamPickerCode = `import { useState } from 'react';
import { TeamPicker, type ITeamPickerOption } from '@spteck/spfx-react-controls/team-picker';

export const TeamPickerDemo = () => {
  const [teams, setTeams] = useState<ITeamPickerOption[]>([]);

  return (
    <TeamPicker
      label="Choose teams"
      placeholder="Search Microsoft Teams"
      multiSelect
      maxSelectedOptions={3}
      pageSize={25}
      selectedOptions={teams}
      onSelectionChange={setTeams}
    />
  );
};`;

export const teamChannelPickerCode = `import { useState } from 'react';
import {
  TeamChannelPicker,
  type ITeamChannelPickerOption,
} from '@spteck/spfx-react-controls/team-channel-picker';

export const TeamChannelPickerDemo = () => {
  const [channels, setChannels] = useState<ITeamChannelPickerOption[]>([]);

  return (
    <TeamChannelPicker
      teamId={selectedTeamId}
      label="Choose channels"
      multiSelect
      maxSelectedOptions={3}
      pageSize={25}
      selectedOptions={channels}
      onSelectionChange={setChannels}
    />
  );
};`;

export const listPickerCode = `import { useState } from 'react';
import { ListPicker, LibsOrderBy } from '@spteck/spfx-react-controls/list-picker';

export const ListPickerDemo = () => {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <ListPicker
      label="Choose document libraries"
      baseTemplate={101}
      orderBy={LibsOrderBy.Title}
      multiSelect
      pageSize={25}
      selectedList={selected}
      onSelectionChanged={(ids) => setSelected(Array.isArray(ids) ? ids : [ids])}
    />
  );
};`;

export const fieldPickerCode = `import { useState } from 'react';
import { FieldPicker, FieldsOrderBy, type IFieldPickerField } from '@spteck/spfx-react-controls/field-picker';

export const FieldPickerDemo = () => {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <FieldPicker
      // Fields of this list. Omit to list the web's site columns instead.
      listId="a1b2c3d4-0000-0000-0000-000000000000"
      label="Choose fields from the list"
      includeHidden={false}
      includeReadOnly={false}
      orderBy={FieldsOrderBy.Title}
      multiSelect
      pageSize={25}
      selectedFields={selected}
      onSelectionChanged={(fields) => {
        const list = Array.isArray(fields) ? fields : [fields];
        setSelected(list.map((field: IFieldPickerField) => field.InternalName ?? ''));
      }}
    />
  );
};`;

export const folderPickerCode = `import { useState } from 'react';
import { FolderPicker, type IFolderPickerOption } from '@spteck/spfx-react-controls/folder-picker';

export const FolderPickerDemo = () => {
  const [selected, setSelected] = useState<IFolderPickerOption[]>([]);

  return (
    <FolderPicker
      label="Choose a folder"
      rootFolder={{
        Name: 'Shared Documents',
        ServerRelativeUrl: '/sites/intranet/Shared Documents',
      }}
      pageSize={25}
      selectedOptions={selected}
      onSelectionChange={setSelected}
    />
  );
};`;

export const folderPickerTreeCode = `import { useState } from 'react';
import { FolderPicker, type IFolderPickerOption } from '@spteck/spfx-react-controls/folder-picker';

export const FolderPickerMultiDemo = () => {
  const [selected, setSelected] = useState<IFolderPickerOption[]>([]);

  return (
    <FolderPicker
      label="Choose folders"
      rootFolder={{
        Name: 'Shared Documents',
        ServerRelativeUrl: '/sites/intranet/Shared Documents',
      }}
      selectionMode="multiple"
      // Each node loads its own children on first expand and pages them
      // with infinite scroll — the rest of the tree is never re-rendered.
      defaultExpandedValues={['/sites/intranet/Shared Documents']}
      pageSize={25}
      selectedOptions={selected}
      onSelectionChange={setSelected}
    />
  );
};`;

export const taxonomyPickerCode = `import { useState } from 'react';
import { TaxonomyPicker, type ITaxonomyPickerOption } from '@spteck/spfx-react-controls/taxonomy-picker';

export const TaxonomyPickerDemo = () => {
  const [selected, setSelected] = useState<ITaxonomyPickerOption[]>([]);

  return (
    <TaxonomyPicker
      label="Choose a term"
      termSetId="8ed8c9ea-7052-4c1d-a4d7-b9c10bffea6f"
      pageSize={25}
      selectedOptions={selected}
      onSelectionChange={setSelected}
    />
  );
};`;

export const taxonomyPickerTreeCode = `import { useState } from 'react';
import { TaxonomyPicker, type ITaxonomyPickerOption } from '@spteck/spfx-react-controls/taxonomy-picker';

export const TaxonomyPickerMultiDemo = () => {
  const [selected, setSelected] = useState<ITaxonomyPickerOption[]>([]);

  return (
    <TaxonomyPicker
      label="Choose terms"
      termSetId="8ed8c9ea-7052-4c1d-a4d7-b9c10bffea6f"
      selectionMode="multiple"
      // Each term loads its own children on first expand and pages them
      // with infinite scroll — the rest of the tree is never re-rendered.
      pageSize={25}
      selectedOptions={selected}
      onSelectionChange={setSelected}
    />
  );
};`;

export const treeControlCode = `import { useState } from 'react';
import { TreeControl } from '@spteck/spfx-react-controls/tree-control';
import { useFolderPickerTree } from '@spteck/spfx-react-controls/folder-picker';

export const TreeControlDemo = () => {
  const [selected, setSelected] = useState<string[]>([]);

  // Reuses the FolderPicker data layer: the root page plus a per-node
  // loadChildren that pages one folder at a time.
  const { nodes, loadChildren } = useFolderPickerTree({
    rootFolderServerRelativeUrl: '/sites/intranet/Shared Documents',
  });

  return (
    <TreeControl
      nodes={nodes}
      loadChildren={loadChildren}
      selectionMode="multiple"
      label="Choose folders"
      pageSize={25}
      selectedValues={selected}
      onSelectionChange={(values) => setSelected(values)}
    />
  );
};`;

export const termSetNavigationCode = `import {
  TermSetNavigation,
} from '@spteck/spfx-react-controls/term-set-navigation';

export const TermSetNavigationDemo = () => (
  <TermSetNavigation
    termSetId="8ed8c9ea-7052-4c1d-a4d7-b9c10bffea6f"
    label="Corporate taxonomy"
    showContextMenu
    contextMenuItems={[
      { key: 'add', text: 'Add', iconProps: { iconName: 'Add' } },
      { key: 'edit', text: 'Edit', iconProps: { iconName: 'Edit' } },
      { key: 'remove', text: 'Remove', iconProps: { iconName: 'Delete' } },
    ]}
    onSelected={(term) => console.log('selected', term)}
    onSelectedTermAction={(term, action) => console.log(action, term)}
  />
);`;

export const securityTrimmedControlCode = `import { SPPermission } from '@microsoft/sp-page-context';
import {
  PermissionLevel,
  SecurityTrimmedControl,
} from '@spteck/spfx-react-controls/security-trimmed-control';

export const SecurityTrimmedDemo = () => (
  <SecurityTrimmedControl
    level={PermissionLevel.currentWeb}
    permissions={[SPPermission.manageWeb]}
    showLoadingAnimation
    noPermissionsControl={<ReadOnlyNotice />}
  >
    <SiteAdministrationPanel />
  </SecurityTrimmedControl>
);`;

export const locationPickerCode = `import { useState } from 'react';
import {
  LocationPicker,
  createMapTilerGeocoder,
  type ILocationPickerValue,
} from '@spteck/spfx-react-controls/location-picker';

const geocoder = createMapTilerGeocoder({ apiKey: 'YOUR_MAPTILER_KEY' });

export const LocationDemo = () => {
  const [location, setLocation] = useState<ILocationPickerValue>();

  return (
    <LocationPicker
      label="Office location"
      required
      geocoder={geocoder}
      value={location}
      onChange={setLocation}
    />
  );
};`;

export const accordionCode = `import {
  Accordion,
  AccordionItem,
  AccordionItemHeading,
  AccordionItemButton,
  AccordionItemPanel,
} from '@spteck/spfx-react-controls/accordion';

export const AccordionDemo = () => (
  <Accordion allowMultipleExpanded preExpanded={['intro']} appearance="card" size="medium">
    <AccordionItem uuid="intro">
      <AccordionItemHeading>
        <AccordionItemButton>What is this control?</AccordionItemButton>
      </AccordionItemHeading>
      <AccordionItemPanel>
        <p>A Fluent UI 2 accordion built on the repository patterns.</p>
      </AccordionItemPanel>
    </AccordionItem>

    <AccordionItem uuid="a11y">
      <AccordionItemHeading aria-level={2}>
        <AccordionItemButton>Is it accessible?</AccordionItemButton>
      </AccordionItemHeading>
      <AccordionItemPanel>
        <p>Headings, buttons and regions are wired with ARIA attributes.</p>
      </AccordionItemPanel>
    </AccordionItem>
  </Accordion>
);`;

export const spFilePickerCode = `import { useState } from 'react';
import { SPFilePicker, type ISPFilePickerItem } from '@spteck/spfx-react-controls/sp-file-picker';

export const FilePickerDemo = () => {
  const [picked, setPicked] = useState<ISPFilePickerItem[]>([]);

  return (
    <>
      <SPFilePicker
        selectionMode="multiple"
        itemsMode="files"
        fileTypes={['docx', 'pdf', 'xlsx']}
        buttonText="Select from SharePoint"
        onPicked={setPicked}
      />
      <span>{picked.length} item(s) selected</span>
    </>
  );
};`;

export const stackedUsersCode = `import { StackedUsers } from '@spteck/spfx-react-controls/stacked-users';
import type { User } from '@microsoft/microsoft-graph-types';

export const TeamAvatars = ({ users }: { users: User[] }) => (
  <StackedUsers users={users} maxVisible={5} layout="stack" showHoverCard />
);`;

export const userProfileCode = `import { UserProfile, UserProfileMode } from '@spteck/spfx-react-controls/user-profile';

export const ProfileForm = () => (
  <UserProfile
    mode={UserProfileMode.Edit}
    fields={['displayName', 'jobTitle', 'department', 'mail', 'businessPhones']}
    canUpdate
    onUpdate={(data) => console.log('update', data)}
  />
);`;

export const myTeamCode = `import { MyTeam } from '@spteck/spfx-react-controls/my-team';

export const OrgChart = () => (
  <MyTeam
    currentUser={{ id: 'me', displayName: 'Ada Lovelace', jobTitle: 'Principal Engineer' }}
    manager={{ id: 'mgr', displayName: 'Grace Hopper', jobTitle: 'Director' }}
    directReports={[
      { id: '1', displayName: 'Alan Turing', jobTitle: 'Senior Engineer' },
      { id: '2', displayName: 'Katherine Johnson', jobTitle: 'Engineer' },
    ]}
    onEmail={(member) => console.log('email', member.mail)}
  />
);`;

export const mensionsCode = `import { useRef, useState } from 'react';
import { Input } from '@fluentui/react-components';
import { Mensions } from '@spteck/spfx-react-controls/mentions';

export const MentionInput = () => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <Input ref={inputRef} value={value} onChange={(_, data) => setValue(data.value)} />
      <Mensions
        inputValue={value}
        parentRef={inputRef}
        mentionChars={['@']}
        onUserSelect={(user, char) => setValue((current) => \`\${current}\${char}\${user.displayName} \`)}
      />
    </>
  );
};`;

export const activityMessageCode = `import { ListItemActivityMessage } from '@spteck/spfx-react-controls/list-item-activity-message';

export const ItemActivity = () => (
  <ListItemActivityMessage
    siteId="{hostname},{siteCollectionId},{webId}"
    listId="00000000-0000-0000-0000-000000000000"
    itemId="1"
    currentUserEmail="user@contoso.com"
  />
);`;

export const listItemAttachmentsCode = `import { ListItemAttachments, AttachmentsDisplayMode } from '@spteck/spfx-react-controls/list-item-attachments';

export const ItemAttachments = ({ context }: { context: BaseComponentContext }) => (
  <ListItemAttachments
    context={context}
    listId="00000000-0000-0000-0000-000000000000"
    itemId={1}
    displayMode={AttachmentsDisplayMode.Tiles}
    label="No attachments yet"
    description="Drop files here or use the upload button."
    maxFileSize={10 * 1024 * 1024}
    onAttachmentChange={(item) => console.log('attachments changed', item)}
    onError={(error) => console.error(error)}
  />
);`;

export const listItemCommentsCode = `import { ListItemComments, CommentsSortOrder } from '@spteck/spfx-react-controls/list-item-comments';

export const ItemComments = ({ context }: { context: BaseComponentContext }) => (
  <ListItemComments
    context={context}
    listId="00000000-0000-0000-0000-000000000000"
    itemId={1}
    label="Comments"
    numberCommentsPerPage={10}
    sortOrder={CommentsSortOrder.Newest}
    allowComments
    allowLikes
    allowDelete
    onCommentAdded={(comment) => console.log('added', comment.id)}
    onCommentDeleted={(commentId) => console.log('deleted', commentId)}
    onError={(error) => console.error(error)}
  />
);`;
