import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';

vi.mock('../../../../spfx/useSPFxTheme', () => ({
  useSPFxTheme: () => ({
    theme: webLightTheme,
    isDarkTheme: false,
    isTeamsContext: false,
  }),
}));

import { Actions } from '../../../PersonCard/Actions';
import { DetailsList, SelectionMode } from '../../../../DetailsList';
import type { IColumn } from '../../../../DetailsList/DetailsList.types';

interface IRow {
  id: string;
  displayName: string;
}

describe('CompanyDirectory Actions menu inside DetailsList', () => {
  it('opens the popover when clicking the more button in a row cell', async () => {
    const onActionClick = vi.fn();
    const person: any = {
      id: 'r1',
      displayName: 'Row User',
      mail: 'row@example.com',
      userPrincipalName: 'row@example.com',
    };

    const columns: IColumn<IRow>[] = [
      {
        key: 'displayName',
        name: 'Name',
        minWidth: 200,
        onRender: (row: IRow) => (
          <div style={{ position: 'relative', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{row.displayName}</span>
            </div>
            <Actions person={person} onActionClick={onActionClick} />
          </div>
        ),
      },
      {
        key: 'mail',
        name: 'Email',
        minWidth: 200,
        onRender: () => <span>mail</span>,
      },
    ];

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root: Root = createRoot(container);

    await act(async () => {
      root.render(
        <FluentProvider theme={webLightTheme}>
          <DetailsList<IRow>
            items={[{ id: 'r1', displayName: 'Row User' }]}
            columns={columns}
            selectionMode={SelectionMode.none}
          />
        </FluentProvider>
      );
    });

    const all = container.querySelectorAll('button');
    const trigger = Array.from(all).find((b) => b.getAttribute('aria-haspopup') === 'menu') ?? all[all.length - 1];
    expect(trigger).not.toBeNull();

    await act(async () => {
      trigger?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      trigger?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      trigger?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
      trigger?.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      trigger?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    const menuItems = document.querySelectorAll('[role="menuitem"]');
    expect(menuItems.length).toBeGreaterThan(0);

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
