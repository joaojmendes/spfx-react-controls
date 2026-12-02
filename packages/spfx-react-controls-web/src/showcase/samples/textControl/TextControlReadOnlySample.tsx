import React from 'react';
import { TextControl } from '@spteck/spfx-react-controls';

export const TextControlReadOnlySample = (): React.ReactElement => (
  <TextControl
    editable={false}
    toolbarVisibility="never"
    value="<h2>Published content</h2><p>When editable is false, the content remains selectable but cannot be changed.</p>"
  />
);
