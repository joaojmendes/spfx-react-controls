import { createTheme, type IPartialTheme } from '@fluentui/react';
import type { Theme } from '@fluentui/react-components';
import { createV9Theme } from '@fluentui/react-migration-v8-v9';

export function resolveSharePointTheme(
  themeV2?: Theme,
  legacyTheme?: IPartialTheme,
): Theme {
  if (themeV2) {
    return themeV2;
  }

  return createV9Theme(createTheme(legacyTheme ?? {}));
}
