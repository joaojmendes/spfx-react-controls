/*     UserCard & StackedUsers Showcase — Code Samples     */

export const userCardBasicCode = `import { UserCard } from '@spteck/spfx-react-controls';

{/* Passing \`user\` bypasses Microsoft Graph entirely — no tenant or token needed. */}
<UserCard user={user} showHoverCard={false} />`;

export const userCardTextPositionCode = `import { UserCard } from '@spteck/spfx-react-controls';

<UserCard user={user} textPosition="after" showHoverCard={false} />
<UserCard user={user} textPosition="before" showHoverCard={false} />
<UserCard user={user} textPosition="below" showHoverCard={false} />`;

export const userCardSecondaryTextCode = `import { UserCard } from '@spteck/spfx-react-controls';

<UserCard
  user={user}
  showHoverCard={false}
  secondaryText={{ showSecondaryText: true }}
  tertiaryText={{ showTertiaryText: true }}
  quaternaryText={{ showQuaternaryText: true }}
/>`;

export const userCardAvatarOnlyCode = `import { UserCard } from '@spteck/spfx-react-controls';

{/* avatarOnly collapses the card to the avatar for dense lists and toolbars. */}
<UserCard user={user} avatarOnly avatarSize={40} showHoverCard={false} />`;

export const stackedUsersBasicCode = `import { StackedUsers } from '@spteck/spfx-react-controls';

<StackedUsers users={team} maxVisible={4} showHoverCard={false} />`;

export const stackedUsersSpreadCode = `import { StackedUsers } from '@spteck/spfx-react-controls';

{/* layout="spread" spaces the avatars instead of overlapping them. */}
<StackedUsers
  users={team}
  maxVisible={4}
  layout="spread"
  avatarSize={40}
  showHoverCard={false}
/>`;

export const stackedUsersOverflowCode = `import { StackedUsers } from '@spteck/spfx-react-controls';

{/* 12 users with maxVisible=5 — the +7 counter opens a popover. */}
<StackedUsers users={largeTeam} maxVisible={5} avatarSize={36} showHoverCard={false} />`;
