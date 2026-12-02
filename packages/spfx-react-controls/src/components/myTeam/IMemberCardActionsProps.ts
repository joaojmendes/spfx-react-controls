import type { ITeamMember } from './ITeamMember';

export interface IMemberCardActionsProps {
  member: ITeamMember;
  onEmail?: (member: ITeamMember) => void;
  onTeamsChat?: (member: ITeamMember) => void;
  onTeamsCall?: (member: ITeamMember) => void;
  onTeamsVideo?: (member: ITeamMember) => void;
}
