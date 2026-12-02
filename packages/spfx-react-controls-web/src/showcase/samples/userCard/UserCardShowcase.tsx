import React from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, StackedUsers, TypographyControl, UserCard } from '@spteck/spfx-react-controls';
import { userCardProps, stackedUsersProps } from '../../data/componentProps';
import {
  userCardBasicCode,
  userCardTextPositionCode,
  userCardAvatarOnlyCode,
  userCardSecondaryTextCode,
  stackedUsersBasicCode,
  stackedUsersSpreadCode,
  stackedUsersOverflowCode,
} from '../../data/userCardShowcaseCodeSamples';
import {
  MOCK_LARGE_TEAM,
  MOCK_PRIMARY_USER,
  MOCK_TEAM,
  MOCK_USERS,
} from '../../data/userCardMockData';

const captionStyle: React.CSSProperties = {
  color: tokens.colorNeutralForeground3,
  fontSize: tokens.fontSizeBase200,
};

const rowStyle: React.CSSProperties = {
  padding: tokens.spacingVerticalM,
  borderRadius: tokens.borderRadiusMedium,
  border: `1px solid ${tokens.colorNeutralStroke2}`,
  backgroundColor: tokens.colorNeutralBackground1,
};

export const UserCardShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="UserCard & StackedUsers"
      description="Both components render real Fluent UI 9 Persona/Avatar surfaces. The examples pass a user object directly, which is the documented path that skips Microsoft Graph entirely — no tenant, token or network request is involved."
    />

    <ShowcaseSection
      title="UserCard — basic"
      description="Pass a user object to render the profile without any Graph call. Presence drives the avatar badge."
      properties={userCardProps}
      code={userCardBasicCode}
    >
      <div style={rowStyle}>
        <UserCard user={MOCK_PRIMARY_USER} showHoverCard={false} />
      </div>
    </ShowcaseSection>

    <ShowcaseSection
      title="UserCard — text positions"
      description="textPosition controls where the name and details sit relative to the avatar."
      code={userCardTextPositionCode}
    >
      <Stack direction="vertical" gap="m">
        {(['after', 'before', 'below'] as const).map((position) => (
          <div key={position} style={rowStyle}>
            <Stack direction="vertical" gap="xs">
              <TypographyControl style={captionStyle}>
                textPosition=&quot;{position}&quot;
              </TypographyControl>
              <UserCard
                user={MOCK_USERS[position === 'after' ? 1 : position === 'before' ? 2 : 3]}
                textPosition={position}
                showHoverCard={false}
              />
            </Stack>
          </div>
        ))}
      </Stack>
    </ShowcaseSection>

    <ShowcaseSection
      title="UserCard — secondary, tertiary and quaternary text"
      description="Each text slot can be enabled independently and overridden with custom copy."
      code={userCardSecondaryTextCode}
    >
      <div style={rowStyle}>
        <UserCard
          user={MOCK_USERS[4]}
          showHoverCard={false}
          secondaryText={{ showSecondaryText: true }}
          tertiaryText={{ showTertiaryText: true }}
          quaternaryText={{ showQuaternaryText: true }}
        />
      </div>
    </ShowcaseSection>

    <ShowcaseSection
      title="UserCard — avatar only"
      description="avatarOnly collapses the card to the avatar, useful inside dense lists and toolbars."
      code={userCardAvatarOnlyCode}
    >
      <div style={rowStyle}>
        <Stack direction="horizontal" gap="m" alignItems="center" wrap>
          {MOCK_USERS.slice(0, 8).map((user) => (
            <UserCard
              key={user.id}
              user={user}
              avatarOnly
              avatarSize={40}
              showHoverCard={false}
            />
          ))}
        </Stack>
      </div>
    </ShowcaseSection>

    <ShowcaseSection
      title="StackedUsers — stack layout"
      description="Overlapping avatars with an overflow popover. maxVisible controls how many are shown before the counter appears."
      properties={stackedUsersProps}
      code={stackedUsersBasicCode}
    >
      <div style={rowStyle}>
        <StackedUsers users={MOCK_TEAM} maxVisible={4} showHoverCard={false} />
      </div>
    </ShowcaseSection>

    <ShowcaseSection
      title="StackedUsers — spread layout"
      description="layout=&quot;spread&quot; spaces the avatars instead of overlapping them."
      code={stackedUsersSpreadCode}
    >
      <div style={rowStyle}>
        <StackedUsers
          users={MOCK_TEAM}
          maxVisible={4}
          layout="spread"
          avatarSize={40}
          showHoverCard={false}
        />
      </div>
    </ShowcaseSection>

    <ShowcaseSection
      title="StackedUsers — overflow popover"
      description="Twelve users with maxVisible=5. The +7 counter opens a popover listing the remaining members."
      code={stackedUsersOverflowCode}
    >
      <div style={rowStyle}>
        <StackedUsers
          users={MOCK_LARGE_TEAM}
          maxVisible={5}
          avatarSize={36}
          showHoverCard={false}
        />
      </div>
    </ShowcaseSection>
  </Stack>
);
