import * as React from "react";
import {
  ThemeProvider,
  type BaseComponentContext,
  type ThemeChangedEventArgs,
} from "@microsoft/sp-component-base";
import type { ISPEventObserver } from "@microsoft/sp-core-library";
import type { Theme } from "@fluentui/react-components";
import { FluentUIProvider } from "../components/FluentUIProvider/FluentUIProvider";
import type { ILibraryStrings } from "../localization/ILibraryStrings";
import { SPFxContext } from "./SPFxContext";
import {
  SPFxThemeContext,
  type ISPFxThemeContextValue,
} from "./SPFxThemeContext";
import {
  SPFxCultureContext,
  type ISPFxCultureContextValue,
} from "./SPFxCultureContext";
import { resolveSharePointTheme } from "./resolveSharePointTheme";
import { resolveSPFxCulture } from "./resolveSPFxCulture";
import { LocalizationProvider } from "../localization/LocalizationProvider";

export interface ISPFxControlsProviderProps {
  /**
   * The SPFx component context from your web part, extension, form customizer, etc.
   * This is the only context the library needs — there are no adapters or
   * intermediate abstractions.
   */
  context: BaseComponentContext;

  /**
   * Explicit Fluent UI 9 theme override. When omitted, the provider consumes
   * the scoped SPFx ThemeProvider and resolves its v9 or legacy v8 theme.
   */
  theme?: Theme;

  /**
   * Application name used to prefix Fluent UI generated IDs (unique per web part instance).
   * Defaults to the web part's component ID when available.
   */
  applicationName?: string;

  /** Apply Fluent styles to React portals (dialogs, drawers, popups). Default: `true`. */
  applyStylesToPortals?: boolean;

  /**
   * Explicit locale override (e.g. `'pt-PT'`). When omitted, the provider
   * follows `context.pageContext.cultureInfo.currentUICultureName` — the same
   * UI language SharePoint itself uses.
   */
  locale?: string;

  /**
   * String overrides applied on top of the resolved locale bundle.
   * Highest priority in the merge chain.
   */
  localizationOverrides?: Partial<ILibraryStrings>;

  children?: React.ReactNode;
}

interface ISPFxContextWithTeamsSdk extends BaseComponentContext {
  readonly sdks?: {
    readonly microsoftTeams?: unknown;
  };
}

function readTheme(
  themeProvider: ThemeProvider,
): Pick<ISPFxThemeContextValue, "theme" | "isDarkTheme"> {
  const legacyTheme = themeProvider.tryGetTheme();
  return {
    theme: resolveSharePointTheme(themeProvider.tryGetThemeV2(), legacyTheme),
    isDarkTheme: Boolean(legacyTheme?.isInverted),
  };
}

function createThemeObserver(context: BaseComponentContext): ISPEventObserver {
  let disposed = false;

  return {
    instanceId: context.instanceId,
    componentId: context.manifest.id,
    get isDisposed(): boolean {
      return disposed || context.isDisposed;
    },
    dispose: (): void => {
      disposed = true;
    },
  };
}

/**
 * The root provider for `@spteck/spfx-react-controls`.
 *
 * Wrap your web part's React tree once with this provider, passing the SPFx
 * context. Every control below it reads the context automatically through
 * `useSPFxContext()`.
 *
 * @example
 * ```tsx
 * import * as ReactDom from 'react-dom';
 * import { SPFxControlsProvider, UserCard } from '@spteck/spfx-react-controls';
 *
 * public render(): void {
 *   const root = ReactDom.createRoot(this.domElement); // React 18 root API
 *   root.render(
 *     <SPFxControlsProvider context={this.context}>
 *       <UserCard userId={this.context.pageContext.user.loginName} />
 *     </SPFxControlsProvider>
 *   );
 * }
 * ```
 */
export const SPFxControlsProvider: React.FunctionComponent<
  React.PropsWithChildren<ISPFxControlsProviderProps>
> = (props: React.PropsWithChildren<ISPFxControlsProviderProps>) => {
  const {
    context,
    theme,
    applicationName,
    applyStylesToPortals = true,
    locale,
    localizationOverrides,
    children,
  } = props;

  const themeProvider = React.useMemo<ThemeProvider>(
    () => context.serviceScope.consume(ThemeProvider.serviceKey),
    [context],
  );
  const [detectedTheme, setDetectedTheme] = React.useState<
    Pick<ISPFxThemeContextValue, "theme" | "isDarkTheme">
  >(() => readTheme(themeProvider));

  React.useEffect(() => {
    const observer = createThemeObserver(context);
    const handleThemeChanged = (args: ThemeChangedEventArgs): void => {
      setDetectedTheme({
        theme: resolveSharePointTheme(args.themeV2, args.theme),
        isDarkTheme: Boolean(args.theme?.isInverted),
      });
    };

    setDetectedTheme(readTheme(themeProvider));
    themeProvider.themeChangedEvent.add(observer, handleThemeChanged);

    return () => {
      themeProvider.themeChangedEvent.remove(observer, handleThemeChanged);
      observer.dispose();
    };
  }, [context, themeProvider]);

  const themeContextValue = React.useMemo<ISPFxThemeContextValue>(
    () => ({
      theme: theme ?? detectedTheme.theme,
      isDarkTheme: detectedTheme.isDarkTheme,
      isTeamsContext: Boolean(
        (context as ISPFxContextWithTeamsSdk).sdks?.microsoftTeams,
      ),
    }),
    [context, detectedTheme, theme],
  );

  const resolvedApplicationName = React.useMemo<string>(() => {
    const base = applicationName ?? context.manifest.id;
    // Fluent UI uses this prefix to build CSS class selectors. Internally,
    // `useFluentProviderThemeStyleTag` calls
    // `targetDocument.querySelectorAll(`.${fluentProviderClassNames.root}.${styleTagId}`)`,
    // where `styleTagId = `${idPrefix}${prefix}${escapedId}`. A CSS class
    // selector cannot start with an unescaped digit, so when the prefix starts
    // with a digit (common for SPFx manifest GUIDs, e.g. "077153d0-..."), the
    // querySelectorAll call throws a SyntaxError. Prefix with a letter-safe
    // token in that case to keep the generated selector valid.
    return base && /^[0-9]/.test(base) ? `spfx-${base}` : base;
  }, [applicationName, context]);

  // Resolve the SharePoint UI language exactly like first-party web parts do:
  // an explicit `locale` prop wins, otherwise follow the page context culture.
  const cultureContextValue = React.useMemo<ISPFxCultureContextValue>(
    () => resolveSPFxCulture(context.pageContext?.cultureInfo, locale),
    [context, locale],
  );

  return (
    <SPFxContext.Provider value={context}>
      <SPFxCultureContext.Provider value={cultureContextValue}>
        <SPFxThemeContext.Provider value={themeContextValue}>
          <FluentUIProvider
            theme={themeContextValue.theme}
            applicationName={resolvedApplicationName}
            applyStylesToPortals={applyStylesToPortals}
          >
            <LocalizationProvider
              locale={cultureContextValue.locale}
              overrides={localizationOverrides}
            >
              {children}
            </LocalizationProvider>
          </FluentUIProvider>
        </SPFxThemeContext.Provider>
      </SPFxCultureContext.Provider>
    </SPFxContext.Provider>
  );
};
