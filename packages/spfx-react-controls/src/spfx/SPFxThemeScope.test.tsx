// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { webDarkTheme, webLightTheme } from '@fluentui/react-components';
import { expect, it } from 'vitest';
import { SPFxThemeContext } from './SPFxThemeContext';
import { SPFxThemeScope } from './SPFxThemeScope';
import { useSPFxTheme } from './useSPFxTheme';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('changes the theme only inside the scope', async () => {
  const seen: Record<string, ReturnType<typeof useSPFxTheme>> = {};
  const Probe: React.FC<{ name: string }> = ({ name }) => {
    seen[name] = useSPFxTheme();
    return null;
  };
  const root = createRoot(document.createElement('div'));
  await React.act(async () =>
    root.render(
      <SPFxThemeContext.Provider value={{ theme: webLightTheme, isDarkTheme: false, isTeamsContext: true }}>
        <Probe name="outside" />
        <SPFxThemeScope theme={webDarkTheme} isDarkTheme>
          <Probe name="inside" />
        </SPFxThemeScope>
      </SPFxThemeContext.Provider>,
    ),
  );

  expect(seen.outside).toMatchObject({ theme: webLightTheme, isDarkTheme: false });
  expect(seen.inside).toEqual({ theme: webDarkTheme, isDarkTheme: true, isTeamsContext: true });
  await React.act(async () => root.unmount());
});
