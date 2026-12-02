import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { ArrowUploadRegular, CloudArrowUpRegular } from '@fluentui/react-icons';
import { Stack } from '../stack';
import { TypographyControl } from '../typographyControl';
import type { ListItemAttachmentsStyles } from './useListItemAttachmentsStyles';

export interface IAttachmentsPlaceholderProps {
  title: string;
  description: string;
  buttonLabel: string;
  disabled: boolean;
  styles: ListItemAttachmentsStyles;
  onPick: () => void;
}

/** Empty state shown when the item has no attachments. */
export const AttachmentsPlaceholder: React.FC<IAttachmentsPlaceholderProps> = ({
  title,
  description,
  buttonLabel,
  disabled,
  styles,
  onPick,
}) => (
  <Stack
    alignItems="center"
    justifyContent="center"
    gap="xs"
    padding="l"
    className={styles.placeholder}
  >
    <Stack
      alignItems="center"
      justifyContent="center"
      className={styles.placeholderIcon}
    >
      <CloudArrowUpRegular fontSize={24} />
    </Stack>
    <Stack gap="xs" className={styles.placeholderText}>
      <TypographyControl fontWeight="semibold">{title}</TypographyControl>
      <TypographyControl color="inherit">{description}</TypographyControl>
    </Stack>
    <Button
      appearance="primary"
      icon={<ArrowUploadRegular />}
      disabled={disabled}
      onClick={onPick}
    >
      {buttonLabel}
    </Button>
  </Stack>
);

AttachmentsPlaceholder.displayName = 'AttachmentsPlaceholder';
