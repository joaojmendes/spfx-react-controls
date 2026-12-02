/*     Timeline Showcase — Code Samples     */

export const timelineBasicCode = `import { Body1, Caption1 } from '@fluentui/react-components';
import { Timeline } from '@spteck/spfx-react-controls';

<Timeline active={1}>
  <Timeline.Item title="Order placed">
    <Body1>Your order has been placed successfully.</Body1>
    <Caption1>2 hours ago</Caption1>
  </Timeline.Item>
  <Timeline.Item title="Processing">
    <Body1>Your order is being processed.</Body1>
    <Caption1>1 hour ago</Caption1>
  </Timeline.Item>
  <Timeline.Item title="Shipped">
    <Body1>Waiting for shipment pickup.</Body1>
  </Timeline.Item>
</Timeline>`;

export const timelineBulletsCode = `import { Body1 } from '@fluentui/react-components';
import { Checkmark12Regular, Star12Regular, Clock12Regular } from '@fluentui/react-icons';
import { Timeline } from '@spteck/spfx-react-controls';

<Timeline active={2} bulletSize={28}>
  <Timeline.Item bullet={<Checkmark12Regular />} title="Design">
    <Body1>Design phase completed.</Body1>
  </Timeline.Item>
  <Timeline.Item bullet={<Checkmark12Regular />} title="Development">
    <Body1>Feature implementation done.</Body1>
  </Timeline.Item>
  <Timeline.Item bullet={<Star12Regular />} title="Review">
    <Body1>Currently under review.</Body1>
  </Timeline.Item>
  <Timeline.Item bullet={<Clock12Regular />} title="Release">
    <Body1>Pending release approval.</Body1>
  </Timeline.Item>
</Timeline>`;

export const timelineRightCode = `import { Body1 } from '@fluentui/react-components';
import { Timeline } from '@spteck/spfx-react-controls';

<Timeline active={1} align="right">
  <Timeline.Item title="Morning standup">
    <Body1>Daily team sync at 9:00 AM.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Sprint planning">
    <Body1>Plan tasks for the next two weeks.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Retrospective">
    <Body1>Review the previous sprint outcomes.</Body1>
  </Timeline.Item>
</Timeline>`;

export const timelineLineVariantsCode = `import { Body1 } from '@fluentui/react-components';
import { Timeline } from '@spteck/spfx-react-controls';

<Timeline active={2}>
  <Timeline.Item title="Solid Line" lineVariant="solid">
    <Body1>Default solid connecting line.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Dashed Line" lineVariant="dashed">
    <Body1>Dashed line between items.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Dotted Line" lineVariant="dotted">
    <Body1>Dotted line for visual variety.</Body1>
  </Timeline.Item>
</Timeline>`;

export const timelineColorsCode = `import { tokens, Body1 } from '@fluentui/react-components';
import { Timeline } from '@spteck/spfx-react-controls';

<Timeline active={3}>
  <Timeline.Item title="Success" color={tokens.colorPaletteGreenForeground1}>
    <Body1>Step completed successfully.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Warning" color={tokens.colorPaletteYellowForeground1}>
    <Body1>Step requires attention.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Info" color={tokens.colorPaletteBlueForeground2}>
    <Body1>Informational milestone.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Error" color={tokens.colorPaletteRedForeground1}>
    <Body1>Step encountered an error.</Body1>
  </Timeline.Item>
</Timeline>`;

export const timelineReverseCode = `import { Body1 } from '@fluentui/react-components';
import { Timeline } from '@spteck/spfx-react-controls';

<Timeline active={1} reverseActive>
  <Timeline.Item title="Future task">
    <Body1>Not yet reached.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Current task">
    <Body1>In progress right now.</Body1>
  </Timeline.Item>
  <Timeline.Item title="Completed task">
    <Body1>Already finished.</Body1>
  </Timeline.Item>
</Timeline>`;
