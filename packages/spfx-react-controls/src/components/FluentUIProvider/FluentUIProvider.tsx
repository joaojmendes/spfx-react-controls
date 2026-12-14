import {
  IdPrefixProvider,
  Theme,
  webLightTheme,
} from "@fluentui/react-components";
import * as React from "react";
import { FluentProvider } from "@fluentui/react-components";

export interface IFluentUIProviderProps {
  theme: Theme;
  applicationName: string;
  targetDocument?: Document;
  applyStylesToPortals?: boolean;
  className?: string;
  styles?: React.CSSProperties;
  children: React.ReactNode;
}

const useStableId = (): string => {
  const ref = React.useRef<string>("");
  if (!ref.current) {
    ref.current = "fui-" + Math.random().toString(36).slice(2, 9);
  }
  return ref.current;
};

export const FluentUIProvider: React.FunctionComponent<
  IFluentUIProviderProps
> = (props: React.PropsWithChildren<IFluentUIProviderProps>) => {
  const defaultId = useStableId();
  const {
    theme = webLightTheme,
    applicationName = defaultId,
    targetDocument = document,
    applyStylesToPortals = true,
    className,
    styles,
    children,
  } = props;
  return (
    <IdPrefixProvider value={applicationName}>
      <FluentProvider
        theme={theme}
        applyStylesToPortals={applyStylesToPortals}
        targetDocument={targetDocument}
        className={className}
        style={styles}
      >
        {children}
      </FluentProvider>
    </IdPrefixProvider>
  );
};
