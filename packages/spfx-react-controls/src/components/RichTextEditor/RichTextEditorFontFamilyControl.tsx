import * as React from 'react';
import { Popover, PopoverTrigger, PopoverSurface } from '@fluentui/react-components';
import { css, cx } from '@emotion/css';
import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import { RichTextEditorControlBase } from './RichTextEditorControl';
import { IconTypography } from './Icons';
import type { IRichTextEditorFontFamilyControlProps } from './IRichTextEditorProps';

/** Default system fonts shown when no fontFamilies are provided */
const DEFAULT_FONT_FAMILIES = [
  'Arial',
  'Verdana',
  'Tahoma',
  'Trebuchet MS',
  'Georgia',
  'Times New Roman',
  'Courier New',
  'Segoe UI',
];

const normalizeFontFamily = (fontFamily: string | undefined): string =>
  (fontFamily ?? '')
    .split(',')[0]
    .replace(/["']/g, '')
    .trim()
    .toLowerCase();

export const RichTextEditorFontFamilyControl: React.FC<IRichTextEditorFontFamilyControlProps> = ({
  fontFamilies: fontFamiliesProp,
  className,
  style,
}) => {
  const {
    editor,
    labels,
    variant,
    fontFamily: contextFontFamily,
    fontFamilies: contextFontFamilies,
  } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);
  const [opened, setOpened] = React.useState(false);

  // Merge: prop > context > defaults
  const fontFamilies = fontFamiliesProp ?? contextFontFamilies ?? DEFAULT_FONT_FAMILIES;

  // Deduplicate while preserving order
  const uniqueFonts = React.useMemo(() => {
    const seen = new Set<string>();
    return fontFamilies.filter((f) => {
      const key = normalizeFontFamily(f);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [fontFamilies]);

  const selectionFont = editor?.getAttributes('textStyle')?.fontFamily as string | undefined;
  const currentFont = selectionFont || contextFontFamily;
  const normalizedCurrentFont = normalizeFontFamily(currentFont);

  const handleSelect = React.useCallback(
    (fontName: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (editor?.chain().focus() as any).setFontFamily(fontName).run();
      setOpened(false);
    },
    [editor],
  );

  const handleUnset = React.useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (editor?.chain().focus() as any).unsetFontFamily().run();
    setOpened(false);
  }, [editor]);

  return (
    <Popover
      open={opened}
      onOpenChange={(_, data) => setOpened(data.open)}
      positioning="below"
      trapFocus
    >
      <PopoverTrigger disableButtonEnhancement>
        <RichTextEditorControlBase
          icon={(iconProps) => <IconTypography {...iconProps} />}
          aria-label={labels.fontFamilyControlLabel}
          title={labels.fontFamilyControlLabel}
          className={className}
          style={style}
        />
      </PopoverTrigger>
      <PopoverSurface className={styles.linkEditorDropdown}>
        <div className={styles.fontFamilyList} role="menu" aria-label={labels.fontFamilyControlLabel}>
          {/* Default / unset option */}
          <button
            type="button"
            role="menuitem"
            className={cx(styles.fontFamilyItem, !normalizedCurrentFont && styles.fontFamilyItemActive)}
            onClick={handleUnset}
          >
            {labels.fontFamilyDefaultLabel}
          </button>
          {uniqueFonts.map((font) => {
            // Extract the primary font name (before the first comma) for display
            const displayName = font.split(',')[0].replace(/['"]/g, '').trim();
            const isActive = normalizeFontFamily(font) === normalizedCurrentFont;
            return (
              <button
                key={font}
                type="button"
                role="menuitem"
                className={cx(
                  styles.fontFamilyItem,
                  css({ fontFamily: font }),
                  isActive && styles.fontFamilyItemActive,
                )}
                onClick={() => handleSelect(font)}
              >
                {displayName}
              </button>
            );
          })}
        </div>
      </PopoverSurface>
    </Popover>
  );
};

RichTextEditorFontFamilyControl.displayName = 'RichTextEditorFontFamilyControl';
