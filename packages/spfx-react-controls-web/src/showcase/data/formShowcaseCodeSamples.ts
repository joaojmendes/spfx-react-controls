/*     Form Showcase — Code Samples     */

export const dropdownFieldCode = `import { DropDownField, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedFramework, setSelectedFramework] = useState('');

<Stack direction="vertical" style={{ maxWidth: 320 }}>
  <DropDownField
    label="Framework"
    placeholder="Select a framework"
    required
    defaultValue="react"
    options={[
      { value: 'react', text: 'React' },
      { value: 'vue', text: 'Vue' },
      { value: 'angular', text: 'Angular' },
      { value: 'svelte', text: 'Svelte' },
    ]}
    renderItem={(option) => (
      <Stack direction="horizontal" gap="s" alignItems="center">
        {frameworkIcons[option.value]}
        <TypographyControl>{option.text}</TypographyControl>
      </Stack>
    )}
    onChange={(value) => setSelectedFramework(value)}
    validate={(value) => (!value ? 'Please select a framework' : '')}
    hint="Choose your preferred framework"
  />
  {selectedFramework && (
    <TypographyControl
      fontSize="xs"
      color={tokens.colorNeutralForeground3}
      style={{ marginTop: 8 }}
    >
      Selected: {selectedFramework}
    </TypographyControl>
  )}
</Stack>`;

export const dropdownFieldControlledCode = `import { DropDownField, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { Button, tokens } from '@fluentui/react-components';

const frameworks = [
  { value: 'react',   text: 'React' },
  { value: 'vue',     text: 'Vue' },
  { value: 'angular', text: 'Angular' },
  { value: 'svelte',  text: 'Svelte' },
];

// Parent fully controls the selected value
const [controlled, setControlled] = useState('vue');

<Stack direction="vertical" gap="m" style={{ maxWidth: 320 }}>
  <DropDownField
    label="Framework (controlled)"
    placeholder="Select a framework"
    options={frameworks}
    value={controlled}
    onChange={(value) => setControlled(value)}
    hint="The parent component owns the selected value."
  />

  {/* Buttons drive the selection externally */}
  <Stack direction="horizontal" gap="s">
    {frameworks.map((f) => (
      <Button
        key={f.value}
        size="small"
        appearance={controlled === f.value ? 'primary' : 'outline'}
        onClick={() => setControlled(f.value)}
      >
        {f.text}
      </Button>
    ))}
  </Stack>

  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
    Controlled value: <strong>{controlled}</strong>
  </TypographyControl>
</Stack>`;

export const selectDayCode = `import { SelectDay, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedDay, setSelectedDay] = useState(undefined);

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectDay
    onSelected={(date) => setSelectedDay(date)}
    value={selectedDay}
  />
  {selectedDay && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {selectedDay.toLocaleDateString()}
    </TypographyControl>
  )}
</Stack>`;

export const selectMonthCode = `import { SelectMonth, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedMonth, setSelectedMonth] = useState(undefined);

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectMonth
    onSelected={(date) => setSelectedMonth(date)}
    value={selectedMonth}
  />
  {selectedMonth && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {selectedMonth.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
    </TypographyControl>
  )}
</Stack>`;

export const selectWeekCode = `import { SelectWeek, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedWeek, setSelectedWeek] = useState(undefined);

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectWeek
    onSelected={(week) => setSelectedWeek(week)}
    value={selectedWeek ? selectedWeek.startDate : undefined}
  />
  {selectedWeek && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {selectedWeek.startDate.toLocaleDateString()} — {selectedWeek.endDate.toLocaleDateString()}
    </TypographyControl>
  )}
</Stack>`;

export const calendarControlCode = `import { CalendarControl, Stack } from '@spteck/spfx-react-controls';
import type { IEvent } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const events: IEvent[] = [
  {
    id: '1',
    title: 'Team Standup',
    start: new Date().toISOString(),
    end: new Date().toISOString(),
    category: 'Meeting',
    color: 'blue',
  },
];

<Stack direction="vertical" style={{ height: 750, backgroundColor: tokens.colorNeutralBackground3, padding: 16, borderRadius: 8 }}>
  <CalendarControl
    defaultDate={events[0] ? new Date(events[0].start) : undefined}
    events={events}
    height={700}
    locale={navigator.language}
    timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone}
    theme={theme}
    onDaySlotClick={(date) => void('Day slot clicked:', date)}
    onViewChange={(view) => void('View changed:', view)}
  />
</Stack>`;

export const compactCalendarCode = `import { CompactCalendar } from '@spteck/spfx-react-controls';
import type { IEvent } from '@spteck/spfx-react-controls';

const today = new Date();
const y = today.getFullYear();
const m = today.getMonth();
const d = today.getDate();

const events: IEvent[] = [
  {
    id: '1',
    title: 'Team Standup',
    start: new Date(y, m, d, 9, 0).toISOString(),
    end: new Date(y, m, d, 9, 30).toISOString(),
    category: 'Meeting',
    hexColor: '#6B3FA0',  // custom hex color
  },
  {
    id: '2',
    title: 'Sprint Planning',
    start: new Date(y, m, d, 10, 0).toISOString(),
    end: new Date(y, m, d, 11, 30).toISOString(),
    category: 'Meeting',
    hexColor: '#00B4D8',  // custom hex color
  },
  {
    id: '3',
    title: 'Design Review',
    start: new Date(y, m, d + 1, 14, 0).toISOString(),
    end: new Date(y, m, d + 1, 15, 0).toISOString(),
    category: 'Review',
    color: 'green',       // named color
  },
  {
    id: '4',
    title: 'Company All-Hands',
    start: new Date(y, m, d + 2, 16, 0).toISOString(),
    end: new Date(y, m, d + 2, 17, 0).toISOString(),
    isFullDay: false,
    category: 'Event',
    color: 'red',
  },
  {
    id: '5',
    title: 'Hackathon',
    start: new Date(y, m, d + 3).toISOString(),
    end: new Date(y, m, d + 4).toISOString(),
    isFullDay: true,
    category: 'Event',
    color: 'orange',
  },
  {
    id: '6',
    title: '1:1 with Manager',
    start: new Date(y, m, d - 1, 11, 0).toISOString(),
    end: new Date(y, m, d - 1, 11, 30).toISOString(),
    category: 'Meeting',
    color: 'teal',
  },
];

<CompactCalendar
  date={new Date()}
  events={events}
  highlightToday
  withOutsideDays
  onDayClick={(date) => void('Day clicked:', date)}
  onEventClick={(event) => void('Event clicked:', event)}
/>`;

export const compactCalendarHexColorCode = `import { CompactCalendar } from '@spteck/spfx-react-controls';
import type { IEvent } from '@spteck/spfx-react-controls';

const events: IEvent[] = [
  {
    id: '1',
    title: 'Team Standup',
    start: new Date(2026, 3, 17, 9, 0).toISOString(),
    end: new Date(2026, 3, 17, 9, 30).toISOString(),
    category: 'Meeting',
    hexColor: '#6B3FA0',   // custom purple
  },
  {
    id: '2',
    title: 'Sprint Planning',
    start: new Date(2026, 3, 17, 10, 0).toISOString(),
    end: new Date(2026, 3, 17, 11, 30).toISOString(),
    category: 'Meeting',
    hexColor: '#00B4D8',   // custom cyan
  },
  {
    id: '3',
    title: 'Design Review',
    start: new Date(2026, 3, 17, 14, 0).toISOString(),
    end: new Date(2026, 3, 17, 15, 0).toISOString(),
    category: 'Review',
    hexColor: '#2DC653',   // custom green
  },
  {
    id: '4',
    title: 'Retrospective',
    start: new Date(2026, 3, 17, 16, 0).toISOString(),
    end: new Date(2026, 3, 17, 17, 0).toISOString(),
    category: 'Meeting',
    hexColor: '#FF6B35',   // custom orange
  },
];

// hexColor takes precedence over color (named).
// If neither is set, defaults to royal-blue.
<CompactCalendar
  date={new Date()}
  events={events}
  highlightToday
  withOutsideDays
  onDayClick={(date) => void('Day clicked:', date)}
  onEventClick={(event) => void('Event clicked:', event)}
/>`;

export const selectViewCode = `import { SelectView, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedView, setSelectedView] = useState('grid');

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectView
    onChange={(value) => setSelectedView(value)}
    options={[
      { key: 'grid', text: 'Grid View' },
      { key: 'list', text: 'List View' },
      { key: 'board', text: 'Board View' },
    ]}
    defaultKey="grid"
    label="View"
    minWidth={120}
  />
  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
    Current: {selectedView}
  </TypographyControl>
</Stack>`;

export const iconButtonCode = `import { IconButton, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';
import {
  HeartRegular, HeartFilled, EditRegular, EditFilled,
  ShareRegular, ShareFilled, SaveRegular, SaveFilled,
  StarRegular, StarFilled, DeleteRegular, DeleteFilled,
} from '@fluentui/react-icons';

<Stack direction="vertical" gap="m">
  <TypographyControl fontWeight="semibold" fontSize="xs">
    Default (brand colours with hover swap)
  </TypographyControl>
  <Stack direction="horizontal" gap="l" alignItems="center">
    <IconButton icon={<HeartRegular />} hoverIcon={<HeartFilled />} ariaLabel="Like" onClick={() => void('heart clicked')} />
    <IconButton icon={<EditRegular />} hoverIcon={<EditFilled />} ariaLabel="Edit" onClick={() => void('edit clicked')} />
    <IconButton icon={<ShareRegular />} hoverIcon={<ShareFilled />} ariaLabel="Share" onClick={() => void('share clicked')} />
    <IconButton icon={<SaveRegular />} hoverIcon={<SaveFilled />} ariaLabel="Save" onClick={() => void('save clicked')} />
  </Stack>

  <TypographyControl fontWeight="semibold" fontSize="xs">
    Custom size &amp; colours
  </TypographyControl>
  <Stack direction="horizontal" gap="l" alignItems="center">
    <IconButton
      icon={<StarRegular />}
      hoverIcon={<StarFilled />}
      color="#FFB900"
      hoverColor="#FF8C00"
      width={32}
      height={32}
      ariaLabel="Star"
      onClick={() => void('star clicked')}
    />
    <IconButton
      icon={<DeleteRegular />}
      hoverIcon={<DeleteFilled />}
      color={tokens.colorPaletteRedForeground1}
      hoverColor={tokens.colorPaletteRedForeground2}
      width={32}
      height={32}
      ariaLabel="Delete"
      onClick={() => void('delete clicked')}
    />
  </Stack>

  <TypographyControl fontWeight="semibold" fontSize="xs">
    Disabled
  </TypographyControl>
  <Stack direction="horizontal" gap="l" alignItems="center">
    <IconButton icon={<HeartRegular />} enabled={false} ariaLabel="Like" />
    <IconButton icon={<EditRegular />} enabled={false} ariaLabel="Edit" />
    <IconButton icon={<DeleteRegular />} enabled={false} ariaLabel="Delete" />
  </Stack>
</Stack>`;

export const itemPickerCode = `import { ItemPicker, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { IItemPickerOption, IItemPickerPagingInfo } from '@spteck/spfx-react-controls';
import { Avatar, tokens } from '@fluentui/react-components';

const [options, setOptions] = useState<IItemPickerOption[]>(initialOptions);
const [selected, setSelected] = useState<IItemPickerOption[]>([]);

const pagingInfo: IItemPickerPagingInfo = {
  hasMore: options.length < allOptions.length,
  isLoading: false,
  isLoadingMore: false,
};

<Stack direction="vertical" gap="m" style={{ maxWidth: 420 }}>
  <ItemPicker
    options={options}
    selectedOptions={selected}
    onSelectionChange={setSelected}
    onSearchChange={(query) => handleSearch(query)}
    onLoadMore={() => handleLoadMore()}
    pagingInfo={pagingInfo}
    placeholder="Search people…"
    maxSelectedOptions={5}
  />
  {selected.length > 0 && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      Selected: {selected.map((o) => o.text).join(', ')}
    </TypographyControl>
  )}
</Stack>`;

export const itemPickerTreeCode = `import { ItemPicker, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { IItemPickerOption } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

// Any option that declares \`children\` turns the dropdown into a tree.
const treeOptions: IItemPickerOption[] = [
  {
    value: 'engineering',
    text: 'Engineering',
    children: [
      {
        value: 'frontend',
        text: 'Frontend',
        children: [
          { value: 'react', text: 'React' },
          { value: 'vue', text: 'Vue' },
        ],
      },
      { value: 'backend', text: 'Backend' },
    ],
  },
  { value: 'design', text: 'Design' },
];

const [selected, setSelected] = useState<IItemPickerOption[]>([]);

<Stack direction="vertical" gap="m" style={{ maxWidth: 420 }}>
  <ItemPicker
    options={treeOptions}
    selectedOptions={selected}
    onSelectionChange={setSelected}
    defaultExpandedValues={['engineering']}
    placeholder="Pick a team…"
  />
  {selected.length > 0 && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      Selected: {selected[0].text}
    </TypographyControl>
  )}
</Stack>`;

export const selectTimeDefaultCode = `import { SelectTime, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedTime, setSelectedTime] = useState(undefined);

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectTime
    onSelected={(time) => setSelectedTime(time)}
  />
  {selectedTime && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {selectedTime.toLocaleTimeString()}
    </TypographyControl>
  )}
</Stack>`;

export const selectTime12hCode = `import { SelectTime, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedTime12h, setSelectedTime12h] = useState(undefined);

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectTime
    onSelected={(time) => setSelectedTime12h(time)}
    hourCycle="h12"
    placeholder="Pick a time (12h)"
  />
  {selectedTime12h && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {selectedTime12h.toLocaleTimeString('en-US', { hour12: true })}
    </TypographyControl>
  )}
</Stack>`;

export const selectTime24hCode = `import { SelectTime, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedTime24h, setSelectedTime24h] = useState(undefined);

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectTime
    onSelected={(time) => setSelectedTime24h(time)}
    hourCycle="h23"
    showSeconds
    placeholder="Pick a time (24h + seconds)"
  />
  {selectedTime24h && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {selectedTime24h.toLocaleTimeString('en-GB', { hour12: false })}
    </TypographyControl>
  )}
</Stack>`;

export const selectTimeBusinessHoursCode = `import { SelectTime, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedTimeBiz, setSelectedTimeBiz] = useState(undefined);

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectTime
    onSelected={(time) => setSelectedTimeBiz(time)}
    startHour={9}
    endHour={18}
    increment={15}
    placeholder="Business hours only"
  />
  {selectedTimeBiz && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {selectedTimeBiz.toLocaleTimeString()}
    </TypographyControl>
  )}
</Stack>`;

export const selectTimeCustomIncrementCode = `import { SelectTime, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedTimeFree, setSelectedTimeFree] = useState(undefined);

<Stack direction="horizontal" gap="l" alignItems="center">
  <SelectTime
    onSelected={(time) => setSelectedTimeFree(time)}
    increment={10}
    placeholder="Every 10 minutes"
  />
  {selectedTimeFree && (
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      {selectedTimeFree.toLocaleTimeString()}
    </TypographyControl>
  )}
</Stack>`;

export const formSpfxCode = `
import {
  SPFxControlsProvider,
  LocalizationProvider,
  DefaultLocalizationProvider,
  CalendarControl,
  ItemPicker,
  DropdownField,
  SelectDay,
} from '@spteck/spfx-react-controls';

export default class FormsWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;
    const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
      this.context.pageContext.cultureInfo
    );

    // Fetch calendar events from Microsoft Graph
    const events = await appContext.graphClient.get('/me/calendarView?...');

    // People picker search via Graph
    const searchPeople = async (query) => {
      const result = await appContext.graphClient.get(
        \\\`/me/people?$search="\${query}"&$top=10\\\`
      );
      return result.value.map(p => ({ key: p.id, text: p.displayName }));
    };

    const element = (
      <SPFxControlsProvider context={appContext}>
        <LocalizationProvider locale={locale}>
          <CalendarControl events={events} height={500} />
          <ItemPicker
            options={[]}
            onSearch={searchPeople}
            placeholder="Search people…"
          />
        </LocalizationProvider>
      </SPFxControlsProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;

/*     InputField Code Samples     */

export const inputFieldBasicCode = `import { InputField, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [inputName, setInputName] = useState('');

<Stack direction="vertical" style={{ maxWidth: 320 }}>
  <InputField
    label="Full Name"
    placeholder="Enter your name"
    required
    onChange={(value) => setInputName(String(value))}
    hint="Your first and last name"
  />
  {inputName && (
    <TypographyControl
      fontSize="xs"
      color={tokens.colorNeutralForeground3}
      style={{ marginTop: 8 }}
    >
      Value: {inputName}
    </TypographyControl>
  )}
</Stack>`;

export const inputFieldNumberCode = `import { InputField, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [inputAge, setInputAge] = useState(undefined);

<Stack direction="vertical" style={{ maxWidth: 320 }}>
  <InputField
    label="Age"
    placeholder="Enter your age"
    type="number"
    required
    min={0}
    max={150}
    onChange={(value) => setInputAge(value)}
    hint="Only numeric input is allowed"
  />
  {inputAge !== undefined && (
    <TypographyControl
      fontSize="xs"
      color={tokens.colorNeutralForeground3}
      style={{ marginTop: 8 }}
    >
      Value: {inputAge}
    </TypographyControl>
  )}
</Stack>`;

export const inputFieldCircularCode = `import { InputField, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [inputSearch, setInputSearch] = useState('');

<Stack direction="vertical" style={{ maxWidth: 320 }}>
  <InputField
    label="Search"
    placeholder="Type to search..."
    shape="circular"
    onChange={(value) => setInputSearch(String(value))}
  />
  {inputSearch && (
    <TypographyControl
      fontSize="xs"
      color={tokens.colorNeutralForeground3}
      style={{ marginTop: 8 }}
    >
      Search: {inputSearch}
    </TypographyControl>
  )}
</Stack>`;

export const inputFieldIconsCode = `import { InputField, Stack } from '@spteck/spfx-react-controls';
import { PersonRegular, CurrencyDollarEuroRegular, SearchRegular } from '@fluentui/react-icons';

<Stack direction="vertical" gap="m" style={{ maxWidth: 320 }}>
  <InputField
    label="Username"
    placeholder="Enter username"
    contentBefore={<PersonRegular />}
  />
  <InputField
    label="Price"
    placeholder="0.00"
    type="number"
    contentAfter={<CurrencyDollarEuroRegular />}
  />
  <InputField
    label="Search"
    placeholder="Search…"
    shape="circular"
    contentBefore={<SearchRegular />}
  />
</Stack>`;

/*     SearchControl Code Samples     */

export const searchControlBasicCode = `import { SearchControl, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [searchResult, setSearchResult] = useState('');

<Stack direction="vertical" gap="m" style={{ maxWidth: 400 }}>
  <SearchControl
    placeholder="Search items\u2026"
    onSearch={(query) => setSearchResult(query)}
    onClear={() => setSearchResult('')}
  />
  {searchResult && (
    <TypographyControl
      fontSize="xs"
      color={tokens.colorNeutralForeground3}
      style={{ marginTop: 8 }}
    >
      Searched: {searchResult}
    </TypographyControl>
  )}
</Stack>`;

export const searchControlNormalCode = `import { SearchControl, Stack } from '@spteck/spfx-react-controls';

<Stack direction="vertical" style={{ maxWidth: 400 }}>
  <SearchControl
    placeholder="Find records\u2026"
    shape="normal"
    onSearch={(query) => void('Search:', query)}
  />
</Stack>`;

export const searchControlCustomIconCode = `import { SearchControl, Stack } from '@spteck/spfx-react-controls';
import { FilterRegular } from '@fluentui/react-icons';

<Stack direction="vertical" style={{ maxWidth: 400 }}>
  <SearchControl
    placeholder="Filter results\u2026"
    contentBefore={<FilterRegular />}
    onSearch={(query) => void('Filter:', query)}
  />
</Stack>`;

export const inputFieldValidationCode = `import { InputField, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [inputEmail, setInputEmail] = useState('');

<Stack direction="vertical" style={{ maxWidth: 320 }}>
  <InputField
    label="Email"
    placeholder="user@example.com"
    required
    validate={(value) => {
      const str = String(value);
      if (str && !str.includes('@')) return 'Please enter a valid email';
      return '';
    }}
    onChange={(value) => setInputEmail(String(value))}
    hint="Must contain @"
  />
  {inputEmail && (
    <TypographyControl
      fontSize="xs"
      color={tokens.colorNeutralForeground3}
      style={{ marginTop: 8 }}
    >
      Email: {inputEmail}
    </TypographyControl>
  )}
</Stack>`;
