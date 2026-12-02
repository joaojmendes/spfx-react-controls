import * as React from 'react';
import { CloudArrowUpRegular } from '@fluentui/react-icons';
import { Stack } from '../stack';
import { TypographyControl } from '../typographyControl';
import type { ListItemAttachmentsStyles } from './useListItemAttachmentsStyles';

export interface IAttachmentsDropOverlayProps {
  label: string;
  styles: ListItemAttachmentsStyles;
}

/** Overlay shown while files are dragged over the attachments body. */
export const AttachmentsDropOverlay: React.FC<IAttachmentsDropOverlayProps> = ({
  label,
  styles,
}) => (
  <Stack
    alignItems="center"
    justifyContent="center"
    gap="xs"
    padding="l"
    className={`${styles.dragOverlay} lia-drag-overlay`}
  >
    <CloudArrowUpRegular fontSize={32} />
    <TypographyControl fontWeight="semibold">{label}</TypographyControl>
  </Stack>
);

AttachmentsDropOverlay.displayName = 'AttachmentsDropOverlay';
