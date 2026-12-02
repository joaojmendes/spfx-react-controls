import * as React from 'react';
import {
  Badge,
  Button,
  Divider,
  Input,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
  Textarea,
  tokens,
} from '@fluentui/react-components';
import { ArrowSync24Regular } from '@fluentui/react-icons';
import { SPPermission } from '@microsoft/sp-page-context';
import type { User } from '@microsoft/microsoft-graph-types';

import { Stack } from '@spteck/spfx-react-controls/stack';
import { TypographyControl } from '@spteck/spfx-react-controls/typography-control';
import { SitePicker, type ISitePickerOption } from '@spteck/spfx-react-controls/site-picker';
import { TeamPicker, type ITeamPickerOption } from '@spteck/spfx-react-controls/team-picker';
import {
  TeamChannelPicker,
  type ITeamChannelPickerOption,
} from '@spteck/spfx-react-controls/team-channel-picker';
import { ListPicker, LibsOrderBy } from '@spteck/spfx-react-controls/list-picker';
import { FieldPicker, FieldsOrderBy, type IFieldPickerField } from '@spteck/spfx-react-controls/field-picker';
import { FolderPicker, useFolderPickerTree, type IFolderPickerOption } from '@spteck/spfx-react-controls/folder-picker';
import { TaxonomyPicker, type ITaxonomyPickerOption } from '@spteck/spfx-react-controls/taxonomy-picker';
import {
  TermSetNavigation,
  type ITermSetNavigationAction,
} from '@spteck/spfx-react-controls/term-set-navigation';
import {
  PermissionLevel,
  SecurityTrimmedControl,
} from '@spteck/spfx-react-controls/security-trimmed-control';
import { TreeControl } from '@spteck/spfx-react-controls/tree-control';
import {
  DEFAULT_LOCATION_PICKER_MAP_STYLE,
  LocationPicker,
  createMapTilerGeocoder,
  type ILocationPickerValue,
} from '@spteck/spfx-react-controls/location-picker';
import {
  Accordion,
  AccordionItem,
  AccordionItemHeading,
  AccordionItemButton,
  AccordionItemPanel,
} from '@spteck/spfx-react-controls/accordion';
import { SPFilePicker, type ISPFilePickerItem } from '@spteck/spfx-react-controls/sp-file-picker';
import { StackedUsers } from '@spteck/spfx-react-controls/stacked-users';
import { UserProfile, UserProfileMode, type IUserProfileData } from '@spteck/spfx-react-controls/user-profile';
import { MyTeam, type ITeamMember } from '@spteck/spfx-react-controls/my-team';
import { Mensions, type GraphUser } from '@spteck/spfx-react-controls/mentions';
import { ListItemActivityMessage } from '@spteck/spfx-react-controls/list-item-activity-message';
import {
  AttachmentsDisplayMode,
  ListItemAttachments,
} from '@spteck/spfx-react-controls/list-item-attachments';
import { ListItemComments } from '@spteck/spfx-react-controls/list-item-comments';
import { useSPFxContext, useSPFxTheme } from '@spteck/spfx-react-controls/spfx';

import type { ISharePointDataProps } from './ISharePointDataProps';
import { useShowcaseData } from './useShowcaseData';
import { useSharePointDataStyles } from './useSharePointDataStyles';
import { PageHeader } from './showcase/PageHeader';
import { ShowcaseSection } from './showcase/ShowcaseSection';
import {
  accordionButtonProps,
  accordionHeadingProps,
  accordionItemProps,
  accordionPanelProps,
  accordionProps,
  accordionStateProps,
  activityMessageProps,
  fieldPickerProps,
  folderPickerProps,
  locationPickerProps,
  listItemAttachmentsProps,
  listItemCommentsProps,
  listPickerProps,
  mensionsProps,
  myTeamProps,
  sitePickerProps,
  teamChannelPickerProps,
  teamPickerProps,
  spFilePickerProps,
  stackedUsersProps,
  securityTrimmedControlProps,
  taxonomyPickerProps,
  termSetNavigationProps,
  treeControlProps,
  userProfileProps,
} from './sections/propsDefinitions';
import {
  accordionCode,
  activityMessageCode,
  fieldPickerCode,
  folderPickerCode,
  folderPickerTreeCode,
  locationPickerCode,
  listItemAttachmentsCode,
  listItemCommentsCode,
  listPickerCode,
  mensionsCode,
  myTeamCode,
  sitePickerCode,
  teamChannelPickerCode,
  teamPickerCode,
  spFilePickerCode,
  stackedUsersCode,
  securityTrimmedControlCode,
  taxonomyPickerCode,
  taxonomyPickerTreeCode,
  termSetNavigationCode,
  treeControlCode,
  userProfileCode,
} from './sections/codeSnippets';

const DEFAULT_TERM_SET_ID = '8ed8c9ea-7052-4c1d-a4d7-b9c10bffea6f';
const TERM_NAVIGATION_ACTIONS: ITermSetNavigationAction[] = [
  { key: 'add', text: 'Add', iconProps: { iconName: 'Add' } },
  { key: 'edit', text: 'Edit', iconProps: { iconName: 'Edit' } },
  { key: 'remove', text: 'Remove', iconProps: { iconName: 'Delete' } },
];
const MAPTILER_API_KEY = new URL(DEFAULT_LOCATION_PICKER_MAP_STYLE).searchParams.get('key');
const locationGeocoder = MAPTILER_API_KEY
  ? createMapTilerGeocoder({
      apiKey: MAPTILER_API_KEY,
      country: 'pt',
      language: 'pt',
    })
  : undefined;

const toTeamMember = (user: User): ITeamMember => ({
  id: user.id ?? '',
  displayName: user.displayName ?? undefined,
  jobTitle: user.jobTitle ?? undefined,
  mail: user.mail ?? undefined,
  userPrincipalName: user.userPrincipalName ?? undefined,
  department: user.department ?? undefined,
  officeLocation: user.officeLocation ?? undefined,
  mobilePhone: user.mobilePhone ?? undefined,
  businessPhones: user.businessPhones ?? undefined,
});

const toProfileData = (user: User | undefined): IUserProfileData | undefined => {
  if (!user) {
    return undefined;
  }

  return {
    displayName: user.displayName ?? undefined,
    givenName: user.givenName ?? undefined,
    surname: user.surname ?? undefined,
    jobTitle: user.jobTitle ?? undefined,
    department: user.department ?? undefined,
    companyName: user.companyName ?? undefined,
    officeLocation: user.officeLocation ?? undefined,
    city: user.city ?? undefined,
    country: user.country ?? undefined,
    mail: user.mail ?? undefined,
    mobilePhone: user.mobilePhone ?? undefined,
    businessPhones: user.businessPhones ?? undefined,
  };
};

export const SharePointData: React.FC<ISharePointDataProps> = (props) => {
  const {
    description,
    environmentMessage,
    userDisplayName,
    activitySiteId,
    activityListId,
    activityItemId,
    attachmentsListId,
    attachmentsItemId,
    commentsListId,
    commentsItemId,
  } = props;
  // Web part instances created before this property existed have no serialized
  // value, so fall back to the default instead of rendering an undefined id.
  const taxonomyTermSetId = (props.taxonomyTermSetId ?? DEFAULT_TERM_SET_ID).trim();
  const styles = useSharePointDataStyles();
  const theme = useSPFxTheme();
  const { currentUser, manager, directReports, colleagues, isLoading, error, reload } = useShowcaseData();

  const [selectedSites, setSelectedSites] = React.useState<ISitePickerOption[]>([]);
  const [selectedTeams, setSelectedTeams] = React.useState<ITeamPickerOption[]>([]);
  const [selectedChannels, setSelectedChannels] = React.useState<ITeamChannelPickerOption[]>([]);
  const [selectedLists, setSelectedLists] = React.useState<string[]>([]);
  const [selectedFields, setSelectedFields] = React.useState<string[]>([]);
  const [fieldPickerListId, setFieldPickerListId] = React.useState<string>('');
  const [selectedFolders, setSelectedFolders] = React.useState<IFolderPickerOption[]>([]);
  const [selectedMultiFolders, setSelectedMultiFolders] = React.useState<IFolderPickerOption[]>([]);
  const [selectedTerms, setSelectedTerms] = React.useState<ITaxonomyPickerOption[]>([]);
  const [selectedMultiTerms, setSelectedMultiTerms] = React.useState<ITaxonomyPickerOption[]>([]);
  const [treeControlValues, setTreeControlValues] = React.useState<string[]>([]);
  const [locationValue, setLocationValue] = React.useState<ILocationPickerValue | undefined>();
  const [expandedAccordionItems, setExpandedAccordionItems] = React.useState<string[]>(['intro']);
  const [pickedFiles, setPickedFiles] = React.useState<ISPFilePickerItem[]>([]);
  const [mentionValue, setMentionValue] = React.useState<string>('');
  const [profileData, setProfileData] = React.useState<IUserProfileData | undefined>(undefined);
  const [statusMessage, setStatusMessage] = React.useState<string>('');

  const mentionInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setProfileData(toProfileData(currentUser));
  }, [currentUser]);

  const teamMembers = React.useMemo<ITeamMember[]>(
    () => directReports.map(toTeamMember),
    [directReports],
  );

  const handleMentionSelect = React.useCallback((user: GraphUser, mentionChar: string): void => {
    setMentionValue((current) => {
      const triggerIndex = current.lastIndexOf(mentionChar);
      const prefix = triggerIndex < 0 ? current : current.slice(0, triggerIndex);
      return `${prefix}${mentionChar}${user.displayName} `;
    });
    window.setTimeout(() => mentionInputRef.current?.focus(), 0);
  }, []);

  const handleProfileUpdate = React.useCallback(async (data: IUserProfileData): Promise<void> => {
    setProfileData(data);
    setStatusMessage(`Profile form submitted for ${data.displayName ?? 'the current user'}.`);
  }, []);

  const handlePicked = React.useCallback((items: ISPFilePickerItem[]): void => {
    setPickedFiles(items);
    setStatusMessage(`${items.length} item(s) picked from SharePoint.`);
  }, []);

  const handleListSelectionChanged = React.useCallback((newValue: string | string[]): void => {
    const ids = Array.isArray(newValue) ? newValue : newValue ? [newValue] : [];
    setSelectedLists(ids);
    setStatusMessage(
      ids.length > 0 ? `${ids.length} list(s) selected.` : 'List selection cleared.',
    );
  }, []);

  const handleFieldSelectionChanged = React.useCallback(
    (newValue: IFieldPickerField | IFieldPickerField[]): void => {
      const list = Array.isArray(newValue) ? newValue : newValue ? [newValue] : [];
      const names = list.map((field) => field.InternalName ?? '').filter((name) => name.length > 0);
      setSelectedFields(names);
      setStatusMessage(
        names.length > 0 ? `${names.length} field(s) selected.` : 'Field selection cleared.',
      );
    },
    [],
  );

  const handleFolderSelectionChange = React.useCallback(
    (folders: IFolderPickerOption[]): void => {
      setSelectedFolders(folders);
      setStatusMessage(
        folders.length > 0 ? `${folders.length} folder(s) selected.` : 'Folder selection cleared.',
      );
    },
    [],
  );

  const handleMultiFolderSelectionChange = React.useCallback(
    (folders: IFolderPickerOption[]): void => {
      setSelectedMultiFolders(folders);
      setStatusMessage(
        folders.length > 0
          ? `${folders.length} folder(s) selected.`
          : 'Folder selection cleared.',
      );
    },
    [],
  );

  const handleTermSelectionChange = React.useCallback((terms: ITaxonomyPickerOption[]): void => {
    setSelectedTerms(terms);
    setStatusMessage(
      terms.length > 0 ? `Term selected: ${terms[0].path}` : 'Term selection cleared.',
    );
  }, []);

  const handleMultiTermSelectionChange = React.useCallback((terms: ITaxonomyPickerOption[]): void => {
    setSelectedMultiTerms(terms);
    setStatusMessage(
      terms.length > 0 ? `${terms.length} term(s) selected.` : 'Term selection cleared.',
    );
  }, []);

  const handleAccordionChange = React.useCallback((expandedUuids: string[]): void => {
    setExpandedAccordionItems(expandedUuids);
  }, []);

  const spfxContext = useSPFxContext();
  const treeRootUrl = React.useMemo(
    () => spfxContext?.pageContext.web.serverRelativeUrl || '/',
    [spfxContext],
  );
  const treeWebUrl = React.useMemo(
    () => spfxContext?.pageContext.web.absoluteUrl,
    [spfxContext],
  );
  const treeControlData = useFolderPickerTree({
    context: spfxContext,
    webAbsoluteUrl: treeWebUrl,
    rootFolderServerRelativeUrl: treeRootUrl,
    enabled: Boolean(treeRootUrl && treeWebUrl),
  });

  const handleTreeControlChange = React.useCallback((values: string[]): void => {
    setTreeControlValues(values);
    setStatusMessage(
      values.length > 0
        ? `${values.length} tree node(s) selected.`
        : 'Tree selection cleared.',
    );
  }, []);

  const handleLocationChange = React.useCallback(
    (next: ILocationPickerValue | undefined): void => {
      setLocationValue(next);
      setStatusMessage(
        next
          ? `Location selected: ${next.address?.formatted ?? `${next.coordinates[1]}, ${next.coordinates[0]}`}`
          : 'Location selection cleared.',
      );
    },
    [],
  );

  const activityConfigured = Boolean(activitySiteId && activityListId && activityItemId);
  const attachmentsListIdValue = (attachmentsListId ?? '').trim();
  const attachmentsItemIdValue = Number.parseInt((attachmentsItemId ?? '').trim(), 10);
  const attachmentsConfigured = Boolean(attachmentsListIdValue) && Number.isFinite(attachmentsItemIdValue) && attachmentsItemIdValue > 0;
  const [attachmentsDisplayMode, setAttachmentsDisplayMode] = React.useState<AttachmentsDisplayMode>(
    AttachmentsDisplayMode.Tiles,
  );
  const commentsListIdValue = (commentsListId ?? '').trim();
  const commentsItemIdValue = Number.parseInt((commentsItemId ?? '').trim(), 10);
  const commentsConfigured =
    Boolean(commentsListIdValue) && Number.isFinite(commentsItemIdValue) && commentsItemIdValue > 0;

  return (
    <div className={styles.root}>
      <PageHeader
        title="SharePoint data controls"
        description="Live demonstrations of the @spteck/spfx-react-controls components that read SharePoint and Microsoft Graph data through the SPFx context."
        badge="SPFx 1.24.2"
      />

      <Stack direction="horizontal" gap="m" alignItems="center" wrap className={styles.statusBar}>
        <Badge appearance="tint" color="informative">{environmentMessage}</Badge>
        <TypographyControl fontSize="s" color={tokens.colorNeutralForeground2}>
          {`Signed in as ${userDisplayName}`}
        </TypographyControl>
        <Button
          appearance="subtle"
          size="small"
          icon={<ArrowSync24Regular />}
          onClick={reload}
          disabled={isLoading}
        >
          Reload Graph data
        </Button>
        {isLoading ? <Spinner size="tiny" label="Loading Microsoft Graph data" /> : null}
      </Stack>

      {description ? (
        <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3} className={styles.description}>
          {description}
        </TypographyControl>
      ) : null}

      {error ? (
        <MessageBar intent="error" className={styles.messageBar}>
          <MessageBarBody>
            <MessageBarTitle>Microsoft Graph request failed</MessageBarTitle>
            {error}
          </MessageBarBody>
        </MessageBar>
      ) : null}

      {statusMessage ? (
        <MessageBar intent="success" className={styles.messageBar}>
          <MessageBarBody>{statusMessage}</MessageBarBody>
        </MessageBar>
      ) : null}

      <ShowcaseSection
        title="SitePicker"
        description="Delegated Microsoft Graph Search (POST /v1.0/search/query, entityTypes: ['site']) with default first-page discovery, debounced server-side search and infinite scrolling. Requires Sites.Read.All."
        code={sitePickerCode}
        properties={sitePickerProps}
      >
        <Stack direction="vertical" gap="m">
          <SitePicker
            selectedOptions={selectedSites}
            onSelectionChange={setSelectedSites}
            maxSelectedOptions={3}
            pageSize={25}
            placeholder="Search SharePoint sites"
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedSites.length > 0
              ? `Selected: ${selectedSites.map((site) => site.displayName).join(', ')}`
              : 'Focus the picker to load the first page of accessible sites without typing.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TeamPicker"
        description="Microsoft Teams teams joined by the signed-in user, loaded from GET /me/joinedTeams with Team.ReadBasic.All. Search and paging run over the locally cached Graph catalogue."
        code={teamPickerCode}
        properties={teamPickerProps}
      >
        <Stack direction="vertical" gap="m">
          <TeamPicker
            label="Choose teams"
            placeholder="Search Microsoft Teams"
            multiSelect
            maxSelectedOptions={3}
            pageSize={25}
            selectedOptions={selectedTeams}
            onSelectionChange={(teams) => {
              setSelectedTeams(teams);
              setSelectedChannels([]);
            }}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedTeams.length > 0
              ? `${selectedTeams.length} selected: ${selectedTeams
                  .map((team) => team.displayName)
                  .join(', ')}`
              : 'Focus the picker to load the signed-in user’s joined teams.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TeamChannelPicker"
        description="Uses the selected TeamPicker team id and GET /teams/{teamId}/channels. Microsoft Graph returns only the standard, private and shared channels the signed-in user can access."
        code={teamChannelPickerCode}
        properties={teamChannelPickerProps}
      >
        <Stack direction="vertical" gap="m">
          <TeamChannelPicker
            teamId={selectedTeams[0]?.id ?? ''}
            label="Choose channels"
            multiSelect
            maxSelectedOptions={3}
            pageSize={25}
            disabled={selectedTeams.length === 0}
            placeholder={
              selectedTeams.length > 0
                ? 'Search accessible channels'
                : 'Select a team first'
            }
            selectedOptions={selectedChannels}
            onSelectionChange={setSelectedChannels}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedTeams.length === 0
              ? 'Select a team in TeamPicker above to enable the channel picker.'
              : selectedChannels.length > 0
                ? `${selectedChannels.length} selected: ${selectedChannels
                    .map((channel) => channel.displayName)
                    .join(', ')}`
                : 'No channel selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ListPicker"
        description="SharePoint lists and document libraries (GET /_api/web/lists) with default first-page discovery, debounced server-side search and infinite scrolling. Composes the ItemPicker and mirrors the PnP ListPicker property surface."
        code={listPickerCode}
        properties={listPickerProps}
      >
        <Stack direction="vertical" gap="m">
          <ListPicker
            label="Choose document libraries"
            baseTemplate={101}
            orderBy={LibsOrderBy.Title}
            multiSelect
            pageSize={25}
            selectedList={selectedLists}
            onSelectionChanged={handleListSelectionChanged}
            placeholder="Search lists and libraries"
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedLists.length > 0
              ? `Selected list ids: ${selectedLists.join(', ')}`
              : 'Focus the picker to load the first page of accessible lists without typing.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="FieldPicker"
        description="Select one or more fields from a specific list (GET /_api/web/lists(guid'{listId}')/fields) or from the web's site columns when no list id is supplied. Default first-page discovery, debounced server-side search and infinite scrolling. Composes the ItemPicker and mirrors the PnP FieldPicker property surface."
        code={fieldPickerCode}
        properties={fieldPickerProps}
      >
        <Stack direction="vertical" gap="m">
          <Input
            value={fieldPickerListId}
            onChange={(_event, data) => setFieldPickerListId(data.value)}
            placeholder="List id (GUID) — leave empty to list site columns"
            aria-label="List id used by the FieldPicker"
          />
          <FieldPicker
            key={fieldPickerListId}
            listId={fieldPickerListId.trim() || undefined}
            label={fieldPickerListId.trim() ? 'Choose fields from the list' : 'Choose site columns'}
            includeHidden={false}
            includeReadOnly={false}
            orderBy={FieldsOrderBy.Title}
            multiSelect
            pageSize={25}
            selectedFields={selectedFields}
            onSelectionChanged={handleFieldSelectionChanged}
            placeholder="Search fields"
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedFields.length > 0
              ? `Selected fields: ${selectedFields.join(', ')}`
              : fieldPickerListId.trim()
                ? 'Focus the picker to load the first page of fields from the specified list.'
                : 'Focus the picker to load the first page of site columns without typing.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="FolderPicker"
        description="Browses the folders of a SharePoint library (GET /_api/web/GetFolderByServerRelativeUrl('<folder>')/Folders). The trigger shows the committed selection as a tag with the folder's full server-relative path; opening it reveals the folder tree with OK and Cancel, so selecting only updates a draft until you confirm. Mirrors the PnP FolderPicker property surface."
        code={folderPickerCode}
        properties={folderPickerProps}
      >
        <Stack direction="vertical" gap="m">
          <FolderPicker
            label="Choose a folder"
            pageSize={25}
            selectedOptions={selectedFolders}
            onSelectionChange={handleFolderSelectionChange}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedFolders.length > 0
              ? `Selected: ${selectedFolders[0].serverRelativeUrl}`
              : 'Open the picker to load the first page of folders.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="FolderPicker — multiple selection"
        description="selectionMode=&quot;multiple&quot; lets the tree accumulate folders. Each node loads its own children on first expand and pages them with infinite scroll, so expanding one branch never reloads or re-renders the rest of the tree. Children are indented to align with their parent's label."
        code={folderPickerTreeCode}
        properties={folderPickerProps}
      >
        <Stack direction="vertical" gap="m">
          <FolderPicker
            label="Choose folders"
            selectionMode="multiple"
            pageSize={25}
            selectedOptions={selectedMultiFolders}
            onSelectionChange={handleMultiFolderSelectionChange}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedMultiFolders.length > 0
              ? `Selected ${selectedMultiFolders.length}: ${selectedMultiFolders
                  .map((folder) => folder.serverRelativeUrl)
                  .join(', ')}`
              : 'Expand a folder to load its sub-folders, then pick one or more.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TaxonomyPicker"
        description="Selects a term from the term set passed through termSetId (GET /_api/v2.1/termStore/sets/{termSetId}/getLegacyChildren, paged with $skiptoken). The trigger shows the committed term as a tag with its full path inside the set; opening it reveals the term tree with OK and Cancel, so selecting only updates a draft until you confirm. Mirrors the PnP TaxonomyPicker property surface."
        code={taxonomyPickerCode}
        properties={taxonomyPickerProps}
      >
        <Stack direction="vertical" gap="m">
          {taxonomyTermSetId ? (
            <TaxonomyPicker
              label="Choose a term"
              termSetId={taxonomyTermSetId}
              pageSize={25}
              selectedOptions={selectedTerms}
              onSelectionChange={handleTermSelectionChange}
            />
          ) : (
            <MessageBar intent="warning">
              <MessageBarBody>
                <MessageBarTitle>No term set configured</MessageBarTitle>
                Set the term set id in the web part property pane to load terms.
              </MessageBarBody>
            </MessageBar>
          )}
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedTerms.length > 0
              ? `Selected: ${selectedTerms[0].path}`
              : 'Open the picker to load the first page of terms.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TaxonomyPicker — multiple selection"
        description="selectionMode=&quot;multiple&quot; lets the tree accumulate terms. Each term loads its own children on first expand and pages them with infinite scroll, so expanding one branch never reloads or re-renders the rest of the tree."
        code={taxonomyPickerTreeCode}
        properties={taxonomyPickerProps}
      >
        <Stack direction="vertical" gap="m">
          {taxonomyTermSetId ? (
            <TaxonomyPicker
              label="Choose terms"
              termSetId={taxonomyTermSetId}
              selectionMode="multiple"
              pageSize={25}
              selectedOptions={selectedMultiTerms}
              onSelectionChange={handleMultiTermSelectionChange}
            />
          ) : (
            <MessageBar intent="warning">
              <MessageBarBody>
                <MessageBarTitle>No term set configured</MessageBarTitle>
                Set the term set id in the web part property pane to load terms.
              </MessageBarBody>
            </MessageBar>
          )}
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {selectedMultiTerms.length > 0
              ? `Selected ${selectedMultiTerms.length}: ${selectedMultiTerms
                  .map((term) => term.path)
                  .join(', ')}`
              : 'Expand a term to load its children, then pick one or more.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="TermSetNavigation"
        description="Fluent UI 2 navigation for a SharePoint term set. The root loads immediately, child terms are paged when expanded, and each term can expose context actions."
        code={termSetNavigationCode}
        properties={termSetNavigationProps}
      >
        {taxonomyTermSetId ? (
          <TermSetNavigation
            label="Corporate taxonomy"
            termSetId={taxonomyTermSetId}
            pageSize={25}
            showContextMenu
            contextMenuItems={TERM_NAVIGATION_ACTIONS}
            onSelected={(term) => setStatusMessage(`Term selected: ${term.path}`)}
            onSelectedTermAction={(term, action) =>
              setStatusMessage(`${action}: ${term.path}`)
            }
            maxHeight={420}
          />
        ) : (
          <MessageBar intent="warning">
            <MessageBarBody>
              <MessageBarTitle>No term set configured</MessageBarTitle>
              Set the term set id in the web part property pane to load the navigation.
            </MessageBarBody>
          </MessageBar>
        )}
      </ShowcaseSection>

      <ShowcaseSection
        title="SecurityTrimmedControl"
        description="Reveals protected UI from the signed-in user's effective SharePoint permissions, with Fluent loading, denied, and error states."
        code={securityTrimmedControlCode}
        properties={securityTrimmedControlProps}
      >
        <SecurityTrimmedControl
          level={PermissionLevel.currentWeb}
          permissions={[SPPermission.viewPages]}
          showLoadingAnimation
          noPermissionsControl={
            <MessageBar intent="warning" layout="multiline">
              <MessageBarBody>
                <MessageBarTitle>Read-only access</MessageBarTitle>
                <TypographyControl fontSize="s" wrap>
                  The current user cannot view this protected action.
                </TypographyControl>
              </MessageBarBody>
            </MessageBar>
          }
        >
          <MessageBar intent="success" layout="multiline">
            <MessageBarBody>
              <MessageBarTitle>Permission granted</MessageBarTitle>
              <TypographyControl fontSize="s" wrap>
                The current user has SPPermission.viewPages on this web.
              </TypographyControl>
            </MessageBarBody>
          </MessageBar>
        </SecurityTrimmedControl>
      </ShowcaseSection>

      <ShowcaseSection
        title="TreeControl — multiple selection"
        description="The standalone tree behind FolderPicker, driven here by useFolderPickerTree against the live web. Each node loads its own children on first expand and pages them with infinite scroll, so expanding one branch never reloads or re-renders the others. selectionMode switches between single and multiple selection."
        code={treeControlCode}
        properties={treeControlProps}
      >
        <Stack direction="vertical" gap="m">
          {treeControlData.isLoading && treeControlData.nodes.length === 0 ? (
            <Spinner size="small" label="Loading folders..." />
          ) : treeControlData.error ? (
            <MessageBar intent="error">
              <MessageBarBody>
                <MessageBarTitle>Unable to load folders</MessageBarTitle>
                {treeControlData.error}
              </MessageBarBody>
              <Button appearance="transparent" size="small" onClick={treeControlData.retry}>
                Retry
              </Button>
            </MessageBar>
          ) : (
            <TreeControl
              nodes={treeControlData.nodes}
              loadChildren={treeControlData.loadChildren}
              selectionMode="multiple"
              label="Choose folders"
              pageSize={25}
              selectedValues={treeControlValues}
              onSelectionChange={handleTreeControlChange}
            />
          )}
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {treeControlValues.length > 0
              ? `${treeControlValues.length} selected: ${treeControlValues.join(', ')}`
              : 'Expand a node to load its children, then select one or more folders.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="LocationPicker"
        description="Search for an address, city, region or country; select a result to frame the location on the full-width map; then confirm with OK."
        code={locationPickerCode}
        properties={locationPickerProps}
      >
        <Stack direction="vertical" gap="m" width="100%">
          <LocationPicker
            label="Office location"
            required
            geocoder={locationGeocoder}
            value={locationValue}
            onChange={handleLocationChange}
            onError={(error) => setStatusMessage(`Location error: ${error.message}`)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {locationValue
              ? locationValue.address?.formatted ??
                `${locationValue.coordinates[1]}, ${locationValue.coordinates[0]}`
              : 'Type an address, city, region or country, then select a result.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Accordion"
        description="Accessible Fluent UI 2 accordion with card and subtle appearances, three densities and PnP AccessibleAccordion parity. Headings, buttons and regions are wired with ARIA attributes and every style comes from Fluent design tokens."
        code={accordionCode}
        properties={accordionProps}
        additionalProperties={[
          { title: 'AccordionItem', properties: accordionItemProps },
          { title: 'AccordionItemHeading', properties: accordionHeadingProps },
          { title: 'AccordionItemButton', properties: accordionButtonProps },
          { title: 'AccordionItemPanel', properties: accordionPanelProps },
          { title: 'AccordionItemState', properties: accordionStateProps },
        ]}
      >
        <Stack direction="vertical" gap="l">
          <Accordion
            allowMultipleExpanded
            preExpanded={['intro']}
            appearance="card"
            size="medium"
            onChange={handleAccordionChange}
          >
            <AccordionItem uuid="intro">
              <AccordionItemHeading>
                <AccordionItemButton>What is this control?</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <TypographyControl fontSize="sm">
                  A Fluent UI 2 accordion that composes the same six sub-components as the PnP
                  AccessibleAccordion, styled entirely with Fluent design tokens.
                </TypographyControl>
              </AccordionItemPanel>
            </AccordionItem>

            <AccordionItem uuid="a11y">
              <AccordionItemHeading aria-level={2}>
                <AccordionItemButton>Is it accessible?</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <TypographyControl fontSize="sm">
                  Each header is a real button inside a heading element. The button owns
                  aria-expanded and aria-controls, and the panel is a labelled region.
                </TypographyControl>
              </AccordionItemPanel>
            </AccordionItem>

            <AccordionItem uuid="theming">
              <AccordionItemHeading>
                <AccordionItemButton>Does it follow the SPFx theme?</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <TypographyControl fontSize="sm">
                  Yes. Colours, radii, shadows and spacing resolve from the theme provided by
                  SPFxControlsProvider, including dark and high-contrast themes.
                </TypographyControl>
              </AccordionItemPanel>
            </AccordionItem>

            <AccordionItem uuid="disabled" disabled>
              <AccordionItemHeading>
                <AccordionItemButton>This item is disabled</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <TypographyControl fontSize="sm">Unreachable content.</TypographyControl>
              </AccordionItemPanel>
            </AccordionItem>
          </Accordion>

          <Accordion appearance="subtle" size="small" allowZeroExpanded>
            <AccordionItem uuid="subtle-1">
              <AccordionItemHeading>
                <AccordionItemButton>Subtle appearance</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <TypographyControl fontSize="xs">
                  Borderless list treatment for dense side panels.
                </TypographyControl>
              </AccordionItemPanel>
            </AccordionItem>
            <AccordionItem uuid="subtle-2">
              <AccordionItemHeading>
                <AccordionItemButton>Small density</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <TypographyControl fontSize="xs">
                  Compact padding and typography.
                </TypographyControl>
              </AccordionItemPanel>
            </AccordionItem>
          </Accordion>

          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {expandedAccordionItems.length > 0
              ? `Expanded items: ${expandedAccordionItems.join(', ')}`
              : 'All items collapsed.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="SPFilePicker"
        description="SharePoint / OneDrive file picker hosted in a dialog. Uses the SPFx AadTokenProvider to acquire a delegated token for the current web."
        code={spFilePickerCode}
        properties={spFilePickerProps}
      >
        <Stack direction="vertical" gap="m">
          <SPFilePicker
            selectionMode="multiple"
            itemsMode="files"
            buttonText="Select from SharePoint"
            onPicked={handlePicked}
            onError={(pickerError) => setStatusMessage(`File picker error: ${pickerError.message}`)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {pickedFiles.length > 0
              ? `Picked: ${pickedFiles.map((item) => item.name ?? item.id).join(', ')}`
              : 'No files picked yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="StackedUsers"
        description="Overlapping avatar stack fed by Microsoft Graph directory users (/users)."
        code={stackedUsersCode}
        properties={stackedUsersProps}
      >
        {isLoading ? (
          <Spinner size="small" label="Loading directory users" />
        ) : colleagues.length > 0 ? (
          <StackedUsers users={colleagues} maxVisible={5} layout="stack" showHoverCard />
        ) : (
          <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
            No directory users were returned. User.ReadBasic.All is required.
          </TypographyControl>
        )}
      </ShowcaseSection>

      <ShowcaseSection
        title="UserProfile"
        description="Editable profile form pre-populated from /me. The component is fully controlled by the host."
        code={userProfileCode}
        properties={userProfileProps}
      >
        <UserProfile
          mode={UserProfileMode.Edit}
          userData={profileData}
          isLoadingData={isLoading}
          fields={['displayName', 'jobTitle', 'department', 'officeLocation', 'mail', 'mobilePhone']}
          canUpdate
          onUpdate={handleProfileUpdate}
          onReset={() => setProfileData(toProfileData(currentUser))}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="MyTeam"
        description="Organisation view built from /me, /me/manager and /me/directReports."
        code={myTeamCode}
        properties={myTeamProps}
      >
        <MyTeam
          currentUser={currentUser ? toTeamMember(currentUser) : undefined}
          manager={manager ? toTeamMember(manager) : undefined}
          directReports={teamMembers}
          isLoading={isLoading}
          onEmail={(member) => setStatusMessage(`Email action for ${member.displayName ?? member.id}`)}
          onTeamsChat={(member) => setStatusMessage(`Teams chat action for ${member.displayName ?? member.id}`)}
          noDirectReportsMessage="No direct reports were returned for the signed-in user."
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Mensions"
        description="Mention autocomplete backed by Microsoft Graph user search. Type @ to open the suggestion list."
        code={mensionsCode}
        properties={mensionsProps}
      >
        <Stack direction="vertical" gap="s">
          <Input
            ref={mentionInputRef}
            value={mentionValue}
            onChange={(_, data) => setMentionValue(data.value)}
            placeholder="Type @ to mention a colleague"
            aria-label="Mention demo input"
          />
          <Textarea
            value={mentionValue}
            onChange={(_, data) => setMentionValue(data.value)}
            placeholder="Mentions also work in a textarea"
            aria-label="Mention demo textarea"
            rows={3}
          />
          <Mensions
            inputValue={mentionValue}
            parentRef={mentionInputRef}
            mentionChars={['@']}
            onUserSelect={handleMentionSelect}
            theme={theme?.theme}
            suggestionsHeader="People"
            maxSuggestions={8}
          />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="ListItemActivityMessage"
        description="SharePoint list item activity feed (Graph /activities). Configure the site, list and item ids in the web part property pane."
        code={activityMessageCode}
        properties={activityMessageProps}
      >
        {activityConfigured ? (
          <ListItemActivityMessage
            siteId={activitySiteId}
            listId={activityListId}
            itemId={activityItemId}
            currentUserEmail={currentUser?.mail ?? ''}
          />
        ) : (
          <MessageBar intent="info">
            <MessageBarBody>
              <MessageBarTitle>Not configured</MessageBarTitle>
              Set the site id, list id and item id in the web part property pane to render the activity feed.
            </MessageBarBody>
          </MessageBar>
        )}
      </ShowcaseSection>

      <ShowcaseSection
        title="ListItemAttachments"
        description="Upload, list and delete the attachments of a SharePoint list item through the SPFx REST API. Configure the list id and item id in the web part property pane."
        code={listItemAttachmentsCode}
        properties={listItemAttachmentsProps}
      >
        {attachmentsConfigured ? (
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="s" wrap>
              {(
                [
                  [AttachmentsDisplayMode.Tiles, 'Tiles'],
                  [AttachmentsDisplayMode.DetailsList, 'List'],
                  [AttachmentsDisplayMode.DetailsListCompact, 'Compact list'],
                ] as const
              ).map(([mode, label]) => (
                <Button
                  key={mode}
                  size="small"
                  appearance={attachmentsDisplayMode === mode ? 'primary' : 'secondary'}
                  onClick={() => setAttachmentsDisplayMode(mode)}
                >
                  {label}
                </Button>
              ))}
            </Stack>
            <ListItemAttachments
              context={spfxContext}
              listId={attachmentsListIdValue}
              itemId={attachmentsItemIdValue}
              displayMode={attachmentsDisplayMode}
              maxFileSize={10 * 1024 * 1024}
              onAttachmentChange={() => setStatusMessage('Attachments updated.')}
              onError={(error) => setStatusMessage(`Attachment error: ${error.message}`)}
            />
          </Stack>
        ) : (
          <MessageBar intent="info">
            <MessageBarBody>
              <MessageBarTitle>Not configured</MessageBarTitle>
              Set the list id and item id in the web part property pane to render the attachments control.
            </MessageBarBody>
          </MessageBar>
        )}
      </ShowcaseSection>

      <ShowcaseSection
        title="ListItemComments"
        description="A modern comment thread for a SharePoint list item: composer with character counter, mention chips, likes, confirmed deletes and infinite scroll over the REST Comments API. Configure the list id and item id in the web part property pane."
        code={listItemCommentsCode}
        properties={listItemCommentsProps}
      >
        {commentsConfigured ? (
          <ListItemComments
            context={spfxContext}
            listId={commentsListIdValue}
            itemId={commentsItemIdValue}
            label="Comments"
            numberCommentsPerPage={10}
            currentUserEmail={currentUser?.mail ?? undefined}
            onCommentAdded={() => setStatusMessage('Comment posted.')}
            onCommentDeleted={() => setStatusMessage('Comment deleted.')}
            onError={(error) => setStatusMessage(`Comment error: ${error.message}`)}
          />
        ) : (
          <MessageBar intent="info">
            <MessageBarBody>
              <MessageBarTitle>Not configured</MessageBarTitle>
              Set the list id and item id in the web part property pane to render the comments control.
            </MessageBarBody>
          </MessageBar>
        )}
      </ShowcaseSection>

      <Divider />
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} className={styles.footer}>
        Microsoft Graph Search results are security-trimmed for the signed-in user and are not an exhaustive
        inventory of every accessible site.
      </TypographyControl>
    </div>
  );
};
