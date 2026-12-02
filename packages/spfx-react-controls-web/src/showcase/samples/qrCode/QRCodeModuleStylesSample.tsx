import * as React from 'react';
import { Card } from '@fluentui/react-components';
import {
  QRCode,
  Stack,
  TypographyControl,
  type QRCodeDataModulesStyle,
} from '@spteck/spfx-react-controls';
import { useQRCodeSampleStyles } from './useQRCodeSampleStyles';

const MODULE_STYLES: readonly QRCodeDataModulesStyle[] = [
  'square',
  'square-sm',
  'pinched-square',
  'rounded',
  'leaf',
  'vertical-line',
  'horizontal-line',
  'circuit-board',
  'circle',
  'diamond',
  'star',
  'heart',
  'hashtag',
];

export const QRCodeModuleStylesSample = (): React.ReactElement => {
  const styles = useQRCodeSampleStyles();

  return (
    <Stack direction="horizontal" gap="m" wrap width="100%">
      {MODULE_STYLES.map((moduleStyle) => (
        <Card key={moduleStyle} appearance="outline" size="small">
          <Stack direction="vertical" gap="s" className={styles.sampleCard}>
            <QRCode
              value={`https://spteck.dev/qr/${moduleStyle}`}
              size={128}
              level="H"
              dataModulesSettings={{
                style: moduleStyle,
                size: 0.9,
                lineWidth: moduleStyle === 'circuit-board' ? 0.45 : 0.72,
              }}
            />
            <TypographyControl as="span" fontSize="xs" className={styles.sampleLabel}>
              {moduleStyle}
            </TypographyControl>
          </Stack>
        </Card>
      ))}
    </Stack>
  );
};
