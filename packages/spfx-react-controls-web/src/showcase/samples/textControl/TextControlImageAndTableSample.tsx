import React from 'react';
import { TextControl } from '@spteck/spfx-react-controls';

const CONTENT = `<h2>Images and tables</h2>
<p>Use the image button to insert and resize an image, or use the table grid to insert a table.</p>
<table data-border-style="bordered"><tbody><tr><th>Feature</th><th>Available</th></tr><tr><td>Image upload</td><td>Yes</td></tr><tr><td>Table editing</td><td>Yes</td></tr></tbody></table>`;

export const TextControlImageAndTableSample = (): React.ReactElement => (
  <TextControl
    defaultValue={CONTENT}
    image={{
      enabled: true,
      crop: { enabled: true, aspect: 16 / 9, cropShape: 'rect', outputType: 'image/png' },
    }}
    table={{ enabled: true, maxRows: 8, maxColumns: 10, defaultBorderStyle: 'bordered' }}
  />
);
