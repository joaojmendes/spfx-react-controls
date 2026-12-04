/*     Pickers Showcase — Code Samples     */

export const sitePickerBasicCode = `import { SitePicker, type ISitePickerOption } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<ISitePickerOption[]>([]);

<SitePicker
  placeholder="Search sites"
  pageSize={25}
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>`;

export const sitePickerMultiCode = `import { SitePicker, type ISitePickerOption } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<ISitePickerOption[]>([]);

{/* maxSelectedOptions caps the selection */}
<SitePicker
  placeholder="Search and pick up to 3 sites"
  pageSize={25}
  maxSelectedOptions={3}
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>`;

export const teamPickerBasicCode = `import { TeamPicker, type ITeamPickerOption } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<ITeamPickerOption[]>([]);

<TeamPicker
  label="Choose a team"
  placeholder="Search Teams"
  pageSize={25}
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>`;

export const teamPickerMultiCode = `import { TeamPicker, type ITeamPickerOption } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<ITeamPickerOption[]>([]);

<TeamPicker
  label="Project teams"
  multiSelect
  maxSelectedOptions={3}
  placeholder="Search and pick up to 3 teams"
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>`;

export const teamChannelPickerBasicCode = `import {
  TeamChannelPicker,
  type ITeamChannelPickerOption,
} from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [channels, setChannels] = useState<ITeamChannelPickerOption[]>([]);

<TeamChannelPicker
  teamId={selectedTeamId}
  label="Choose channels"
  multiSelect
  maxSelectedOptions={3}
  placeholder="Search channels"
  selectedOptions={channels}
  onSelectionChange={setChannels}
/>`;

export const peoplePickerBasicCode = `import { PeoplePicker, type IPeoplePickerOption } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<IPeoplePickerOption[]>([]);

<PeoplePicker
  label="Choose a person"
  placeholder="Search people"
  pageSize={25}
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>`;

export const peoplePickerMultiCode = `import { PeoplePicker, type IPeoplePickerOption } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<IPeoplePickerOption[]>([]);

<PeoplePicker
  label="Reviewers"
  multiSelect
  maxSelectedOptions={3}
  placeholder="Search and pick up to 3 people"
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>`;

export const listPickerBasicCode = `import { ListPicker } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selectedList, setSelectedList] = useState<string[]>([]);

<ListPicker
  label="Choose a list"
  placeholder="Search lists and libraries"
  pageSize={25}
  selectedList={selectedList}
  onSelectionChanged={(value) =>
    setSelectedList(Array.isArray(value) ? value : value ? [value] : [])
  }
/>`;

export const listPickerMultiCode = `import { ListPicker, LibsOrderBy, type IListPickerOption } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<IListPickerOption[]>([]);

{/* baseTemplate 101 restricts the picker to document libraries */}
<ListPicker
  label="Choose document libraries"
  baseTemplate={101}
  orderBy={LibsOrderBy.Title}
  multiSelect
  pageSize={25}
  selectedOptions={selected}
  onSelectionChange={setSelected}
  placeholder="Search document libraries"
/>`;

export const fieldPickerBasicCode = `import { FieldPicker, FieldsOrderBy, type IFieldPickerField } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<string[]>([]);

<FieldPicker
  // Fields of this list. Omit to list the web's site columns instead.
  listId="a1b2c3d4-0000-0000-0000-000000000000"
  label="Choose a field"
  includeHidden={false}
  includeReadOnly={false}
  orderBy={FieldsOrderBy.Title}
  pageSize={25}
  selectedFields={selected}
  onSelectionChanged={(fields) => {
    const list = Array.isArray(fields) ? fields : [fields];
    setSelected(list.map((field: IFieldPickerField) => field.InternalName ?? ''));
  }}
/>`;

export const contentTypePickerCode = `import { ContentTypePicker, ContentTypesOrderBy } from '@spteck/spfx-react-controls/content-type-picker';

// Inside SPFxControlsProvider
<ContentTypePicker
  label="Site content type"
  placeholder="Search content types"
  includeHidden={false}
  orderBy={ContentTypesOrderBy.Name}
  showBlankOption
  onSelectionChanged={(contentType) => console.log(contentType)}
/>;
`;

export const libraryContentTypePickerCode = `import { ContentTypePicker } from '@spteck/spfx-react-controls/content-type-picker';

<ContentTypePicker
  listId={libraryId}
  label="Library content types"
  multiSelect
  onSelectionChange={(options) =>
    console.log(options.map(({ contentType }) => contentType.Id.StringValue))
  }
/>;
`;

export const fieldPickerMultiCode = `import { FieldPicker, FieldsOrderBy, type IFieldPickerField } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [selected, setSelected] = useState<string[]>([]);

<FieldPicker
  label="Choose fields"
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
/>`;

export const pickerErrorCode = `import { ListPicker } from '@spteck/spfx-react-controls';

{/* The loader rejects once, then succeeds — the picker shows the error
    and the retry action recovers. */}
const flakyLoader = async (searchText: string, skip: number, top: number) => {
  if (shouldFail) throw new Error('Simulated throttling response (429).');
  return fetchLists(searchText, skip, top);
};

<ListPicker
  loadLists={flakyLoader}
  label="Throttled on first load"
  placeholder="Focus to trigger the simulated failure"
  pageSize={25}
/>`;

export const pickerMockLoaderCode = `import { SitePicker, type ISiteSearchPage } from '@spteck/spfx-react-controls';

{/* Every picker accepts a loader override, so the real control can be
    driven by any data source — a mock, a proxy, or a custom client. */}
const searchSites = async (
  query: string,
  from: number,
  size: number,
): Promise<ISiteSearchPage> => {
  const matches = ALL_SITES.filter((site) =>
    site.displayName.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const page = matches.slice(from, from + size);
  return {
    sites: page,
    hasMore: from + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
};

<SitePicker searchSites={searchSites} pageSize={25} />`;

export const folderPickerBasicCode = `import { FolderPicker } from '@spteck/spfx-react-controls';

<FolderPicker
  label="Choose a folder"
  rootFolder={{
    Name: 'Shared Documents',
    ServerRelativeUrl: '/sites/intranet/Shared Documents',
  }}
  pageSize={25}
  onSelect={(folder) => console.log(folder.ServerRelativeUrl)}
/>`;

export const folderPickerTreeCode = `import { FolderPicker } from '@spteck/spfx-react-controls';

<FolderPicker
  label="Choose folders"
  rootFolder={{
    Name: 'Shared Documents',
    ServerRelativeUrl: '/sites/intranet/Shared Documents',
  }}
  selectionMode="multiple"
  // Each node loads its own children on first expand and pages them
  // with infinite scroll — the rest of the tree is never re-rendered.
  onSelectionChange={(folders) =>
    console.log(folders.map((folder) => folder.serverRelativeUrl))
  }
/>`;

export const taxonomyPickerBasicCode = `import { TaxonomyPicker } from '@spteck/spfx-react-controls';

<TaxonomyPicker
  label="Category"
  termSetId="a1b2c3d4-0000-0000-0000-000000000001"
  pageSize={25}
  onSelect={(term) => console.log(term.id, term.path)}
/>`;

export const taxonomyPickerTreeCode = `import { TaxonomyPicker } from '@spteck/spfx-react-controls';

<TaxonomyPicker
  label="Categories"
  termSetId="a1b2c3d4-0000-0000-0000-000000000001"
  selectionMode="multiple"
  // Each term loads its own children on first expand and pages them
  // with infinite scroll — the rest of the tree is never re-rendered.
  onSelectionChange={(terms) =>
    console.log(terms.map((term) => term.path))
  }
/>`;

export const treeControlSingleCode = `import { TreeControl, type ITreeControlNode } from '@spteck/spfx-react-controls';

const nodes: ITreeControlNode[] = [
  { value: '/Shared Documents/Finance', text: 'Finance', hasChildren: true },
  { value: '/Shared Documents/Legal', text: 'Legal', hasChildren: true },
];

<TreeControl
  nodes={nodes}
  selectionMode="single"
  // Called once per node, on first expand. Return the next page.
  loadChildren={async (node, skip, top) => {
    const page = await getSubFolders(node.value, skip, top);
    return { nodes: page.items, hasMore: page.hasMore };
  }}
  onSelectionChange={(values, selected) => console.log(values, selected)}
/>`;

export const treeControlMultipleCode = `import { TreeControl } from '@spteck/spfx-react-controls';

<TreeControl
  nodes={nodes}
  selectionMode="multiple"
  defaultExpandedValues={['/Shared Documents/Finance']}
  loadChildren={loadChildren}
  onSelectionChange={(values) => setSelectedFolders(values)}
/>`;
