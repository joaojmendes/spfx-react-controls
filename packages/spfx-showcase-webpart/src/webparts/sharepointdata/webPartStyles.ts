import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

/**
 * Root class applied to the web part DOM element.
 *
 * The web part class is not a React component, so it cannot use the
 * `useMemo`-based style hooks used by the React tree. A module-level
 * `css()` call keeps the styling consistent with the rest of the package
 * (Emotion, no CSS modules) while remaining a stable, single class name.
 *
 * The `--bodyText` / `--link` / `--linkHovered` custom properties are written
 * by the web part from the legacy SPFx theme (`IReadonlyTheme.semanticColors`)
 * so classic SharePoint markup rendered inside the web part keeps inheriting
 * the page theme. Fluent UI 9 tokens are used as fallbacks.
 */
export const webPartRootClass: string = css({
  boxSizing: 'border-box',
  width: '100%',
  overflow: 'hidden',
  padding: '1em',
  color: `var(--bodyText, ${tokens.colorNeutralForeground1})`,
  '& a': {
    color: `var(--link, ${tokens.colorBrandForegroundLink})`,
  },
  '& a:hover': {
    color: `var(--linkHovered, ${tokens.colorBrandForegroundLinkHover})`,
  },
});
