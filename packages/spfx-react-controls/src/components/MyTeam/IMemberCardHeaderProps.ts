export interface IMemberCardHeaderProps {
  userId: string;
  displayName?: string;
  jobTitle?: string;
  /** Avatar size in pixels — 48 for peers/reports, 56 for the focal user */
  avatarSize?: number;
  /** Optional count label shown inline after the name e.g. "(400)" */
  countLabel?: string;
}
