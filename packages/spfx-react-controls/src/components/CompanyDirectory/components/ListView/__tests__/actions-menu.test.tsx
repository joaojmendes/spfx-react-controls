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

describe('CompanyDirectory Actions menu', () => {
  it('opens the popover with menu items, keeps the label and stops propagation', async () => {
    const onActionClick = vi.fn();
    const onCardClick = vi.fn();
    const person: any = {
      id: '1',
      displayName: 'Test User',
      mail: 'test@example.com',
      userPrincipalName: 'test@example.com',
      mobilePhone: '+351900000000',
    };

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root: Root = createRoot(container);

    await act(async () => {
      root.render(
        <FluentProvider theme={webLightTheme}>
          {/* Simulates the PersonCard wrapper whose click handler must not fire. */}
          <div data-testid="card" onClick={onCardClick}>
            <Actions person={person} onActionClick={onActionClick} />
          </div>
        </FluentProvider>
      );
    });

    const trigger = container.querySelector('button');
    expect(trigger).not.toBeNull();
    expect(trigger?.getAttribute('title')).toBeTruthy();

    await act(async () => {
      trigger?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    const menuItems = document.querySelectorAll('[role="menuitem"]');
    expect(menuItems.length).toBeGreaterThan(0);
    expect(onCardClick).not.toHaveBeenCalled();

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
