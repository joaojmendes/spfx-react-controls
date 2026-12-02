import * as React from 'react';
import {
  Dropdown,
  Field,
  Input,
  Option,
  Slider,
  Switch,
} from '@fluentui/react-components';
import {
  QRCode,
  Stack,
  type QRCodeDataModulesStyle,
  type QRCodeErrorCorrectionLevel,
  type QRCodeFinderPatternInnerStyle,
  type QRCodeFinderPatternOuterStyle,
} from '@spteck/spfx-react-controls';
import { useQRCodeSampleStyles } from './useQRCodeSampleStyles';

const LEVELS: readonly QRCodeErrorCorrectionLevel[] = ['L', 'M', 'Q', 'H'];
const DATA_STYLES: readonly QRCodeDataModulesStyle[] = [
  'square', 'square-sm', 'pinched-square', 'rounded', 'leaf', 'vertical-line',
  'horizontal-line', 'circuit-board', 'circle', 'diamond', 'star', 'heart', 'hashtag',
];
const OUTER_STYLES: readonly QRCodeFinderPatternOuterStyle[] = [
  'square', 'pinched-square', 'rounded-sm', 'rounded', 'rounded-lg', 'circle',
  'inpoint-sm', 'inpoint', 'inpoint-lg', 'outpoint-sm', 'outpoint', 'outpoint-lg',
  'leaf-sm', 'leaf', 'leaf-lg',
];
const INNER_STYLES: readonly QRCodeFinderPatternInnerStyle[] = [
  ...OUTER_STYLES, 'diamond', 'star', 'heart', 'hashtag', 'microchip',
];

export const QRCodePlaygroundSample = (): React.ReactElement => {
  const styles = useQRCodeSampleStyles();
  const [value, setValue] = React.useState('https://reactcontrols.spteckapps.com');
  const [size, setSize] = React.useState(280);
  const [level, setLevel] = React.useState<QRCodeErrorCorrectionLevel>('M');
  const [marginSize, setMarginSize] = React.useState(4);
  const [minVersion, setMinVersion] = React.useState(1);
  const [boostLevel, setBoostLevel] = React.useState(true);
  const [dataStyle, setDataStyle] = React.useState<QRCodeDataModulesStyle>('rounded');
  const [outerStyle, setOuterStyle] = React.useState<QRCodeFinderPatternOuterStyle>('rounded');
  const [innerStyle, setInnerStyle] = React.useState<QRCodeFinderPatternInnerStyle>('circle');
  const [foreground, setForeground] = React.useState('#0f6cbd');
  const [background, setBackground] = React.useState('#ffffff');
  const [gradient, setGradient] = React.useState(true);
  const [randomSize, setRandomSize] = React.useState(false);
  const [responsive, setResponsive] = React.useState(true);

  return (
    <Stack direction="vertical" gap="l" width="100%">
      <Stack direction="horizontal" gap="m" wrap className={styles.controls}>
        <Field label="Encoded value" className={styles.control}>
          <Input value={value} onChange={(_event, data) => setValue(data.value)} />
        </Field>
        <Field label={`Size: ${size}px`} className={styles.control}>
          <Slider min={96} max={480} step={8} value={size} onChange={(_event, data) => setSize(data.value)} />
        </Field>
        <Field label={`Margin: ${marginSize} modules`} className={styles.control}>
          <Slider min={0} max={12} value={marginSize} onChange={(_event, data) => setMarginSize(data.value)} />
        </Field>
        <Field label={`Minimum version: ${minVersion}`} className={styles.control}>
          <Slider min={1} max={20} value={minVersion} onChange={(_event, data) => setMinVersion(data.value)} />
        </Field>
        <Field label="Error correction" className={styles.control}>
          <Dropdown value={level} selectedOptions={[level]} onOptionSelect={(_event, data) => setLevel(data.optionValue as QRCodeErrorCorrectionLevel)}>
            {LEVELS.map((option) => <Option key={option}>{option}</Option>)}
          </Dropdown>
        </Field>
        <Field label="Data modules" className={styles.control}>
          <Dropdown value={dataStyle} selectedOptions={[dataStyle]} onOptionSelect={(_event, data) => setDataStyle(data.optionValue as QRCodeDataModulesStyle)}>
            {DATA_STYLES.map((option) => <Option key={option}>{option}</Option>)}
          </Dropdown>
        </Field>
        <Field label="Outer finder" className={styles.control}>
          <Dropdown value={outerStyle} selectedOptions={[outerStyle]} onOptionSelect={(_event, data) => setOuterStyle(data.optionValue as QRCodeFinderPatternOuterStyle)}>
            {OUTER_STYLES.map((option) => <Option key={option}>{option}</Option>)}
          </Dropdown>
        </Field>
        <Field label="Inner finder" className={styles.control}>
          <Dropdown value={innerStyle} selectedOptions={[innerStyle]} onOptionSelect={(_event, data) => setInnerStyle(data.optionValue as QRCodeFinderPatternInnerStyle)}>
            {INNER_STYLES.map((option) => <Option key={option}>{option}</Option>)}
          </Dropdown>
        </Field>
        <Field label="Module color" className={styles.control}>
          <Input value={foreground} onChange={(_event, data) => setForeground(data.value)} />
        </Field>
        <Field label="Background" className={styles.control}>
          <Input value={background} onChange={(_event, data) => setBackground(data.value)} />
        </Field>
        <Switch checked={boostLevel} label="Boost correction" onChange={(_event, data) => setBoostLevel(data.checked)} />
        <Switch checked={gradient} label="Gradient" onChange={(_event, data) => setGradient(data.checked)} />
        <Switch checked={randomSize} label="Random module size" onChange={(_event, data) => setRandomSize(data.checked)} />
        <Switch checked={responsive} label="Responsive SVG" onChange={(_event, data) => setResponsive(data.checked)} />
      </Stack>

      <Stack direction="vertical" className={styles.previewCard}>
        <QRCode
          value={value}
          size={size}
          level={level}
          marginSize={marginSize}
          minVersion={minVersion}
          boostLevel={boostLevel}
          background={background}
          responsive={responsive}
          showActions
          gradient={gradient ? {
            type: 'linear',
            rotation: 35,
            stops: [
              { offset: '0%', color: foreground },
              { offset: '100%', color: '#6b2fb8' },
            ],
          } : undefined}
          dataModulesSettings={{ color: foreground, style: dataStyle, randomSize, size: 0.9, lineWidth: 0.65 }}
          finderPatternOuterSettings={{ color: foreground, style: outerStyle }}
          finderPatternInnerSettings={{ color: foreground, style: innerStyle }}
        />
      </Stack>
    </Stack>
  );
};
