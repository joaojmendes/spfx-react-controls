import * as React from 'react';
import { ToolbarButton, Tooltip } from '@fluentui/react-components';
import { Image24Regular } from '@fluentui/react-icons';
import { useTextControlStyles } from './useTextControlStyles';
import { useTextControlStrings } from '../../hooks/useLocalizationStrings';

export type { TextControlImagePickerTriggerProps } from './ITextControlImagePickerTriggerProps';
import type { TextControlImagePickerTriggerProps } from './ITextControlImagePickerTriggerProps';

export const TextControlImagePickerTrigger = React.forwardRef<
HTMLButtonElement,
TextControlImagePickerTriggerProps
>(({
  disabled,
  className,
  onMouseDown,
  ...buttonProps
}, ref) => {
    const styles = useTextControlStyles();
    const strings = useTextControlStrings();

    return (
      <Tooltip content={strings.insertImage} relationship="label">
        <ToolbarButton
          {...buttonProps}
          ref={ref}
          appearance="transparent"
          className={[styles.toolbarButton, className].filter(Boolean).join(' ')}
          icon={<Image24Regular />}
          aria-label={strings.insertImage}
          title={strings.insertImage}
          disabled={disabled}
          onMouseDown={(event) => {
            event.preventDefault();
            onMouseDown?.(event);
          }}
        />
      </Tooltip>
    );
  });

TextControlImagePickerTrigger.displayName = 'TextControlImagePickerTrigger';
