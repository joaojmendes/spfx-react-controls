// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import React, { useCallback, useState } from 'react';

import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

import type { IPerson } from '../../models/IPerson';
import { useManagerColor } from './useManagerColor';

export interface IPersonCardProps {
  person: IPerson;
  isCurrentUser?: boolean;
  isManager?: boolean;
  showDetails?: boolean;
  totalDirectReports?: number;
  isSelectedUser?: boolean;
}

export interface IUsePersonCardStylesResult {
  getStyles: (params: IPersonCardProps) => string | undefined;
  styles: {
    card: string;
    textStyle: string;
    linkTruncate: string;
    currentUser: string;
    icon: string;
    headerContainer: string;
    clickable: string;
    expanded: string;
    expandButton: string;
    totalDirectReports: string;
  };
}

export const usePersonCardStyles = (): IUsePersonCardStylesResult => {
  const { generateColorForManagers } = useManagerColor();
  const [userColors, setUserColors] = useState<{ [userId: string]: string }>(
    {},
  );
  const userColorsRef = React.useRef<{ [userId: string]: string }>({});

  const getUserColor = useCallback(
    async (userId: string): Promise<string> => {
      if (userColorsRef.current[userId]) {
        return userColorsRef.current[userId];
      }

      const color = await generateColorForManagers(userId);
      userColorsRef.current[userId] = color;
      setUserColors((prev) => ({ ...prev, [userId]: color }));
      return color;
    },
    [generateColorForManagers],
  );

  const styles = {
    card: css({
      padding: 20,
      minWidth: 260,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground1,
      border: `1px solid ${tokens.colorNeutralStroke1}`,
      transition: 'all 0.2s ease',
      position: 'relative',
      boxShadow: tokens.shadow4,
    }),
    textStyle: css({
      display: '-webkit-box',
      WebkitLineClamp: 1,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      maxWidth: '150px',
    }),
    linkTruncate: css({
      display: '-webkit-box',
      WebkitLineClamp: 1,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      maxWidth: '150px',
    }),
    currentUser: css({
      border: `1px solid  ${tokens.colorBrandBackground}`,
    }),
    icon: css({
      color: tokens.colorBrandBackground,
      width: '16px',
      height: '16px',
    }),

    clickable: css({
      cursor: 'pointer',
      transition: 'all 0.2s ease-in-out',
      ':hover': {
        transform: 'translateY(-2px)',
        boxShadow: tokens.shadow8,
      },
    }),
    expanded: css({
      boxShadow: tokens.shadow4,
      backgroundColor: tokens.colorNeutralBackground2,
    }),
    expandButton: css({
      minWidth: '24px',
      height: '24px',
      padding: 0,
      color: tokens.colorBrandBackground,
      ':hover': {
        backgroundColor: tokens.colorNeutralBackground1Hover,
      },
    }),
    headerContainer: css({
      maxWidth: '100%',
      minWidth: '0',
      overflow: 'hidden',
    }),
    totalDirectReports: css({
      display: '-webkit-box',
      WebkitLineClamp: 1,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      maxWidth: '150px',
      fontWeight: 'semibold',
      color: tokens.colorBrandBackground,
    }),
  };

  const getStyles = useCallback(
    (params: IPersonCardProps): string | undefined => {
      const { isCurrentUser, isManager, person, isSelectedUser } = params;

      if (!isCurrentUser && isManager && !userColors[person.id]) {
        getUserColor(person.id).catch(console.error);
      }

      const defaultColor = css({
        borderTop: `3px solid "transparent"`,
      });

      const userColor = userColors[person.id] || tokens.colorNeutralBackground1;
      const cardManager = css({
        backgroundColor: isSelectedUser
          ? tokens.colorNeutralBackground1Hover
          : undefined,
        borderTop:
          !isCurrentUser && isManager ? `3px solid  ${userColor}` : undefined,
      });
      const cardSelected = css({
        backgroundColor: tokens.colorNeutralBackground1Hover,
      });

      switch (true) {
        case isManager && !isSelectedUser:
          return cardManager;
        case isSelectedUser && isManager:
          return cardManager;
        case isSelectedUser && !isManager:
          return cardSelected;

        default:
          return defaultColor;
      }
    },
    [userColors, getUserColor],
  );

  return {
    getStyles,
    styles,
  };
};