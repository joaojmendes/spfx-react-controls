import * as React from "react";
import { createRootCompat } from "./renderCompat";

import {
  Action,
  ExecuteAction,
  OpenUrlAction,
  ShowCardAction,
  SubmitAction,
  ToggleVisibilityAction,
} from "adaptivecards/lib/card-elements.js";
import { Button, FluentProvider, IdPrefixProvider, Theme } from "@fluentui/react-components";

import { ActionIconPlacement } from "adaptivecards/lib/enums.js";
import { CardObjectRegistry } from "adaptivecards/lib/registry.js";
import { generateUniqueId } from "adaptivecards";
import { hostCapabilitiesFluentUIThemeKey } from "./HostCapability";

export interface IActionButtonProps {
  text: string;
  className?: string;
  iconUrl?: string;
  iconPlacement?: ActionIconPlacement;
  iconSize?: number;
  actionClickHandler: (
    e:
      | React.MouseEvent<HTMLAnchorElement>
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLDivElement>
      | React.MouseEvent<HTMLSpanElement>
  ) => void;
  style: string;
  theme?: Theme;
}

const ActionButton = (props: IActionButtonProps): JSX.Element => {
  let control: JSX.Element;

  if (props.iconUrl) {
    // If an icon is provided, render a button with a compound layout.
    control = (
      <Button
        className={props.className}
        onClick={props.actionClickHandler}
        appearance="primary"
      >
        <div
          style={{
            display: "flex",
            flexDirection:
              props.iconPlacement === ActionIconPlacement.LeftOfTitle
                ? "row"
                : "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <img
            src={props.iconUrl}
            style={{
              width: props.iconSize,
              height: props.iconSize,
              flexShrink: 0,
              marginRight:
                props.iconPlacement === ActionIconPlacement.LeftOfTitle ? 4 : 0,
              marginBottom:
                props.iconPlacement !== ActionIconPlacement.LeftOfTitle ? 4 : 0,
            }}
            alt=""
          />
          <span>{props.text}</span>
        </div>
      </Button>
    );
  } else {
    // Render text-only buttons based on the style property.
    if (props.style.toLocaleLowerCase().trim() === "positive") {
      control = (
        <Button
          className={props.className}
          onClick={props.actionClickHandler}
          appearance="primary"
        >
          {props.text}
        </Button>
      );
    } else if (props.style.toLocaleLowerCase().trim() === "destructive") {
      control = (
        <Button
          className={props.className}
          onClick={props.actionClickHandler}
          appearance="primary"
        >
          {props.text}
        </Button>
      );
    } else {
      control = (
        <Button className={props.className} onClick={props.actionClickHandler}>
          {props.text}
        </Button>
      );
    }
  }

  return control;
};

const createActionDiv = (
  title: string,
  iconUrl: string,
  baseCssClass: string,
  iconPlacement: string | ActionIconPlacement,
  iconSize: number,
  actionClickHandler: (
    e:
      | React.MouseEvent<HTMLAnchorElement>
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLDivElement>
      | React.MouseEvent<HTMLSpanElement>
  ) => void,
  style: string,
  theme?: Theme
): HTMLDivElement => {
  const div = document.createElement("div");
  div.className = "fluentUI";

  const root = createRootCompat(div);
  root.render(
    <IdPrefixProvider value={generateUniqueId()}>
    <FluentProvider theme={theme}>
    <ActionButton
      text={title}
      className={baseCssClass}
      iconUrl={iconUrl}
      iconPlacement={iconPlacement as ActionIconPlacement}
      iconSize={iconSize}
      actionClickHandler={
        actionClickHandler as (
          e:
            | React.MouseEvent<HTMLAnchorElement>
            | React.MouseEvent<HTMLButtonElement>
            | React.MouseEvent<HTMLDivElement>
            | React.MouseEvent<HTMLSpanElement>
        ) => void
      }
      style={style}
      theme={theme}
    />
    </FluentProvider>
    </IdPrefixProvider>
  );

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const removed of Array.from(mutation.removedNodes)) {
        if (removed === div || div.contains(removed as Node)) {
          root.unmount();
          observer.disconnect();
          return;
        }
      }
    }
  });
  if (div.parentNode) {
    observer.observe(div.parentNode, { childList: true });
  } else {
    // Defer observation until div is attached to the DOM
    const attachObserver = new MutationObserver(() => {
      if (div.parentNode) {
        observer.observe(div.parentNode, { childList: true });
        attachObserver.disconnect();
      }
    });
    attachObserver.observe(document.body, { childList: true, subtree: true });
  }

  return div;
};

export class FluentUIExecuteAction extends ExecuteAction {
  protected updateCssClasses(): void {
    // no-op;
  }

  private actionClickHandler = (
    e:
      | React.MouseEvent<HTMLAnchorElement>
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLDivElement>
      | React.MouseEvent<HTMLSpanElement>
  ): void => {
    e.stopPropagation();
    e.preventDefault();
    this.execute();
  };

  public render(baseCssClass?: string): void {
    const theme: Theme = this.hostConfig.hostCapabilities.getCustomProperty(
      hostCapabilitiesFluentUIThemeKey
    );
    const actionsConfig = this.parent?.hostConfig?.actions ?? {
      iconPlacement: "left",
      iconSize: 24,
    };
    this._renderedElement = createActionDiv(
      this.title ?? "",
      this.iconUrl || "",
      baseCssClass || "",
      actionsConfig.iconPlacement as ActionIconPlacement,
      actionsConfig.iconSize,
      this.actionClickHandler,
      this.style,
      theme
    );
  }
}

export class FluentUIOpenUrlAction extends OpenUrlAction {
  protected updateCssClasses(): void {
    // no-op;
  }

  private actionClickHandler = (
    e:
      | React.MouseEvent<HTMLAnchorElement>
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLDivElement>
      | React.MouseEvent<HTMLSpanElement>
  ): void => {
    e.stopPropagation();
    e.preventDefault();
    this.execute();
  };

  public render(baseCssClass?: string): void {
    const theme: Theme = this.hostConfig.hostCapabilities.getCustomProperty(
      hostCapabilitiesFluentUIThemeKey
    );
    const actionsConfig = this.parent?.hostConfig?.actions ?? {
      iconPlacement: "left",
      iconSize: 24,
    };
    this._renderedElement = createActionDiv(
      this.title ?? "",
      this.iconUrl || "",
      baseCssClass || "",
      actionsConfig.iconPlacement as ActionIconPlacement,
      actionsConfig.iconSize,
      this.actionClickHandler,
      this.style,
      theme
    );
  }
}

export class FluentUIShowCardAction extends ShowCardAction {
  protected updateCssClasses(): void {
    if (this.renderedElement) {
      // Work around for isolatedModules and ambient const enums
      const isExpanded = (this.state as any) === 1; // ActionButtonState.Expanded = 1
      this.renderedElement.setAttribute(
        "aria-expanded",
        isExpanded.toString()
      );
    }
  }

  private actionClickHandler = (
    e:
      | React.MouseEvent<HTMLAnchorElement>
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLDivElement>
      | React.MouseEvent<HTMLSpanElement>
  ): void => {
    e.stopPropagation();
    e.preventDefault();
    this.execute();
  };

  public render(_baseCssClass?: string): void {
    // const theme: Theme = this.hostConfig.hostCapabilities.getCustomProperty(
    //   hostCapabilitiesFluentUIThemeKey
    // );
    const actionsConfig = this.parent?.hostConfig?.actions ?? {
      iconPlacement: "left",
      iconSize: 24,
    };
    this._renderedElement = createActionDiv(
      this.title || "Default Title",
      this.iconUrl || "",
      this.iconUrl ?? "",
      actionsConfig.iconPlacement as ActionIconPlacement,
      actionsConfig.iconSize,
      this.actionClickHandler,
      this.style
    );
  }
}

export class FluentUISubmitAction extends SubmitAction {
  protected updateCssClasses(): void {
    // no-op;
  }

  private actionClickHandler = (
    e:
      | React.MouseEvent<HTMLAnchorElement>
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLDivElement>
      | React.MouseEvent<HTMLSpanElement>
  ): void => {
    e.stopPropagation();
    e.preventDefault();
    this.execute();
  };

  public render(baseCssClass?: string): void {
    const theme: Theme = this.hostConfig.hostCapabilities.getCustomProperty(
      hostCapabilitiesFluentUIThemeKey
    );
    const actionsConfig = this.parent?.hostConfig?.actions ?? {
      iconPlacement: "left",
      iconSize: 24,
    };
    this._renderedElement = createActionDiv(
      this.title ?? "",
      this.iconUrl ?? "",
      baseCssClass || "",
      actionsConfig.iconPlacement as ActionIconPlacement,
      actionsConfig.iconSize,
      this.actionClickHandler,
      this.style,
      theme
    );
  }
}

export class FluentUIToggleVisibilityAction extends ToggleVisibilityAction {
  protected updateCssClasses(): void {
    if (this.renderedElement) {
      // Work around for isolatedModules and ambient const enums
      const isExpanded = (this.state as any) === 1; // ActionButtonState.Expanded = 1
      this.renderedElement.setAttribute(
        "aria-expanded",
        isExpanded.toString()
      );
    }
  }

  private actionClickHandler = (
    e:
      | React.MouseEvent<HTMLAnchorElement>
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLDivElement>
      | React.MouseEvent<HTMLSpanElement>
  ): void => {
    e.stopPropagation();
    e.preventDefault();
    this.execute();
  };

  public render(baseCssClass?: string): void {
    const theme: Theme = this.hostConfig.hostCapabilities.getCustomProperty(
      hostCapabilitiesFluentUIThemeKey
    );
    const actionsConfig = this.parent?.hostConfig?.actions ?? {
      iconPlacement: "left",
      iconSize: 24,
    };
    this._renderedElement = createActionDiv(
      this.title ?? "",
      this.iconUrl ?? "",
      baseCssClass || "",
      actionsConfig.iconPlacement as ActionIconPlacement,
      actionsConfig.iconSize,
      this.actionClickHandler,
      this.style,
      theme
    );
  }
}

export function registerFluentUIActions(
  registry: CardObjectRegistry<Action>
): void {
  // In Fluent UI v9, icon initialization is not required.
  registry.register("Action.Submit", FluentUISubmitAction);
  registry.register("Action.OpenUrl", FluentUIOpenUrlAction);
  registry.register("Action.ShowCard", FluentUIShowCardAction);
  registry.register("Action.ToggleVisibility", FluentUIToggleVisibilityAction);
  registry.register("Action.Execute", FluentUIExecuteAction);
}
