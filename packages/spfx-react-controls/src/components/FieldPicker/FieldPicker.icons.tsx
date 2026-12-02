import * as React from "react";
import type { FluentIcon } from "@fluentui/react-icons";
import {
  CalculatorRegular,
  CalendarRegular,
  ChatRegular,
  CheckboxCheckedRegular,
  DocumentRegular,
  FlagRegular,
  GridRegular,
  HeartRegular,
  ImageRegular,
  KeyRegular,
  LinkRegular,
  LocationRegular,
  MoneyRegular,
  NumberSymbolRegular,
  PersonRegular,
  StarRegular,
  TableRegular,
  TagRegular,
  TargetRegular,
  TextAlignLeftRegular,
  TextBulletListRegular,
  TextBulletListSquareRegular,
  TextFieldRegular,
} from "@fluentui/react-icons";

/**
 * Maps a SharePoint `TypeAsString` value to a Fluent UI glyph.
 *
 * The lookup is case-insensitive and falls back to a generic text glyph so an
 * unknown or custom field type never breaks rendering.
 */
export function getFieldIcon(typeAsString: string, className: string): React.ReactElement {
  const Icon = FIELD_ICONS[typeAsString.toLowerCase()] ?? TextFieldRegular;
  return <Icon className={className} aria-hidden />;
}

const FIELD_ICONS: Readonly<Record<string, FluentIcon>> = {
  text: TextFieldRegular,
  note: TextAlignLeftRegular,
  number: NumberSymbolRegular,
  currency: MoneyRegular,
  datetime: CalendarRegular,
  boolean: CheckboxCheckedRegular,
  user: PersonRegular,
  usermulti: PersonRegular,
  url: LinkRegular,
  lookup: TableRegular,
  lookupmulti: TableRegular,
  choice: TextBulletListRegular,
  multichoice: TextBulletListSquareRegular,
  gridchoice: GridRegular,
  taxonomyfieldtype: TagRegular,
  taxonomyfieldtypemulti: TagRegular,
  image: ImageRegular,
  counter: NumberSymbolRegular,
  calculated: CalculatorRegular,
  computed: CalculatorRegular,
  guid: KeyRegular,
  attachments: DocumentRegular,
  geolocation: LocationRegular,
  location: LocationRegular,
  threading: ChatRegular,
  workflowstatus: FlagRegular,
  alldayevent: CalendarRegular,
  recurrence: CalendarRegular,
  crossprojectlink: CalendarRegular,
  modstat: FlagRegular,
  contenttypeid: TagRegular,
  pageseparator: DocumentRegular,
  rating: StarRegular,
  likes: HeartRegular,
  outcomechoice: TargetRegular,
};
