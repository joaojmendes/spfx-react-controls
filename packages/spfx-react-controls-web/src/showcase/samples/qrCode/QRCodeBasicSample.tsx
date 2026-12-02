import * as React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import {
  QRCode,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';

export const QRCodeBasicSample = (): React.ReactElement => (
  <Card appearance="outline" size="large">
    <Stack direction="horizontal" gap="l" wrap alignItems="center">
      <QRCode
        value="https://reactcontrols.spteckapps.com/qrcode"
        size={220}
        level="Q"
        marginSize={4}
        ariaLabel="Open the QRCode control showcase"
        showActions
        downloadFileName="spteck-qrcode"
      />
      <Stack direction="vertical" gap="s" style={{ maxWidth: 420 }}>
        <TypographyControl as="h2" fontSize="l" fontWeight="semibold">
          QRCode for SPFx
        </TypographyControl>
        <TypographyControl as="p" fontSize="s" color={tokens.colorNeutralForeground2}>
          Render accessible QR codes directly in SPFx web parts with the active Fluent UI theme.
        </TypographyControl>
        <TypographyControl as="p" fontSize="xs" color={tokens.colorNeutralForeground3}>
          The optional Fluent UI toolbar copies the encoded value and downloads SVG, PNG, or JPEG.
        </TypographyControl>
      </Stack>
    </Stack>
  </Card>
);
