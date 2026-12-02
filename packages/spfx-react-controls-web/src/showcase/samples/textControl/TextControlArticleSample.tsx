import React from 'react';
import { TextControl } from '@spteck/spfx-react-controls';
import collaborationImage from '../../assets/text-control-collaboration.svg';

const CONTENT = `<h1>Build a connected digital workplace</h1>
<p>Bring people, information, and ideas together in one accessible experience.<br>
Create clear content that remains easy to scan on every device.<br>
Use familiar formatting tools so authors can work with confidence.<br>
Combine text, imagery, lists, and links without leaving the page.<br>
Keep published information consistent with the active Fluent UI theme.<br>
Deliver a consistent editing experience across SharePoint pages and Microsoft Teams tabs.</p>
<table data-border-style="borderless"><tbody><tr>
<td><img src="${collaborationImage}" alt="People collaborating in a digital workplace" title="Connected digital workplace" style="width: 100%"></td>
<td><h2>Content that works together</h2><p>Place a large visual beside supporting copy to create an engaging introduction. The image remains selectable and resizable while the surrounding content stays fully editable.</p><p><strong>Tip:</strong> Select any text to change its style, size, color, alignment, or emphasis from the Fluent UI toolbar.</p></td>
</tr></tbody></table>
<h2>Key capabilities</h2>
<ul>
<li>Compose structured content with headings and normal text.</li>
<li>Add large images and resize them directly inside the editor.</li>
<li>Organize important points with accessible bulleted lists.</li>
<li>Connect readers to trusted internal and external resources.</li>
</ul>
<p>Explore <a href="https://react.fluentui.dev" target="_blank" rel="noopener noreferrer">Fluent UI React</a>, <a href="https://learn.microsoft.com/sharepoint/dev/spfx/sharepoint-framework-overview" target="_blank" rel="noopener noreferrer">SharePoint Framework</a>, and <a href="https://github.com/spteck" target="_blank" rel="noopener noreferrer">SPTeck on GitHub</a>.</p>`;

export const TextControlArticleSample = (): React.ReactElement => (
  <TextControl
    defaultValue={CONTENT}
    image={{ enabled: true }}
    link={{ allowExternalLinks: true, defaultTarget: '_blank' }}
    table={{ enabled: true, defaultBorderStyle: 'borderless' }}
  />
);
