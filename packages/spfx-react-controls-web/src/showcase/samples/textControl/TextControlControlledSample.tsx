import React from 'react';
import { Stack, TextControl, TypographyControl } from '@spteck/spfx-react-controls';

export const TextControlControlledSample = (): React.ReactElement => {
  const [value, setValue] = React.useState('<h2>Controlled TextControl</h2><p>Every edit is returned to the parent as HTML and JSON.</p>');
  const [lastChange, setLastChange] = React.useState('No changes yet');

  return (
    <Stack direction="vertical" gap="s">
      <TextControl
        value={value}
        onChange={({ html }) => {
          setValue(html);
          setLastChange(new Date().toLocaleTimeString());
        }}
      />
      <TypographyControl fontSize="s">Last change: {lastChange}</TypographyControl>
    </Stack>
  );
};
