import React, { useCallback, useState } from 'react';
import { Badge, Button, tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ContentTypePickerSamples } from './ContentTypePickerSamples';
import {
  FieldPicker,
  FieldsOrderBy,
  FolderPicker,
  ListPicker,
  LibsOrderBy,
  PeoplePicker,
  SitePicker,
  Stack,
  TeamChannelPicker,
  TeamPicker,
  TaxonomyPicker,
  TreeControl,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import type {
  IFieldPickerField,
  IFolderPickerOption,
  IListPickerOption,
  IPeoplePickerOption,
  ISitePickerOption,
  ITeamChannelPickerOption,
  ITeamPickerOption,
  ITaxonomyPickerOption,
} from '@spteck/spfx-react-controls';
import {
  sitePickerProps,
  teamChannelPickerProps,
  teamPickerProps,
  peoplePickerProps,
  listPickerProps,
  fieldPickerProps,
  folderPickerProps,
  taxonomyPickerProps,
  treeControlProps,
} from '../../data/componentProps';
import {
  sitePickerBasicCode,
  sitePickerMultiCode,
  teamChannelPickerBasicCode,
  teamPickerBasicCode,
  teamPickerMultiCode,
  peoplePickerBasicCode,
  peoplePickerMultiCode,
  listPickerBasicCode,
  listPickerMultiCode,
  fieldPickerBasicCode,
  fieldPickerMultiCode,
  folderPickerBasicCode,
  folderPickerTreeCode,
  taxonomyPickerBasicCode,
  taxonomyPickerTreeCode,
  treeControlSingleCode,
  treeControlMultipleCode,
  pickerErrorCode,
} from '../../data/pickerShowcaseCodeSamples';
import {
  MOCK_COUNTS,
  MOCK_FOLDER_ROOT,
  MOCK_TERM_SET_ID,
  MOCK_TREE_NODES,
  createFlakyListLoader,
  mockLoadFields,
  mockLoadFolders,
  mockLoadChannels,
  mockLoadLists,
  mockLoadTeams,
  mockLoadTerms,
  mockLoadTreeChildren,
  mockSearchPeople,
  mockSearchSites,
} from '../../data/pickerMockData';

const hintStyle: React.CSSProperties = {
  color: tokens.colorNeutralForeground3,
  fontSize: tokens.fontSizeBase200,
};

const selectionStyle: React.CSSProperties = {
  color: tokens.colorNeutralForeground2,
  fontSize: tokens.fontSizeBase200,
  wordBreak: 'break-word',
};

interface IPickerShowcaseProps {
  useLiveTeams?: boolean;
}

export const PickerShowcase: React.FC<IPickerShowcaseProps> = ({
  useLiveTeams = false,
}) => {
  /* ── SitePicker ── */
  const [selectedSites, setSelectedSites] = useState<ISitePickerOption[]>([]);

  /* ── PeoplePicker ── */
  const [selectedPeople, setSelectedPeople] = useState<IPeoplePickerOption[]>([]);
  const [selectedProjectPeople, setSelectedProjectPeople] = useState<
    IPeoplePickerOption[]
  >([]);

  /* ── TeamPicker ── */
  const [selectedTeams, setSelectedTeams] = useState<ITeamPickerOption[]>([]);
  const [selectedProjectTeams, setSelectedProjectTeams] = useState<ITeamPickerOption[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<ITeamChannelPickerOption[]>([]);
  const selectedTeamId = selectedTeams[0]?.id ?? '';

  /* ── ListPicker ── */
  const [selectedLists, setSelectedLists] = useState<IListPickerOption[]>([]);
  const [selectedListIds, setSelectedListIds] = useState<string[]>([]);

  /* ── FieldPicker ── */
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  /* ── FolderPicker ── */
  const [selectedFolders, setSelectedFolders] = useState<IFolderPickerOption[]>([]);
  const [selectedFoldersMulti, setSelectedFoldersMulti] = useState<IFolderPickerOption[]>([]);

  /* ── TaxonomyPicker ── */
  const [selectedTerms, setSelectedTerms] = useState<ITaxonomyPickerOption[]>([]);
  const [selectedTermsMulti, setSelectedTermsMulti] = useState<ITaxonomyPickerOption[]>([]);

  /* ── TreeControl ── */
  const [treeSingleValues, setTreeSingleValues] = useState<string[]>([]);
  const [treeMultipleValues, setTreeMultipleValues] = useState<string[]>([]);

  /* ── Error demo ── */
  const [flakyKey, setFlakyKey] = useState(0);
  const [flakyLoader, setFlakyLoader] = useState(() => createFlakyListLoader(1));

  const resetFlakyDemo = useCallback((): void => {
    setFlakyLoader(() => createFlakyListLoader(1));
    setFlakyKey((value) => value + 1);
  }, []);

  const handleSiteSelectionChange = useCallback((sites: ISitePickerOption[]): void => {
    setSelectedSites(sites);
  }, []);

  const handleListSelectionChange = useCallback((lists: IListPickerOption[]): void => {
    setSelectedLists(lists);
  }, []);

  const handleListSelectionChanged = useCallback((value: string | string[]): void => {
    setSelectedListIds(Array.isArray(value) ? value : value ? [value] : []);
  }, []);

  const handleFolderSelectionChange = useCallback((folders: IFolderPickerOption[]): void => {
    setSelectedFolders(folders);
  }, []);

  const handleFolderMultiSelectionChange = useCallback(
    (folders: IFolderPickerOption[]): void => {
      setSelectedFoldersMulti(folders);
    },
    [],
  );

  const handleTreeSingleChange = useCallback((values: string[]): void => {
    setTreeSingleValues(values);
  }, []);

  const handleTreeMultipleChange = useCallback((values: string[]): void => {
    setTreeMultipleValues(values);
  }, []);

  const handleTermSelectionChange = useCallback((terms: ITaxonomyPickerOption[]): void => {
    setSelectedTerms(terms);
  }, []);

  const handleTermMultiSelectionChange = useCallback(
    (terms: ITaxonomyPickerOption[]): void => {
      setSelectedTermsMulti(terms);
    },
    [],
  );

  const handleFieldSelectionChanged = useCallback(
    (value: IFieldPickerField | IFieldPickerField[]): void => {
      const list = Array.isArray(value) ? value : value ? [value] : [];
      setSelectedFields(
        list.map((field) => field.InternalName ?? '').filter((name) => name.length > 0),
      );
    },
    [],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Pickers"
        description="Browse examples for SharePoint, Teams, and taxonomy pickers. The samples supply mock catalogs, and the SPFx SPA can load the signed-in user's joined Teams."
      />

      <Stack direction="horizontal" gap="s" wrap>
        <Badge appearance="tint" color="informative">
          {MOCK_COUNTS.sites} mock sites
        </Badge>
        <Badge appearance="tint" color={useLiveTeams ? 'success' : 'informative'}>
          {useLiveTeams ? 'live Graph people' : `${MOCK_COUNTS.people} mock people`}
        </Badge>
        <Badge appearance="tint" color={useLiveTeams ? 'success' : 'informative'}>
          {useLiveTeams ? 'live joined Teams' : `${MOCK_COUNTS.teams} mock teams`}
        </Badge>
        <Badge appearance="tint" color="informative">
          {MOCK_COUNTS.channels} mock channels per team
        </Badge>
        <Badge appearance="tint" color="informative">
          {MOCK_COUNTS.lists} mock lists
        </Badge>
        <Badge appearance="tint" color="informative">
          {MOCK_COUNTS.fields} mock fields
        </Badge>
        <Badge appearance="tint" color="informative">
          {MOCK_COUNTS.folders} mock folders
        </Badge>
        <Badge appearance="tint" color="informative">
          {MOCK_COUNTS.terms} mock terms
        </Badge>
      </Stack>

      {/* ───────────────────────── SitePicker ───────────────────────── */}
      <ShowcaseSection
        title="SitePicker — single selection"
        description="Focus the picker to load the first page of 25 sites without typing. Typing runs a debounced server-side search; scrolling appends the next page."
        properties={sitePickerProps}
        code={sitePickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <SitePicker
            searchSites={mockSearchSites}
            placeholder="Search sites"
            pageSize={25}
            selectedOptions={selectedSites}
            onSelectionChange={handleSiteSelectionChange}
          />
          <TypographyControl style={selectionStyle}>
            {selectedSites.length > 0
              ? `Selected: ${selectedSites.map((site) => site.displayName).join(', ')}`
              : 'No site selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="SitePicker — multi selection"
        description="maxSelectedOptions caps the selection. Selection survives pagination, searching and reopening."
        code={sitePickerMultiCode}
      >
        <Stack direction="vertical" gap="m">
          <SitePicker
            searchSites={mockSearchSites}
            placeholder="Search and pick up to 3 sites"
            pageSize={25}
            maxSelectedOptions={3}
            selectedOptions={selectedSites}
            onSelectionChange={handleSiteSelectionChange}
          />
          <TypographyControl style={selectionStyle}>
            {selectedSites.length > 0
              ? `${selectedSites.length} of 3 selected: ${selectedSites
                  .map((site) => site.displayName)
                  .join(', ')}`
              : 'Select up to 3 sites.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ───────────────────────── PeoplePicker ───────────────────────── */}
      <ShowcaseSection
        title="PeoplePicker — single selection"
        description={
          useLiveTeams
            ? 'Calls the Microsoft Graph /users directory endpoint (delegated User.Read.All). Focus to load the first page without typing, then type for a debounced server-side search over name, e-mail and UPN. Results are security-trimmed by Graph.'
            : 'Uses the same production control with a mock loader. Open it to load people, then use search and infinite scrolling.'
        }
        properties={peoplePickerProps}
        code={peoplePickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <PeoplePicker
            label="Choose a person"
            placeholder="Search people"
            pageSize={25}
            searchPeople={useLiveTeams ? undefined : mockSearchPeople}
            selectedOptions={selectedPeople}
            onSelectionChange={setSelectedPeople}
          />
          <TypographyControl style={selectionStyle}>
            {selectedPeople.length > 0
              ? `Selected: ${selectedPeople
                  .map((person) => person.displayName)
                  .join(', ')}`
              : 'No person selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="PeoplePicker — multi selection"
        description="multiSelect and maxSelectedOptions enable a bounded selection while keeping the same Graph catalogue and search behaviour."
        code={peoplePickerMultiCode}
      >
        <Stack direction="vertical" gap="m">
          <PeoplePicker
            label="Reviewers"
            multiSelect
            maxSelectedOptions={3}
            placeholder="Search and pick up to 3 people"
            pageSize={25}
            searchPeople={useLiveTeams ? undefined : mockSearchPeople}
            selectedOptions={selectedProjectPeople}
            onSelectionChange={setSelectedProjectPeople}
          />
          <TypographyControl style={selectionStyle}>
            {selectedProjectPeople.length > 0
              ? `${selectedProjectPeople.length} of 3 selected: ${selectedProjectPeople
                  .map((person) => person.displayName)
                  .join(', ')}`
              : 'Select up to 3 people.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TeamPicker — single selection"
        description={
          useLiveTeams
            ? 'Loads the signed-in user’s joined Teams from Microsoft Graph. The Graph catalogue is cached, then searched and paged locally.'
            : 'Uses the same production control with a mock loader. Open it to load teams, then use search and infinite scrolling.'
        }
        properties={teamPickerProps}
        code={teamPickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <TeamPicker
            label="Choose a team"
            placeholder="Search Teams"
            pageSize={25}
            loadTeams={useLiveTeams ? undefined : mockLoadTeams}
            selectedOptions={selectedTeams}
            onSelectionChange={(teams) => {
              setSelectedTeams(teams);
              setSelectedChannels([]);
            }}
          />
          <TypographyControl style={selectionStyle}>
            {selectedTeams.length > 0
              ? `Selected: ${selectedTeams
                  .map((team) => team.displayName)
                  .join(', ')}`
              : 'No team selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TeamChannelPicker"
        description={
          useLiveTeams
            ? 'Uses the team selected above and calls Microsoft Graph for only the standard, private and shared channels the signed-in user can access.'
            : 'Select a mock team above, then search the channels returned for that team. Standard, private and shared channel metadata is preserved.'
        }
        properties={teamChannelPickerProps}
        code={teamChannelPickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <TeamChannelPicker
            teamId={selectedTeamId}
            label="Choose channels"
            multiSelect
            maxSelectedOptions={3}
            pageSize={25}
            disabled={!selectedTeamId}
            loadChannels={useLiveTeams ? undefined : mockLoadChannels}
            placeholder={
              selectedTeamId ? 'Search accessible channels' : 'Select a team first'
            }
            selectedOptions={selectedChannels}
            onSelectionChange={setSelectedChannels}
          />
          <TypographyControl style={selectionStyle}>
            {!selectedTeamId
              ? 'Select a team in the single-selection TeamPicker above.'
              : selectedChannels.length > 0
                ? `${selectedChannels.length} selected: ${selectedChannels
                    .map((channel) => channel.displayName)
                    .join(', ')}`
                : 'No channel selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TeamPicker — multi selection"
        description="multiSelect and maxSelectedOptions enable a bounded selection while keeping the same Graph catalogue and search behaviour."
        code={teamPickerMultiCode}
      >
        <Stack direction="vertical" gap="m">
          <TeamPicker
            label="Project teams"
            multiSelect
            maxSelectedOptions={3}
            pageSize={25}
            loadTeams={useLiveTeams ? undefined : mockLoadTeams}
            placeholder="Search and pick up to 3 teams"
            selectedOptions={selectedProjectTeams}
            onSelectionChange={setSelectedProjectTeams}
          />
          <TypographyControl style={selectionStyle}>
            {selectedProjectTeams.length > 0
              ? `${selectedProjectTeams.length} of 3 selected: ${selectedProjectTeams
                  .map((team) => team.displayName)
                  .join(', ')}`
              : 'Select up to 3 teams.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ───────────────────────── ListPicker ───────────────────────── */}
      <ShowcaseSection
        title="ListPicker — single selection"
        description="Lists and document libraries with default first-page discovery, debounced search and infinite scrolling."
        properties={listPickerProps}
        code={listPickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <ListPicker
            loadLists={mockLoadLists}
            label="Choose a list"
            placeholder="Search lists and libraries"
            pageSize={25}
            selectedList={selectedListIds}
            onSelectionChanged={handleListSelectionChanged}
          />
          <TypographyControl style={selectionStyle}>
            {selectedListIds.length > 0
              ? `Selected list id: ${selectedListIds.join(', ')}`
              : 'No list selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ListPicker — document libraries only"
        description="baseTemplate filters the result set server-side. 101 restricts the picker to document libraries."
        code={listPickerMultiCode}
      >
        <Stack direction="vertical" gap="m">
          <ListPicker
            loadLists={mockLoadLists}
            label="Choose document libraries"
            baseTemplate={101}
            orderBy={LibsOrderBy.Title}
            multiSelect
            pageSize={25}
            selectedOptions={selectedLists}
            onSelectionChange={handleListSelectionChange}
            placeholder="Search document libraries"
          />
          <TypographyControl style={selectionStyle}>
            {selectedLists.length > 0
              ? `${selectedLists.length} selected: ${selectedLists
                  .map((list) => list.title)
                  .join(', ')}`
              : 'Select one or more document libraries.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ContentTypePickerSamples />

      {/* ───────────────────────── FieldPicker ───────────────────────── */}
      <ShowcaseSection
        title="FieldPicker — single selection"
        description="Fields of a specific list (listId) or the web's site columns when omitted. Default first-page discovery, debounced search and infinite scrolling."
        properties={fieldPickerProps}
        code={fieldPickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <FieldPicker
            loadFields={mockLoadFields}
            label="Choose a field"
            includeHidden={false}
            includeReadOnly={false}
            orderBy={FieldsOrderBy.Title}
            pageSize={25}
            selectedFields={selectedFields}
            onSelectionChanged={handleFieldSelectionChanged}
            placeholder="Search fields"
          />
          <TypographyControl style={selectionStyle}>
            {selectedFields.length > 0
              ? `Selected field: ${selectedFields.join(', ')}`
              : 'No field selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="FieldPicker — multi selection"
        description="multiSelect allows several fields. The payload uses the PnP ISPField shape so existing handlers keep working."
        code={fieldPickerMultiCode}
      >
        <Stack direction="vertical" gap="m">
          <FieldPicker
            loadFields={mockLoadFields}
            label="Choose fields"
            includeHidden={false}
            includeReadOnly={false}
            orderBy={FieldsOrderBy.Title}
            multiSelect
            pageSize={25}
            selectedFields={selectedFields}
            onSelectionChanged={handleFieldSelectionChanged}
            placeholder="Search fields"
          />
          <TypographyControl style={selectionStyle}>
            {selectedFields.length > 0
              ? `${selectedFields.length} selected: ${selectedFields.join(', ')}`
              : 'Select one or more fields.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ───────────────────────── FolderPicker ───────────────────────── */}
      <ShowcaseSection
        title="FolderPicker — single selection"
        description="The trigger shows the committed selection as a tag with the folder's full server-relative path. Opening it reveals the folder tree with OK and Cancel: selecting only updates a draft, OK commits it, Cancel discards it. Reopening shows the committed folder already checked."
        properties={folderPickerProps}
        code={folderPickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <FolderPicker
            loadFolders={mockLoadFolders}
            label="Choose a folder"
            rootFolder={{ Name: 'Shared Documents', ServerRelativeUrl: MOCK_FOLDER_ROOT }}
            pageSize={25}
            selectedOptions={selectedFolders}
            onSelectionChange={handleFolderSelectionChange}
          />
          <TypographyControl style={selectionStyle}>
            {selectedFolders.length > 0
              ? `Selected: ${selectedFolders.map((folder) => folder.serverRelativeUrl).join(', ')}`
              : 'No folder selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="FolderPicker — multiple selection"
        description="selectionMode=&quot;multiple&quot; lets the tree accumulate folders. Each node loads its own children on first expand and pages them with infinite scroll, so expanding never reloads the rest of the tree."
        properties={folderPickerProps}
        code={folderPickerTreeCode}
      >
        <Stack direction="vertical" gap="m">
          <FolderPicker
            loadFolders={mockLoadFolders}
            label="Choose folders"
            rootFolder={{ Name: 'Shared Documents', ServerRelativeUrl: MOCK_FOLDER_ROOT }}
            selectionMode="multiple"
            pageSize={25}
            selectedOptions={selectedFoldersMulti}
            onSelectionChange={handleFolderMultiSelectionChange}
          />
          <TypographyControl style={selectionStyle}>
            {selectedFoldersMulti.length > 0
              ? `Selected ${selectedFoldersMulti.length}: ${selectedFoldersMulti
                  .map((folder) => folder.serverRelativeUrl)
                  .join(', ')}`
              : 'Expand a folder to browse its sub-folders.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ───────────────────────── TaxonomyPicker ───────────────────────── */}
      <ShowcaseSection
        title="TaxonomyPicker — single selection"
        description="Scoped to the term set passed through termSetId. The trigger shows the committed term as a tag with its full path inside the set. Opening it reveals the term tree with OK and Cancel: selecting only updates a draft, OK commits it, Cancel discards it."
        properties={taxonomyPickerProps}
        code={taxonomyPickerBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <TaxonomyPicker
            loadTerms={mockLoadTerms}
            label="Choose a term"
            termSetId={MOCK_TERM_SET_ID}
            pageSize={25}
            selectedOptions={selectedTerms}
            onSelectionChange={handleTermSelectionChange}
          />
          <TypographyControl style={selectionStyle}>
            {selectedTerms.length > 0
              ? `Selected: ${selectedTerms.map((term) => term.path).join(', ')}`
              : 'No term selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TaxonomyPicker — multiple selection"
        description="selectionMode=&quot;multiple&quot; lets the tree accumulate terms. Each term loads its own children on first expand and pages them with infinite scroll, so expanding never reloads the rest of the tree."
        properties={taxonomyPickerProps}
        code={taxonomyPickerTreeCode}
      >
        <Stack direction="vertical" gap="m">
          <TaxonomyPicker
            loadTerms={mockLoadTerms}
            label="Choose terms"
            termSetId={MOCK_TERM_SET_ID}
            selectionMode="multiple"
            pageSize={25}
            selectedOptions={selectedTermsMulti}
            onSelectionChange={handleTermMultiSelectionChange}
          />
          <TypographyControl style={selectionStyle}>
            {selectedTermsMulti.length > 0
              ? `Selected ${selectedTermsMulti.length}: ${selectedTermsMulti
                  .map((term) => term.path)
                  .join(', ')}`
              : 'Expand a term to browse its children.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ───────────────────────── TreeControl ───────────────────────── */}
      <ShowcaseSection
        title="TreeControl — single selection"
        description="The standalone tree behind FolderPicker. Children are fetched per node on first expand and paged with infinite scroll, so expanding one branch never re-renders the others."
        properties={treeControlProps}
        code={treeControlSingleCode}
      >
        <Stack direction="vertical" gap="m">
          <TreeControl
            nodes={MOCK_TREE_NODES}
            loadChildren={mockLoadTreeChildren}
            selectionMode="single"
            label="Choose a folder"
            pageSize={25}
            selectedValues={treeSingleValues}
            onSelectionChange={handleTreeSingleChange}
          />
          <TypographyControl style={selectionStyle}>
            {treeSingleValues.length > 0
              ? `Selected: ${treeSingleValues[0]}`
              : 'Expand a node to browse its children.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TreeControl — multiple selection"
        description="selectionMode switches the checkboxes to square and lets several nodes be selected at once. Selection is reported as values plus the resolved nodes."
        properties={treeControlProps}
        code={treeControlMultipleCode}
      >
        <Stack direction="vertical" gap="m">
          <TreeControl
            nodes={MOCK_TREE_NODES}
            loadChildren={mockLoadTreeChildren}
            selectionMode="multiple"
            label="Choose folders"
            pageSize={25}
            defaultExpandedValues={[`${MOCK_FOLDER_ROOT}/Annual Reports`]}
            selectedValues={treeMultipleValues}
            onSelectionChange={handleTreeMultipleChange}
          />
          <TypographyControl style={selectionStyle}>
            {treeMultipleValues.length > 0
              ? `${treeMultipleValues.length} selected: ${treeMultipleValues.join(', ')}`
              : 'Select one or more folders.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ───────────────────────── Error / retry ───────────────────────── */}
      <ShowcaseSection
        title="Error handling and retry"
        description="The loader rejects once to simulate a throttled request. The picker surfaces the error and the retry action recovers."
        code={pickerErrorCode}
      >
        <Stack direction="vertical" gap="m">
          <ListPicker
            key={flakyKey}
            loadLists={flakyLoader}
            label="Throttled on first load"
            placeholder="Focus to trigger the simulated failure"
            pageSize={25}
          />
          <Stack direction="horizontal" gap="s" alignItems="center">
            <TypographyControl style={hintStyle}>
              The first request fails; press retry inside the picker to recover.
            </TypographyControl>
            <Button
              appearance="subtle"
              size="small"
              onClick={resetFlakyDemo}
            >
              Reset demo
            </Button>
          </Stack>
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
