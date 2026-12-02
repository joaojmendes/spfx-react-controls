import * as React from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverSurface,
  Input,
  Button,
  Tooltip,
} from '@fluentui/react-components';
import { cx } from '@emotion/css';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import { RichTextEditorControlBase } from './RichTextEditorControl';
import { IconLink, IconExternalLink } from './Icons';
import type { IRichTextEditorLinkControlProps } from './IRichTextEditorProps';

export const RichTextEditorLinkControl: React.FC<IRichTextEditorLinkControlProps> = ({
  disableTooltips = false,
  initialExternal = false,
  className,
  style,
  ...others
}) => {
  const { editor, labels, variant } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);
  const [url, setUrl] = React.useState('');
  const [external, setExternal] = React.useState(initialExternal);
  const [opened, setOpened] = React.useState(false);

  const handleOpen = React.useCallback(() => {
    setOpened(true);
    const linkData = editor?.getAttributes('link');
    setUrl(linkData?.href || '');
    setExternal(
      typeof linkData?.target === 'string'
        ? linkData.target === '_blank'
        : initialExternal
    );
  }, [editor, initialExternal]);

  const handleClose = React.useCallback(() => {
    setOpened(false);
    setUrl('');
    setExternal(initialExternal);
  }, [initialExternal]);

  const setLink = React.useCallback(() => {
    handleClose();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (editor?.chain().focus().extendMarkRange('link') as any)
      .setLink({ href: url, target: external ? '_blank' : null })
      .run();
  }, [editor, url, external, handleClose]);

  const handleInputKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        setLink();
      }
    },
    [setLink]
  );

  React.useEffect(() => {
    const handler = (): void => handleOpen();
    window.addEventListener('edit-link', handler);
    return () => window.removeEventListener('edit-link', handler);
  }, [handleOpen]);

  return (
    <Popover
      open={opened}
      onOpenChange={(_, data) => {
        if (!data.open) handleClose();
      }}
      positioning="below"
      trapFocus
    >
      <PopoverTrigger disableButtonEnhancement>
        <RichTextEditorControlBase
          icon={(iconProps) => <IconLink {...iconProps} />}
          aria-label={labels.linkControlLabel}
          title={labels.linkControlLabel}
          active={editor?.isActive('link')}
          onClick={handleOpen}
          className={className}
          style={style}
          {...others}
        />
      </PopoverTrigger>
      <PopoverSurface className={styles.linkEditorDropdown}>
        <div className={styles.linkEditor}>
          <Input
            placeholder={labels.linkEditorInputPlaceholder}
            aria-label={labels.linkEditorInputLabel}
            type="url"
            value={url}
            onChange={(_, data) => setUrl(data.value)}
            onKeyDown={handleInputKeyDown}
            className={styles.linkEditorInput}
            size="small"
          />
          {disableTooltips ? (
            <Button
              appearance="subtle"
              size="small"
              className={cx(
                styles.linkEditorExternalControl,
                external && styles.linkEditorExternalControlActive
              )}
              onClick={() => setExternal((v) => !v)}
              aria-label={
                external
                  ? labels.linkEditorExternalLink
                  : labels.linkEditorInternalLink
              }
              icon={<IconExternalLink style={{ width: 14, height: 14 }} />}
            />
          ) : (
            <Tooltip
              content={
                external
                  ? labels.linkEditorExternalLink
                  : labels.linkEditorInternalLink
              }
              relationship="label"
            >
              <Button
                appearance="subtle"
                size="small"
                className={cx(
                  styles.linkEditorExternalControl,
                  external && styles.linkEditorExternalControlActive
                )}
                onClick={() => setExternal((v) => !v)}
                icon={<IconExternalLink style={{ width: 14, height: 14 }} />}
              />
            </Tooltip>
          )}
          <Button
            size="small"
            appearance="primary"
            className={styles.linkEditorSave}
            onClick={setLink}
          >
            {labels.linkEditorSave}
          </Button>
        </div>
      </PopoverSurface>
    </Popover>
  );
};

RichTextEditorLinkControl.displayName = 'RichTextEditorLinkControl';
