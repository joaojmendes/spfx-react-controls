import React from 'react';
import { Button, Card, Field, Slider, Switch, tokens } from '@fluentui/react-components';
import { DeleteRegular, AddRegular } from '@fluentui/react-icons';
import {
  FlexibleLayout,
  findFreeRect,
  type IFlexibleLayoutItem,
} from '@spteck/spfx-react-controls/flexible-layout';

interface IWidgetData {
  title: string;
  accent: string;
  body: string;
}

const initialItems: IFlexibleLayoutItem<IWidgetData>[] = [
  {
    id: 'hero',
    geometry: { x: 0, y: 0, width: 12, height: 4 },
    data: { title: 'Hero banner', accent: tokens.colorPaletteBlueBackground2, body: 'Full-width intro widget.' },
  },
  {
    id: 'stats',
    geometry: { x: 0, y: 4, width: 6, height: 5 },
    data: { title: 'Statistics', accent: tokens.colorPaletteTealBackground2, body: 'Half-width metrics widget.' },
    constraints: { minWidth: 3 },
  },
  {
    id: 'calendar',
    geometry: { x: 6, y: 4, width: 6, height: 5 },
    data: { title: 'Calendar', accent: tokens.colorPaletteBerryBackground2, body: 'Half-width agenda widget.' },
  },
  {
    id: 'tasks',
    geometry: { x: 0, y: 9, width: 4, height: 6 },
    data: { title: 'My tasks', accent: tokens.colorPaletteForestBackground2, body: 'Narrow task list widget.' },
    constraints: { maxWidth: 8 },
  },
  {
    id: 'news',
    geometry: { x: 4, y: 9, width: 8, height: 6 },
    data: { title: 'News feed', accent: tokens.colorPalettePeachBackground2, body: 'Wide news feed widget.' },
  },
];

const cloneItems = (): IFlexibleLayoutItem<IWidgetData>[] =>
  initialItems.map((item) => ({ ...item, geometry: { ...item.geometry } }));

export const FlexibleLayoutEditableSample: React.FC = () => {
  const [items, setItems] = React.useState<IFlexibleLayoutItem<IWidgetData>[]>(cloneItems);
  const [editMode, setEditMode] = React.useState(true);
  const [selectedItemId, setSelectedItemId] = React.useState<string | undefined>('stats');
  // Configurable canvas spacing: one shared gap plus optional per-axis overrides.
  const [gap, setGap] = React.useState(12);
  const [useSeparateGaps, setUseSeparateGaps] = React.useState(false);
  const [rowGap, setRowGap] = React.useState(12);
  const [columnGap, setColumnGap] = React.useState(12);
  // Mirrors the canvas to exercise RTL placement and mirrored gesture math.
  const [rtl, setRtl] = React.useState(false);

  const addItem = (): void => {
    const geometry = findFreeRect(4, 4, undefined, { columns: 12, rowHeight: 40, gap, rowGap: gap, columnGap: gap }, items);
    if (!geometry) return;
    const id = `widget-${Date.now()}`;
    setItems((current) => [
      ...current,
      {
        id,
        geometry,
        data: { title: 'New widget', accent: tokens.colorPaletteLavenderBackground2, body: 'Added via first-free-rectangle placement.' },
      },
    ]);
    setSelectedItemId(id);
  };

  const removeItem = (id: string): void => {
    setItems((current) => current.filter((item) => item.id !== id));
    setSelectedItemId((current) => (current === id ? undefined : current));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalM }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM }}>
        <Switch
          checked={editMode}
          onChange={(_, data) => {
            setEditMode(data.checked);
            if (!data.checked) setSelectedItemId(undefined);
          }}
          label="Edit mode"
        />
        <Button size="small" icon={<AddRegular />} onClick={addItem} disabled={!editMode}>
          Add widget
        </Button>
        <Button size="small" onClick={() => setItems(cloneItems())}>
          Reset layout
        </Button>
        <Switch checked={rtl} onChange={(_, data) => setRtl(data.checked)} label="RTL canvas" />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: tokens.spacingHorizontalL }}>
        <Field label={useSeparateGaps ? undefined : `Spacing: ${gap}px`} className="fl-gap-field">
          <Slider
            min={0}
            max={32}
            step={2}
            value={useSeparateGaps ? 0 : gap}
            disabled={useSeparateGaps}
            onChange={(_, data) => setGap(data.value)}
          />
        </Field>
        <Switch
          checked={useSeparateGaps}
          onChange={(_, data) => setUseSeparateGaps(data.checked)}
          label="Separate row / column gap"
        />
        {useSeparateGaps && (
          <>
            <Field label={`Row gap: ${rowGap}px`}>
              <Slider min={0} max={32} step={2} value={rowGap} onChange={(_, data) => setRowGap(data.value)} />
            </Field>
            <Field label={`Column gap: ${columnGap}px`}>
              <Slider min={0} max={32} step={2} value={columnGap} onChange={(_, data) => setColumnGap(data.value)} />
            </Field>
          </>
        )}
      </div>

      <div dir={rtl ? 'rtl' : 'ltr'}>
        <FlexibleLayout<IWidgetData>
        items={items}
        grid={{ gap, rowGap: useSeparateGaps ? rowGap : gap, columnGap: useSeparateGaps ? columnGap : gap }}
        editMode={editMode}
        selectedItemId={editMode ? selectedItemId : undefined}
        onSelectionChange={setSelectedItemId}
        onLayoutChange={(next) => setItems([...next])}
        renderItem={(item) => (
          <Card
            style={{
              height: '100%',
              background: item.data.accent,
              overflow: 'auto',
            }}
          >
            <strong>{item.data.title}</strong>
            <div style={{ marginTop: tokens.spacingVerticalXS, fontSize: tokens.fontSizeBase200 }}>
              {item.data.body}
            </div>
            <div style={{ marginTop: tokens.spacingVerticalXS, fontSize: tokens.fontSizeBase200, opacity: 0.7 }}>
              {item.id} · col {item.geometry.x + 1}, row {item.geometry.y + 1} · {item.geometry.width}×
              {item.geometry.height}
            </div>
          </Card>
        )}
        renderItemActions={(item) => (
          <Button
            appearance="subtle"
            size="small"
            icon={<DeleteRegular />}
            aria-label={`Remove ${item.id}`}
            onClick={() => removeItem(item.id)}
          />
        )}
        />
      </div>
    </div>
  );
};