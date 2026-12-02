import React from 'react';
import { TextControl } from '@spteck/spfx-react-controls';

const CONTENT = `<h1>Text edit must be awesome!</h1>
<p>Use the toolbar above the text to format content like the SharePoint Text web part.</p>
<p>Select a style, change the font size, add a link, highlight text, or open the overflow menu.</p>`;

export const TextControlBasicSample = (): React.ReactElement => (
  <TextControl
    defaultValue={CONTENT}
    placeholder="Work with AI to create something new"
    image={{ enabled: true }}
    table={{ enabled: true }}
  />
);
