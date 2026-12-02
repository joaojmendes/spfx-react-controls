import React from 'react';
import { Badge, tokens } from '@fluentui/react-components';
import { usePageHeaderStyles } from './usePageHeaderStyles';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';

interface IPageHeaderProps {
  title: string;
  description: string;
  badge?: string;
}

export const PageHeader: React.FC<IPageHeaderProps> = ({ title, description, badge }) => {
  const styles = usePageHeaderStyles();
  return (
    <Stack direction="vertical" gap="xs" className={styles.root}>
      <Stack direction="horizontal" gap="m" alignItems="center">
        <TypographyControl as="h1" fontSize={tokens.fontSizeHero800} fontWeight="bold">{title}</TypographyControl>
        {badge && <Badge appearance="filled" color="brand">{badge}</Badge>}
      </Stack>
      <TypographyControl
        className={styles.description}
        fontSize="s"
        color={tokens.colorNeutralForeground3}
        as="p"
      >
        {description}
      </TypographyControl>
    </Stack>
  );
};
