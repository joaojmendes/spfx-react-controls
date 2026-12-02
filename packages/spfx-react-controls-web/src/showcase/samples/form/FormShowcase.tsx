import React, { useCallback, useMemo, useState } from "react";
import { tokens, Button, Avatar, Badge } from "@fluentui/react-components";
import {
  HeartRegular,
  HeartFilled,
  DeleteRegular,
  DeleteFilled,
  EditRegular,
  EditFilled,
  ShareRegular,
  ShareFilled,
  StarRegular,
  StarFilled,
  SaveRegular,
  SaveFilled,
  PersonRegular,
  CurrencyDollarEuroRegular,
  SearchRegular,
  FilterRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import {
  dropdownFieldProps,
  calendarControlProps,
  compactCalendarProps,
  selectDayProps,
  selectMonthProps,
  selectWeekProps,
  selectTimeProps,
  selectViewProps,
  iconButtonProps,
  itemPickerProps,
  inputFieldProps,
  searchControlProps,
  otpFieldProps,
} from "../../data/componentProps";
import { Stack, TypographyControl } from "@spteck/spfx-react-controls";
import { useWebTheme } from "../../../providers/WebThemeContext";
import {
  DropdownField,
  CalendarControl,
  CompactCalendar,
  SelectDay,
  SelectMonth,
  SelectWeek,
  SelectTime,
  SelectView,
  ItemPicker,
  IconButton,
  InputField,
  SearchControl,
  OTPField,
} from "@spteck/spfx-react-controls";
import type {
  IEvent,
  IItemPickerOption,
  IItemPickerPagingInfo,
} from "@spteck/spfx-react-controls";
import {
  dropdownFieldCode,
  dropdownFieldControlledCode,
  selectDayCode,
  selectMonthCode,
  selectWeekCode,
  selectTimeDefaultCode,
  selectTime12hCode,
  selectTime24hCode,
  selectTimeBusinessHoursCode,
  selectTimeCustomIncrementCode,
  calendarControlCode,
  compactCalendarCode,
  compactCalendarHexColorCode,
  selectViewCode,
  iconButtonCode,
  itemPickerCode,
  itemPickerTreeCode,
  inputFieldBasicCode,
  inputFieldNumberCode,
  inputFieldCircularCode,
  inputFieldIconsCode,
  inputFieldValidationCode,
  searchControlBasicCode,
  searchControlNormalCode,
  searchControlCustomIconCode,
} from '../../data/formShowcaseCodeSamples';
import {
  otpFieldBasicCode,
  otpFieldSizesCode,
  otpFieldSeparatorCode,
  otpFieldMaskCode,
  otpFieldValidationCode,
  otpFieldStatesCode,
} from '../../data/otpFieldShowcaseCodeSamples';
import {
  generateSampleEvents,
  frameworkIcons,
  dropdownOptions,
  viewOptions,
  ALL_PEOPLE,
  PAGE_SIZE,
  TREE_OPTIONS,
} from "../../data/formShowcaseData";



export const FormShowcase: React.FC = () => {
  const { theme } = useWebTheme();
  const [selectedFramework, setSelectedFramework] = useState<string>("");
  const [controlledFramework, setControlledFramework] = useState<string>("vue");
  const [inputName, setInputName] = useState<string>("");
  const [inputAge, setInputAge] = useState<number | undefined>(undefined);
  const [inputSearch, setInputSearch] = useState<string>("");
  const [inputEmail, setInputEmail] = useState<string>("");
  const [searchResult, setSearchResult] = useState<string>("");
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);
  const [selectedMonth, setSelectedMonth] = useState<Date | undefined>(
    undefined,
  );
  const [selectedWeek, setSelectedWeek] = useState<
    { startDate: Date; endDate: Date } | undefined
  >(undefined);
  const [selectedView, setSelectedView] = useState<string>("grid");
  const [selectedTime, setSelectedTime] = useState<Date | undefined>(undefined);
  const [selectedTime12h, setSelectedTime12h] = useState<Date | undefined>(undefined);
  const [selectedTime24h, setSelectedTime24h] = useState<Date | undefined>(undefined);
  const [selectedTimeBiz, setSelectedTimeBiz] = useState<Date | undefined>(undefined);
  const [selectedTimeFree, setSelectedTimeFree] = useState<Date | undefined>(undefined);
  const calendarEvents = useMemo(() => generateSampleEvents(), []);
  const [compactCalendarDate, setCompactCalendarDate] = useState(new Date());

  const hexColorEvents: IEvent[] = useMemo(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = today.getMonth();
    const d = today.getDate();
    return [
      { id: 'h1', title: 'Team Standup', start: new Date(y, m, d, 9, 0).toISOString(), end: new Date(y, m, d, 9, 30).toISOString(), category: 'Meeting', hexColor: '#6B3FA0' },
      { id: 'h2', title: 'Sprint Planning', start: new Date(y, m, d, 10, 0).toISOString(), end: new Date(y, m, d, 11, 30).toISOString(), category: 'Meeting', hexColor: '#00B4D8' },
      { id: 'h3', title: 'Design Review', start: new Date(y, m, d, 14, 0).toISOString(), end: new Date(y, m, d, 15, 0).toISOString(), category: 'Review', hexColor: '#2DC653' },
      { id: 'h4', title: 'Retrospective', start: new Date(y, m, d, 16, 0).toISOString(), end: new Date(y, m, d, 17, 0).toISOString(), category: 'Meeting', hexColor: '#FF6B35' },
    ];
  }, []);

  /* ── ItemPicker state — host manages data + paging ── */
  const [pickerOptions, setPickerOptions] = useState<IItemPickerOption[]>(() =>
    ALL_PEOPLE.slice(0, PAGE_SIZE),
  );
  const [pickerSelected, setPickerSelected] = useState<IItemPickerOption[]>([]);
  const [pickerPage, setPickerPage] = useState(1);
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerLoadingMore, setPickerLoadingMore] = useState(false);

  const filteredAll = useMemo(
    () =>
      pickerSearch
        ? ALL_PEOPLE.filter((p) =>
            p.text.toLowerCase().includes(pickerSearch.toLowerCase()),
          )
        : ALL_PEOPLE,
    [pickerSearch],
  );

  const pickerPagingInfo: IItemPickerPagingInfo = useMemo(
    () => ({
      hasMore: pickerOptions.length < filteredAll.length,
      isLoading: pickerLoading,
      isLoadingMore: pickerLoadingMore,
    }),
    [
      pickerOptions.length,
      filteredAll.length,
      pickerLoading,
      pickerLoadingMore,
    ],
  );

  const handlePickerSearch = useCallback((value: string) => {
    setPickerSearch(value);
    setPickerLoading(true);
    // Simulate async search
    setTimeout(() => {
      const filtered = value
        ? ALL_PEOPLE.filter((p) =>
            p.text.toLowerCase().includes(value.toLowerCase()),
          )
        : ALL_PEOPLE;
      setPickerOptions(filtered.slice(0, PAGE_SIZE));
      setPickerPage(1);
      setPickerLoading(false);
    }, 400);
  }, []);

  const handlePickerLoadMore = useCallback(() => {
    setPickerLoadingMore(true);
    setTimeout(() => {
      const nextPage = pickerPage + 1;
      setPickerOptions(filteredAll.slice(0, nextPage * PAGE_SIZE));
      setPickerPage(nextPage);
      setPickerLoadingMore(false);
    }, 500);
  }, [pickerPage, filteredAll]);

  /* ── ItemPicker tree state — single selection ── */
  const [treeSelected, setTreeSelected] = useState<IItemPickerOption[]>([]);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Forms & Input"
        description="Input components for forms — InputField, SearchControl, DropDownField, CalendarControl, CompactCalendar, ItemPicker, IconButton, date pickers, and view selectors."
      />

      {/* DropDownField */}
      <ShowcaseSection
        title="DropDownField"
        description="Drop-down select with validation, custom rendering, and message support."
        properties={dropdownFieldProps}
        code={dropdownFieldCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 320 }}>
          <DropdownField
            label="Framework"
            placeholder="Select a framework"
            required
            options={dropdownOptions}
            
            onChange={(value: string) => setSelectedFramework(value)}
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
        </Stack>
      </ShowcaseSection>

      {/* DropDownField — Controlled */}
      <ShowcaseSection
        title="DropDownField — Controlled"
        description="Controlled mode: the parent owns the selected value via the value prop. Clicking the buttons below drives the dropdown externally."
        code={dropdownFieldControlledCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 320 }}>
          <DropdownField
            label="Framework (controlled)"
            placeholder="Select a framework"
            options={dropdownOptions}
            value={controlledFramework}
            onChange={(value: string) => setControlledFramework(value)}
            hint="The parent component owns the selected value."
          />
          <Stack direction="horizontal" gap="s" style={{ flexWrap: 'wrap' }}>
            {dropdownOptions.map((f) => (
              <Button
                key={f.value}
                size="small"
                appearance={controlledFramework === f.value ? 'primary' : 'outline'}
                onClick={() => setControlledFramework(f.value)}
              >
                {f.text}
              </Button>
            ))}
          </Stack>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Controlled value: <strong>{controlledFramework}</strong>
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* InputField — Basic */}
      <ShowcaseSection
        title="InputField"
        description="Input field with validation, shape variants, and type support for text and numbers."
        properties={inputFieldProps}
        code={inputFieldBasicCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 320 }}>
          <InputField
            label="Full Name"
            placeholder="Enter your name"
            required
            onChange={(value: any) => setInputName(String(value))}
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
        </Stack>
      </ShowcaseSection>

      {/* InputField — Number */}
      <ShowcaseSection
        title="InputField — Number"
        description="Number-only input that blocks character entry, with min/max validation."
        code={inputFieldNumberCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 320 }}>
          <InputField
            label="Age"
            placeholder="Enter your age"
            type="number"
            required
            min={0}
            max={150}
            onChange={(value: string | number) =>
              setInputAge(typeof value === 'number' ? value : Number(value))
            }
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
        </Stack>
      </ShowcaseSection>

      {/* InputField — Circular Shape */}
      <ShowcaseSection
        title="InputField — Circular"
        description="Pill-shaped (circular) input with rounded borders, matching the DropdownField circular style."
        code={inputFieldCircularCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 320 }}>
          <InputField
            label="Search"
            placeholder="Type to search..."
            shape="circular"
            onChange={(value: any) => setInputSearch(String(value))}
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
        </Stack>
      </ShowcaseSection>

      {/* InputField — Icons */}
      <ShowcaseSection
        title="InputField — Icons"
        description="Input with prefix and suffix icons using contentBefore and contentAfter."
        code={inputFieldIconsCode}
      >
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
        </Stack>
      </ShowcaseSection>

      {/* InputField — Custom Validation */}
      <ShowcaseSection
        title="InputField — Validation"
        description="Input with custom validation function for email format."
        code={inputFieldValidationCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 320 }}>
          <InputField
            label="Email"
            placeholder="user@example.com"
            required
            validate={(value: any) => {
              const str = String(value);
              if (str && !str.includes('@')) return 'Please enter a valid email';
              return '';
            }}
            onChange={(value: any) => setInputEmail(String(value))}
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
        </Stack>
      </ShowcaseSection>

      {/* SearchControl — Basic */}
      <ShowcaseSection
        title="SearchControl"
        description="A search box with circular pill shape, Enter-to-search, dismiss-to-clear, and customizable icon."
        properties={searchControlProps}
        code={searchControlBasicCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 400 }}>
          <SearchControl
            placeholder="Search items…"
            onSearch={(query: React.SetStateAction<string>) => setSearchResult(query)}
            onClear={() => setSearchResult("")}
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
        </Stack>
      </ShowcaseSection>

      {/* SearchControl — Normal shape */}
      <ShowcaseSection
        title="SearchControl — Normal"
        description="Search box with standard rectangular shape."
        code={searchControlNormalCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 400 }}>
          <SearchControl
            placeholder="Find records…"
            shape="normal"
            onSearch={() => undefined}
          />
        </Stack>
      </ShowcaseSection>

      {/* SearchControl — Custom icon */}
      <ShowcaseSection
        title="SearchControl — Custom Icon"
        description="Search box with a custom prefix icon."
        code={searchControlCustomIconCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 400 }}>
          <SearchControl
            placeholder="Filter results…"
            contentBefore={<FilterRegular />}
            onSearch={() => undefined}
          />
        </Stack>
      </ShowcaseSection>

      {/* SelectDay */}
      <ShowcaseSection
        title="SelectDay"
        description="Calendar day picker in a menu button dropdown."
        properties={selectDayProps}
        code={selectDayCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectDay
            onSelected={(date: React.SetStateAction<Date | undefined>) => setSelectedDay(date)}
            value={selectedDay}
          />
          {selectedDay && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              {selectedDay.toLocaleDateString()}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* SelectMonth */}
      <ShowcaseSection
        title="SelectMonth"
        description="Month picker in a menu button dropdown."
        properties={selectMonthProps}
        code={selectMonthCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectMonth
            onSelected={(date: React.SetStateAction<Date | undefined>) => setSelectedMonth(date)}
            value={selectedMonth}
          />
          {selectedMonth && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              {selectedMonth.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
              })}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* SelectWeek */}
      <ShowcaseSection
        title="SelectWeek"
        description="Week range picker in a menu button dropdown."
        properties={selectWeekProps}
        code={selectWeekCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectWeek
            onSelected={(week: any) => setSelectedWeek(week)}
            value={selectedWeek ? selectedWeek.startDate : undefined}
          />
          {selectedWeek && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              {selectedWeek.startDate.toLocaleDateString()} —{" "}
              {selectedWeek.endDate.toLocaleDateString()}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* SelectTime — Default */}
      <ShowcaseSection
        title="SelectTime — Default"
        description="Time picker in a menu button dropdown. Uses the FluentUI 9 TimePicker (compat) internally."
        properties={selectTimeProps}
        code={selectTimeDefaultCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectTime
            onSelected={(time: React.SetStateAction<Date | undefined>) => setSelectedTime(time)}
          />
          {selectedTime && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              {selectedTime.toLocaleTimeString()}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* SelectTime — 12-Hour Format */}
      <ShowcaseSection
        title="SelectTime — 12-Hour Format"
        description="Explicitly set hourCycle to h12 for AM/PM display."
        code={selectTime12hCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectTime
            onSelected={(time: React.SetStateAction<Date | undefined>) => setSelectedTime12h(time)}
            hourCycle="h12"
            placeholder="Pick a time (12h)"
          />
          {selectedTime12h && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              {selectedTime12h.toLocaleTimeString("en-US", { hour12: true })}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* SelectTime — 24-Hour + Seconds */}
      <ShowcaseSection
        title="SelectTime — 24-Hour + Seconds"
        description="Use hourCycle h23 with showSeconds for precise time selection."
        code={selectTime24hCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectTime
            onSelected={(time: React.SetStateAction<Date | undefined>) => setSelectedTime24h(time)}
            hourCycle="h23"
            showSeconds
            placeholder="Pick a time (24h + seconds)"
          />
          {selectedTime24h && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              {selectedTime24h.toLocaleTimeString("en-GB", { hour12: false })}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* SelectTime — Business Hours */}
      <ShowcaseSection
        title="SelectTime — Business Hours"
        description="Restrict the time range to 9:00–18:00 with 15-minute increments."
        code={selectTimeBusinessHoursCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectTime
            onSelected={(time: React.SetStateAction<Date | undefined>) => setSelectedTimeBiz(time)}
            startHour={9}
            endHour={18}
            increment={15}
            placeholder="Business hours only"
          />
          {selectedTimeBiz && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              {selectedTimeBiz.toLocaleTimeString()}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* SelectTime — Custom Increment */}
      <ShowcaseSection
        title="SelectTime — Custom Increment"
        description="Use a 10-minute increment between time options."
        code={selectTimeCustomIncrementCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectTime
            onSelected={(time: React.SetStateAction<Date | undefined>) => setSelectedTimeFree(time)}
            increment={10}
            placeholder="Every 10 minutes"
          />
          {selectedTimeFree && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              {selectedTimeFree.toLocaleTimeString()}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* CalendarControl */}
      <ShowcaseSection
        title="CalendarControl"
        description="Full calendar control with month, week, and day views. Supports events, navigation callbacks, and custom rendering."
        properties={calendarControlProps}
        code={calendarControlCode}
      >
        <Stack direction="vertical" style={{ height: 750 , backgroundColor:   tokens.colorNeutralBackground3 , padding: 16, borderRadius: 8 }}>
          <CalendarControl
            defaultDate={calendarEvents[0] ? new Date(calendarEvents[0].start) : undefined}
            events={calendarEvents}
            height={700}
            locale={navigator.language}
            timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone}
            theme={theme}
            onDaySlotClick={() => undefined}
            onViewChange={() => undefined}
          />
        </Stack>
      </ShowcaseSection>

      {/* CompactCalendar */}
      <ShowcaseSection
        title="CompactCalendar"
        description="Compact month calendar with day selection, event indicator dots, and an events list for the selected day. Ideal for mobile or sidebar layouts."
        properties={compactCalendarProps}
        code={compactCalendarCode}
      >
        <Stack direction="vertical" >
          <CompactCalendar
            date={new Date()}
            events={calendarEvents}
            highlightToday
            withOutsideDays
            onDayClick={() => undefined}
            onEventClick={() => undefined}
          />
        </Stack>
      </ShowcaseSection>

      {/* CompactCalendar — hexColor */}
      <ShowcaseSection
        title="CompactCalendar — Custom Hex Colors"
        description="Events can use the hexColor property to set any hex color for the indicator dot and event bar. hexColor takes precedence over the named color prop."
        code={compactCalendarHexColorCode}
      >
        <Stack direction="vertical" >
          <CompactCalendar
            date={new Date()}
            events={hexColorEvents}
            highlightToday
            withOutsideDays
            onDayClick={() => undefined}
            onEventClick={() => undefined}
          />
        </Stack>
      </ShowcaseSection>

      {/* CompactCalendar — Toolbar */}
      <ShowcaseSection
        title="CompactCalendar — Toolbar"
        description="Enable showToolbar to add a navigation toolbar with Today button, month/year picker, and previous/next arrows — same controls as CalendarControl."
        code={`<CompactCalendar
  date={date}
  onDateChange={setDate}
  showToolbar
  events={events}
  highlightToday
  withOutsideDays
/>`}
      >
        <Stack direction="vertical" >
          <CompactCalendar
            date={compactCalendarDate}
            onDateChange={setCompactCalendarDate}
            showToolbar
            events={calendarEvents}
            highlightToday
            withOutsideDays
            onDayClick={() => undefined}
            onEventClick={() => undefined}
          />
        </Stack>
      </ShowcaseSection>

      {/* SelectView */}
      <ShowcaseSection
        title="SelectView"
        description="View selector using radio-style ButtonMenu options."
        properties={selectViewProps}
        code={selectViewCode}
      >
        <Stack direction="horizontal" gap="l" alignItems="center">
          <SelectView
            onChange={(value: React.SetStateAction<string>) => setSelectedView(value)}
            options={viewOptions}
            defaultKey="grid"
            label="View"
            minWidth={120}
          />
          <TypographyControl
            fontSize="xs"
            color={tokens.colorNeutralForeground3}
          >
            Current: {selectedView}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* IconButton */}
      <ShowcaseSection
        title="IconButton"
        description="Lightweight icon-only button with hover icon swap, custom colours, and image support."
        properties={iconButtonProps}
        code={iconButtonCode}
      >
        <Stack direction="vertical" gap="m">
          <TypographyControl fontWeight="semibold" fontSize="xs">
            Default (brand colours with hover swap)
          </TypographyControl>
          <Stack direction="horizontal" gap="l" alignItems="center">
            <IconButton
              icon={<HeartRegular />}
              hoverIcon={<HeartFilled />}
              onClick={() => undefined}
              ariaLabel="Like"
            />
            <IconButton
              icon={<EditRegular />}
              hoverIcon={<EditFilled />}
              onClick={() => undefined}
              ariaLabel="Edit"
            />
            <IconButton
              icon={<ShareRegular />}
              hoverIcon={<ShareFilled />}
              onClick={() => undefined}
              ariaLabel="Share"
            />
            <IconButton
              icon={<SaveRegular />}
              hoverIcon={<SaveFilled />}
              onClick={() => undefined}
              ariaLabel="Save"
            />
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
              onClick={() => undefined}
              ariaLabel="Star"
            />
            <IconButton
              icon={<DeleteRegular />}
              hoverIcon={<DeleteFilled />}
              color={tokens.colorPaletteRedForeground1}
              hoverColor={tokens.colorPaletteRedForeground2}
              width={32}
              height={32}
              onClick={() => undefined}
              ariaLabel="Delete"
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
        </Stack>
      </ShowcaseSection>

      {/* ItemPicker — generic picker with host-managed paging */}
      <ShowcaseSection
        title="ItemPicker"
        description="Generic tag-picker that accepts any list of options. The host controls searching, paging, and infinite-scroll via callbacks."
        properties={itemPickerProps}
        code={itemPickerCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 420 }}>
          <ItemPicker
            options={pickerOptions}
            selectedOptions={pickerSelected}
            onSelectionChange={setPickerSelected}
            onSearchChange={handlePickerSearch}
            onLoadMore={handlePickerLoadMore}
            pagingInfo={pickerPagingInfo}
            placeholder="Search people…"
            maxSelectedOptions={5}
          />
          {pickerSelected.length > 0 && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              Selected: {pickerSelected.map((o) => o.text).join(", ")}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* ItemPicker — tree mode with N-level expand/collapse */}
      <ShowcaseSection
        title="ItemPicker — Tree"
        description="Declare `children` on any option to render the dropdown as an N-level tree. Tree mode is single-select: picking a node replaces the current selection, and chevrons expand/collapse without selecting."
        properties={itemPickerProps}
        code={itemPickerTreeCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 420 }}>
          <ItemPicker
            options={TREE_OPTIONS}
            selectedOptions={treeSelected}
            onSelectionChange={setTreeSelected}
            defaultExpandedValues={['engineering']}
            placeholder="Pick a team…"
          />
          {treeSelected.length > 0 && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              Selected: {treeSelected[0].text}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* ─── OTP Field ─── */}
      <ShowcaseSection
        title="OTPField — Basic"
        description="One-time-password input with automatic focus management and completion callback."
        properties={otpFieldProps}
        code={otpFieldBasicCode}
      >
        <OTPField
          length={6}
          onComplete={() => undefined}
          label="Verification Code"
        />
      </ShowcaseSection>

      <ShowcaseSection title="OTPField — Sizes" code={otpFieldSizesCode}>
        <Stack direction="vertical" gap="m">
          <OTPField length={4} size="small" label="Small" />
          <OTPField length={4} size="medium" label="Medium" />
          <OTPField length={4} size="large" label="Large" />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection title="OTPField — Separator" code={otpFieldSeparatorCode}>
        <OTPField length={6} separatorAfter={[2]} separator="–" label="Phone Code" />
      </ShowcaseSection>

      <ShowcaseSection title="OTPField — Masked" code={otpFieldMaskCode}>
        <OTPField length={6} mask label="Secure PIN" />
      </ShowcaseSection>

      <ShowcaseSection title="OTPField — Validation Types" code={otpFieldValidationCode}>
        <Stack direction="vertical" gap="m">
          <OTPField length={6} validationType="numeric" label="Numeric Only" />
          <OTPField length={4} validationType="alpha" label="Letters Only" />
          <OTPField length={6} validationType="alphanumeric" label="Alphanumeric" />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection title="OTPField — States" code={otpFieldStatesCode}>
        <Stack direction="vertical" gap="m">
          <OTPField length={6} message="Code expired. Request a new one." messageType="error" label="Error State" />
          <OTPField length={6} message="Code verified!" messageType="success" label="Success State" />
          <OTPField length={6} disabled label="Disabled" />
          <OTPField length={6} readOnly defaultValue="123456" label="Read-only" />
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
