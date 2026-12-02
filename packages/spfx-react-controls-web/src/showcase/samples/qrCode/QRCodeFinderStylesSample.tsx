import * as React from 'react';
import { Card } from '@fluentui/react-components';
import {
  QRCode,
  Stack,
  TypographyControl,
  type QRCodeFinderPatternInnerStyle,
  type QRCodeFinderPatternOuterStyle,
} from '@spteck/spfx-react-controls';
import { useQRCodeSampleStyles } from './useQRCodeSampleStyles';

const OUTER_STYLES: readonly QRCodeFinderPatternOuterStyle[] = [
  'square', 'pinched-square', 'rounded-sm', 'rounded', 'rounded-lg', 'circle',
  'inpoint-sm', 'inpoint', 'inpoint-lg', 'outpoint-sm', 'outpoint', 'outpoint-lg',
  'leaf-sm', 'leaf', 'leaf-lg',
];
const INNER_ONLY_STYLES: readonly QRCodeFinderPatternInnerStyle[] = [
  'diamond', 'star', 'heart', 'hashtag', 'microchip',
];

interface FinderVariation {
  label: string;
  outer: QRCodeFinderPatternOuterStyle;
  inner: QRCodeFinderPatternInnerStyle;
}

const FINDER_VARIATIONS: readonly FinderVariation[] = [
  ...OUTER_STYLES.map((style): FinderVariation => ({
    label: style,
    outer: style,
    inner: style,
  })),
  ...INNER_ONLY_STYLES.map((style): FinderVariation => ({
    label: `inner ${style}`,
    outer: 'rounded',
    inner: style,
  })),
];

export const QRCodeFinderStylesSample = (): React.ReactElement => {
  const styles = useQRCodeSampleStyles();

  return (
    <Stack direction="horizontal" gap="m" wrap width="100%">
      {FINDER_VARIATIONS.map(({ label, outer, inner }) => (
        <Card key={label} appearance="outline" size="small">
          <Stack direction="vertical" gap="s" className={styles.sampleCard}>
            <QRCode
              value={`https://spteck.dev/finder/${label}`}
              size={128}
              level="H"
              dataModulesSettings={{ style: 'rounded', size: 0.92 }}
              finderPatternOuterSettings={{ style: outer, color: '#0f6cbd' }}
              finderPatternInnerSettings={{ style: inner, color: '#6b2fb8' }}
            />
            <TypographyControl as="span" fontSize="xs" className={styles.sampleLabel}>
              {label}
            </TypographyControl>
          </Stack>
        </Card>
      ))}
    </Stack>
  );
};
