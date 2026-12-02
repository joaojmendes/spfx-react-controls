import { cx } from '@emotion/css';
import { Avatar } from '@fluentui/react-components';
import type * as React from 'react';

import type { IActivityItemPersona } from './ActivityItem.types';
import type { IActivityItemClassNames } from './useActivityItemStyles';
import { Stack } from '../stack';

const DEFAULT_PERSONA_LIMIT = 4;
const COMPACT_PERSONA_LIMIT = 3;

interface IActivityItemPersonasProps {
  classNames: IActivityItemClassNames;
  isCompact: boolean;
  personas: readonly IActivityItemPersona[];
}

const hasPersonaContent = (persona: IActivityItemPersona): boolean =>
  Boolean(
    persona.imageUrl ||
      persona.imageInitials ||
      persona.image ||
      persona.initials ||
      persona.name ||
      persona.text,
  );

export const ActivityItemPersonas = ({
  classNames,
  isCompact,
  personas,
}: IActivityItemPersonasProps): React.ReactElement | null => {
  if (!personas.length || !hasPersonaContent(personas[0])) {
    return null;
  }

  const avatarSize = personas.length > 1 || isCompact ? 16 : 32;
  const personaLimit = isCompact ? COMPACT_PERSONA_LIMIT : DEFAULT_PERSONA_LIMIT;

  return (
    <Stack
      direction="horizontal"
      alignItems="center"
      wrap={!isCompact}
      className={classNames.personaContainer}
    >
      {personas.slice(0, personaLimit).map((persona, index) => {
        const {
          key,
          imageAlt,
          imageInitials,
          imageUrl,
          text,
          className,
          image,
          initials,
          name,
          ...avatarProps
        } = persona;
        const resolvedName = name ?? text;
        const resolvedImage =
          image ??
          (imageUrl
            ? {
                src: imageUrl,
                alt: imageAlt ?? resolvedName,
              }
            : undefined);

        return (
          <Stack
            key={key ?? index}
            direction="horizontal"
            alignItems="center"
            className={classNames.activityPersona}
          >
            <Avatar
              {...avatarProps}
              size={avatarSize}
              name={resolvedName}
              image={resolvedImage}
              initials={initials ?? imageInitials}
              className={cx(classNames.avatar, className)}
            />
          </Stack>
        );
      })}
    </Stack>
  );
};