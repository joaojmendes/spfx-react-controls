import type * as React from 'react';

/** A single employee work-anniversary entry. */
export interface IAniversaryItem {
  /** Stable key used by React and consumer callbacks. */
  id: string;
  /** Employee display name. */
  displayName: string;
  /** Date whose month/day represents the anniversary. */
  anniversaryDate: Date | string;
  /** Optional employment start date; used to calculate years of service. */
  startDate?: Date | string;
  /** Explicit years of service. Takes precedence over startDate calculation. */
  yearsOfService?: number;
  /** Optional role or job title. */
  jobTitle?: string;
  /** Optional department or organisation unit. */
  department?: string;
  /** Optional image URL supplied to Fluent UI Avatar. */
  photoUrl?: string;
  /** Optional consumer data returned unchanged in callbacks. */
  data?: unknown;
}

export interface IAniversariesProps {
  /** Anniversary entries rendered by the control. */
  items: readonly IAniversaryItem[];
  /** Heading shown above the compact list. @default "Work anniversaries" */
  title?: React.ReactNode;
  /** Optional supporting text below the heading. */
  description?: React.ReactNode;
  /** Maximum number of rows to render. @default 5 */
  maxItems?: number;
  /** Sort entries by their next anniversary occurrence. @default true */
  sortByUpcoming?: boolean;
  /** Apply the gradient/confetti treatment to the first row. @default true */
  highlightFirst?: boolean;
  /** Show the compact "Next up" badge on the first row. @default true */
  showNextUpBadge?: boolean;
  /** Show employee job title/department metadata. @default true */
  showDetails?: boolean;
  /** Show anniversary date. @default true */
  showDate?: boolean;
  /** Show years-of-service badge. @default true */
  showYears?: boolean;
  /** Show the congratulate icon action when onCongratulate is provided. @default true */
  showCongratulateAction?: boolean;
  /** Display a loading row instead of items. */
  loading?: boolean;
  /** Empty-state text. @default "No upcoming work anniversaries." */
  emptyMessage?: React.ReactNode;
  /** BCP 47 locale used by Intl.DateTimeFormat. */
  locale?: string;
  /** Reference date used for deterministic sorting/testing. @default new Date() */
  today?: Date;
  /** Optional class applied to the control root. */
  className?: string;
  /** Optional class applied to every anniversary row. */
  rowClassName?: string;
  /** Called when a row is selected. */
  onItemClick?: (item: IAniversaryItem) => void;
  /** Called from the congratulation icon action. */
  onCongratulate?: (item: IAniversaryItem) => void;
  /** Optional header action. */
  onViewAll?: () => void;
  /** Accessible label for the header action. @default "View all anniversaries" */
  viewAllAriaLabel?: string;
  /** Accessible label factory for the congratulate action. */
  getCongratulateAriaLabel?: (item: IAniversaryItem) => string;
}

/** Correctly-spelled aliases for consumers that prefer them. */
export type IAnniversaryItem = IAniversaryItem;
export type IAnniversariesProps = IAniversariesProps;
