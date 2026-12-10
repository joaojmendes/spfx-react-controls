import { useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@fluentui/react-components';
import { Dashboard, Stack, TypographyControl, type IDashboardCard } from '@spteck/spfx-react-controls';
import { useSearchParams } from 'react-router-dom';
import { useWebTheme } from '../../providers/WebThemeContext';

function CounterWidget({ id }: { id: string }) {
  const [count, setCount] = useState(0);
  return <Button onClick={() => setCount((value) => value + 1)}>{id} count {count}</Button>;
}

const cards: IDashboardCard[] = [
  { id: 'a', spanCols: 1, spanRows: 1 },
  { id: 'b', spanCols: 1, spanRows: 3 },
  { id: 'c', spanCols: 2, spanRows: 2 },
  { id: 'd', spanCols: 1, spanRows: 2 },
  { id: 'e', spanCols: 1, spanRows: 1 },
].map(({ id, spanCols, spanRows }) => ({
  id,
  cardTitle: id,
  content: <CounterWidget id={id} />,
  defaultSpan: { spanCols, spanRows },
}));

export function DashboardE2EPage() {
  const [params] = useSearchParams();
  const smart = params.get('mode') !== 'classic';
  const nested = params.has('nested');
  const [width, setWidth] = useState(0);
  const gridHost = useRef<HTMLDivElement>(null);
  const { theme } = useWebTheme();

  useLayoutEffect(() => {
    const element = gridHost.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Stack direction="vertical" gap="s" width="100%" data-testid="dashboard-fixture">
      <TypographyControl fontSize="l">Dashboard E2E harness</TypographyControl>
      <Stack
        data-testid="dashboard-outer-scroll"
        tabIndex={nested ? 0 : undefined}
        aria-label={nested ? 'Outer dashboard scroll area' : undefined}
        style={nested ? { maxHeight: '65vh', overflowY: 'auto' } : undefined}
      >
        <Stack
          data-testid="dashboard-inner-scroll"
          tabIndex={nested ? 0 : undefined}
          aria-label={nested ? 'Inner dashboard scroll area' : undefined}
          style={nested ? { height: '50vh', flexShrink: 0, overflowY: 'auto' } : undefined}
        >
          <Stack ref={gridHost} width="100%">
            {width > 0 && (
              <Dashboard
                key={smart ? 'smart' : 'classic'}
                cards={cards}
                theme={theme}
                containerWidth={width}
                containerHeight="auto"
                minColumnWidth={300}
                rowHeight={112}
                maxSpanRows={3}
                enableSmartPacking={smart}
                enableDragAndDrop
                enableCache
                cacheKeyPrefix={smart ? 'dashboard-e2e-smart' : 'dashboard-e2e-classic'}
              />
            )}
          </Stack>
        </Stack>
        {nested && (
          <Stack style={{ minHeight: '55vh', flexShrink: 0 }}>
            <TypographyControl>After dashboard</TypographyControl>
          </Stack>
        )}
      </Stack>
    </Stack>
  );
}
