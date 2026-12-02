// @vitest-environment happy-dom

import * as React from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HeatMap } from './HeatMap';
import type { HeatMapDay } from './HeatMap.types';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const startDate = new Date(2026, 0, 4);
const endDate = new Date(2026, 0, 10);
const values = [
  { date: '2026/1/4', count: 1, content: 'One contribution' },
  { date: '2026/1/6', count: 8, content: 'Eight contributions' },
];

let root: Root | undefined;

afterEach(async () => {
  if (root) {
    await React.act(async () => root?.unmount());
    root = undefined;
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function render(element: React.ReactElement): Promise<HTMLElement> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return host;
}

describe('HeatMap', () => {
  it('renders an accessible SVG, labels, legend, and normalized day cells', async () => {
    const ref = React.createRef<SVGSVGElement>();
    const host = await render(
      <HeatMap
        ref={ref}
        value={values}
        startDate={startDate}
        endDate={endDate}
        width={320}
        showTooltip={false}
        ariaLabel="Contribution calendar"
      />,
    );
    const svg = host.querySelector<SVGSVGElement>('svg[data-heatmap="true"]');

    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Contribution calendar');
    expect(ref.current).toBe(svg);
    expect(host.querySelectorAll('[data-heatmap-day]')).toHaveLength(7);
    expect(host.querySelector('[data-heatmap-day="2026/1/6"]')?.getAttribute('data-count')).toBe('8');
    expect(host.querySelector('[data-heatmap-week-labels="true"]')).not.toBeNull();
    expect(host.querySelector('[data-heatmap-month-labels="true"]')).not.toBeNull();
    expect(host.querySelector('[data-heatmap-legend="true"]')).not.toBeNull();
  });

  it('supports custom palettes, native rectangle props, and composed renderers', async () => {
    const host = await render(
      <HeatMap
        value={values}
        startDate={startDate}
        endDate={endDate}
        width={240}
        showTooltip={false}
        panelColors={{ 0: '#eeeeee', 5: '#5b9bd5', 10: '#003e73' }}
        rectProps={{ rx: 3, opacity: 0.9 }}
        legendProps={{ rx: 2 }}
        rectRender={(props) => <rect {...props} data-custom-day="true" />}
        legendRender={(props) => <rect {...props} data-custom-legend="true" />}
        svgProps={{ id: 'composed-heat-map' }}
      />,
    );

    expect(host.querySelector('#composed-heat-map')).not.toBeNull();
    expect(host.querySelectorAll('[data-custom-day="true"]')).toHaveLength(7);
    expect(host.querySelector('[data-heatmap-day="2026/1/4"]')?.getAttribute('fill')).toBe('#5b9bd5');
    expect(host.querySelector('[data-heatmap-day="2026/1/6"]')?.getAttribute('fill')).toBe('#003e73');
    expect(host.querySelector('[data-custom-day="true"]')?.getAttribute('rx')).toBe('3');
    expect(host.querySelectorAll('[data-custom-legend="true"]')).toHaveLength(3);
  });

  it('hides optional labels and legend while retaining a fixed range', async () => {
    const host = await render(
      <HeatMap
        value={values}
        startDate={startDate}
        endDate={new Date(2026, 11, 31)}
        width={180}
        weekLabels={false}
        monthLabels={false}
        legendCellSize={0}
        showTooltip={false}
      />,
    );
    const svg = host.querySelector<SVGSVGElement>('svg');

    expect(Number(svg?.getAttribute('width'))).toBeGreaterThan(180);
    expect(host.querySelector('[data-heatmap-week-labels]')).toBeNull();
    expect(host.querySelector('[data-heatmap-month-labels]')).toBeNull();
    expect(host.querySelector('[data-heatmap-legend]')).toBeNull();
  });

  it('activates interactive days with click, Enter, and Space', async () => {
    const onDayClick = vi.fn<(day: HeatMapDay) => void>();
    const onDayActivate = vi.fn<(day: HeatMapDay) => void>();
    const host = await render(
      <HeatMap
        value={values}
        startDate={startDate}
        endDate={endDate}
        width={240}
        showTooltip={false}
        onDayClick={onDayClick}
        onDayActivate={onDayActivate}
      />,
    );
    const day = host.querySelector<SVGRectElement>('[data-heatmap-day="2026/1/6"]');
    if (!day) throw new Error('Interactive heat map day not found');

    await React.act(async () => {
      day.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await React.act(async () => {
      day.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      day.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    });

    expect(day.getAttribute('role')).toBe('button');
    expect(day.getAttribute('tabindex')).toBe('0');
    day.focus();
    expect(window.getComputedStyle(day).outlineStyle).toBe('none');
    expect(onDayClick).toHaveBeenCalledTimes(1);
    expect(onDayActivate).toHaveBeenCalledTimes(3);
    expect(onDayActivate.mock.calls.every(([activatedDay]) => activatedDay.date === '2026/1/6')).toBe(true);
  });
});
