import * as React from 'react';
import { Button, Card, tokens } from '@fluentui/react-components';
import { Open20Regular } from '@fluentui/react-icons';
import {
  QRCode,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import { useQRCodeSampleStyles } from './useQRCodeSampleStyles';

const LOGO = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="14" fill="#0f6cbd"/>
    <path d="M16 18h32v8H36v24h-8V26H16z" fill="white"/>
  </svg>
`)}`;

export const QRCodeGradientLogoSample = (): React.ReactElement => {
  const styles = useQRCodeSampleStyles();

  return (
    <Stack direction="horizontal" gap="l" wrap alignItems="start" width="100%">
      <Card appearance="outline" size="large">
        <Stack direction="vertical" gap="m" className={styles.logoPreview}>
          <QRCode
            value="https://reactcontrols.spteckapps.com"
            size={260}
            level="H"
            gradient={{
              type: 'linear',
              rotation: 35,
              stops: [
                { offset: '0%', color: '#0f6cbd' },
                { offset: '55%', color: '#2d7d9a' },
                { offset: '100%', color: '#6b2fb8' },
              ],
            }}
            dataModulesSettings={{ style: 'rounded', lineWidth: 0.72 }}
            finderPatternOuterSettings={{ style: 'rounded-lg' }}
            finderPatternInnerSettings={{ style: 'circle' }}
            imageSettings={{ src: LOGO, width: 52, height: 52, excavate: true }}
            showActions
            renderActions={() => (
              <Button
                appearance="subtle"
                size="small"
                icon={<Open20Regular />}
                onClick={() => window.open('https://reactcontrols.spteckapps.com', '_blank', 'noopener,noreferrer')}
              >
                <TypographyControl as="span" fontSize="xs">Open site</TypographyControl>
              </Button>
            )}
          />
          <TypographyControl as="span" fontSize="xs" color={tokens.colorNeutralForeground2}>
            Linear gradient, custom finder patterns, excavated logo, and composed action.
          </TypographyControl>
        </Stack>
      </Card>

      <Card appearance="outline" size="large">
        <Stack direction="vertical" gap="m" className={styles.logoPreview}>
          <QRCode
            value={['WIFI:T:WPA;S:', 'Contoso Guest', ';P:', 'Fluent2026', ';;']}
            size={260}
            level="H"
            background={{
              type: 'radial',
              stops: [
                { offset: '0%', color: '#ffffff' },
                { offset: '100%', color: '#deecf9' },
              ],
            }}
            dataModulesSettings={{ color: '#12304a', style: 'circuit-board', lineWidth: 0.45 }}
            finderPatternOuterSettings={{ color: '#0f6cbd', style: 'inpoint' }}
            finderPatternInnerSettings={{ color: '#6b2fb8', style: 'microchip' }}
          />
          <TypographyControl as="span" fontSize="xs" color={tokens.colorNeutralForeground2}>
            Optimized data segments, radial background, circuit-board modules, and microchip finders.
          </TypographyControl>
        </Stack>
      </Card>
    </Stack>
  );
};
