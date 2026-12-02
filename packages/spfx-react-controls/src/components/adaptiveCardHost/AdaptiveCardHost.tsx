import {
  Action,
  AdaptiveCard,
  CardElement,
  CardObjectRegistry,
  ExecuteAction,
  GlobalRegistry,
  OpenUrlAction,
  SerializationContext,
  SubmitAction,
} from "adaptivecards";
import {
  FluentProvider,
  IdPrefixProvider,
  Theme,
  teamsDarkTheme,
  teamsHighContrastTheme,
  teamsLightTheme,
  webLightTheme,
} from "@fluentui/react-components";
import {
  initProcessMarkdown,
  injectContextProperty,
} from "./AdaptiveCardHost.Utilities";
import { registerFluentUIActions, registerFluentUIElements } from "./fluentUI";
import { useCallback, useEffect, useRef } from "react";
import { useLogging } from "../../hooks/useLogging";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";

import { AdaptiveCardHostThemeType } from "./models/AdaptiveCardHostThemeType";
 
import { IAdaptiveCardHostActionResult } from "./models/IAdaptiveCardHostActionResult";
import { IAdaptiveCardHostProps } from "./IAdaptiveCardHostProps";
import { Template } from "adaptivecards-templating";
import { initializeAdaptiveCardHost } from "./AdaptiveCardHost.HostConfig";


const getTheme = (themeType: AdaptiveCardHostThemeType): Theme => {
  switch (themeType) {
    case AdaptiveCardHostThemeType.SharePoint:
      return webLightTheme;
    case AdaptiveCardHostThemeType.Teams:
      return teamsLightTheme;
    case AdaptiveCardHostThemeType.TeamsDark:
      return teamsDarkTheme;
    case AdaptiveCardHostThemeType.TeamsHighContrast:
      return teamsHighContrastTheme;
    default:
      return webLightTheme;
  }
};

export const AdaptiveCardHost = (
  props: IAdaptiveCardHostProps
): JSX.Element => {
  const renderElementRef = useRef<HTMLDivElement>(null);
  const { log, error: logError, LogLevel } = useLogging();
  const commonStrings = useCommonStrings();
  const adaptiveCardInstanceRef = useRef<AdaptiveCard | null>(null);
  const serializationContextInstanceRef = useRef<SerializationContext | null>(
    null
  );
  const fluentUIThemeInstanceRef = useRef<Theme | null>(null);

  // Init Process Markdown
  useEffect(() => {
    initProcessMarkdown((message, err) => logError(message, err));
  }, []);

  // create the instance of AdaptiveCard & SerializationContext
  useEffect(() => {
    adaptiveCardInstanceRef.current = null;
    adaptiveCardInstanceRef.current = new AdaptiveCard();
    serializationContextInstanceRef.current = new SerializationContext();
  }, [props]);

  // create executeAction
  const invokeAction = useCallback(
    (action: Action) => {
      if (props.onInvokeAction) {
        let actionResult: IAdaptiveCardHostActionResult = {
          type: "",
          title: "",
        };
        const type = action.getJsonTypeName();
        switch (type) {
          case OpenUrlAction.JsonTypeName:
            {
              const openUrlAction = action as OpenUrlAction;
              actionResult = {
                type: type,
                title: openUrlAction.title,
                url: openUrlAction.url,
              };
            }
            break;
          case SubmitAction.JsonTypeName:
            {
              const submitAction = action as SubmitAction;
              actionResult = {
                type: type,
                title: submitAction.title,
                data: submitAction.data,
              };
            }
            break;
          case ExecuteAction.JsonTypeName:
            {
              const executeAction = action as ExecuteAction;
              actionResult = {
                type: type,
                title: executeAction.title,
                data: executeAction.data,
                verb: executeAction.verb,
              };
            }
            break;
          default:
            actionResult = {
              type: type,
              title: commonStrings.unknownAction,
            };
            break;
        }

        props.onInvokeAction(actionResult);
      }
    },
    [commonStrings.unknownAction, props.onInvokeAction]
  );
  // *****

  // set hostConfig
  useEffect(() => {
    // set the input Fluent UI Theme
    let inputFluentUITheme: Theme;
    let inputThemeType = props.themeType;
    fluentUIThemeInstanceRef.current = null;

    if (!inputThemeType) {
      inputThemeType = AdaptiveCardHostThemeType.SharePoint;
    }

   
    if (props.theme) {
      inputFluentUITheme = props.theme;
    } else {
      inputFluentUITheme = getTheme(inputThemeType);
    }

    const hostConfigResult = initializeAdaptiveCardHost(
      inputThemeType,
      inputFluentUITheme
    );
    const currentHostConfig = hostConfigResult.hostConfig;
    log('hostconfig:', LogLevel.Info, currentHostConfig);
    fluentUIThemeInstanceRef.current = inputFluentUITheme;
    if (adaptiveCardInstanceRef.current) {
      adaptiveCardInstanceRef.current.hostConfig = hostConfigResult.hostConfig;
    }

    if (props.onUpdateHostCapabilities) {
      props.onUpdateHostCapabilities(currentHostConfig.hostCapabilities);
    }
  }, [props]);

  // set invokeAction
  useEffect(() => {
    if (adaptiveCardInstanceRef.current) {
      adaptiveCardInstanceRef.current.onExecuteAction = invokeAction;
    }
  }, [props, invokeAction]);

  // set elements & actions registry
  useEffect(() => {
    const elementRegistry = new CardObjectRegistry<CardElement>();
    const actionRegistry = new CardObjectRegistry<Action>();

    GlobalRegistry.populateWithDefaultElements(elementRegistry);
    GlobalRegistry.populateWithDefaultActions(actionRegistry);

    registerFluentUIElements(elementRegistry);
    registerFluentUIActions(actionRegistry);

    if (props.onSetCustomElements) {
      props.onSetCustomElements(elementRegistry);
    }

    if (props.onSetCustomActions) {
      props.onSetCustomActions(actionRegistry);
    }

    const currentSerializationContext = serializationContextInstanceRef.current;
    if (currentSerializationContext) {
      currentSerializationContext.setElementRegistry(elementRegistry);
    }
    if (currentSerializationContext) {
      currentSerializationContext.setActionRegistry(actionRegistry);
    }
  }, [props]);

  // set Adaptive Card
  useEffect(() => {
     while (renderElementRef?.current?.firstChild) {
       if (renderElementRef.current.lastChild) {
         renderElementRef.current.removeChild(renderElementRef.current.lastChild);
       }
     }
    const currentRenderElement = renderElementRef.current;

    if (!currentRenderElement) {
      return;
    }

    const currentAdaptiveCard = adaptiveCardInstanceRef.current;
    try {
      const template = new Template(props.card);
      const evaluationContext = injectContextProperty(
        props.data ?? { $root: {} },
        
          getTheme(props.themeType ?? AdaptiveCardHostThemeType.SharePoint),
        props.context
      );
      const cardPayload = template.expand(evaluationContext);

      if (currentAdaptiveCard) {
        currentAdaptiveCard.parse(
          cardPayload,
          serializationContextInstanceRef.current ?? undefined
        );
      }
      if (currentAdaptiveCard) {
        const renderedElement = currentAdaptiveCard.render();
        if (
          renderedElement &&
          renderedElement.outerHTML !== currentRenderElement.innerHTML
        ) {
          // If this isn't acceptable, we should compare the old template with the new template
          if (renderedElement.outerHTML !== currentRenderElement.innerHTML) {
            currentRenderElement.innerHTML = "";
            currentRenderElement.appendChild(renderedElement);
          }
        }
      }
    } catch (cardRenderError) {
      if (props.onError) {
        props.onError(cardRenderError as Error);
      }
    }
  }, [props, getTheme  ]);

  return (
    <IdPrefixProvider value="adaptiveCardHost">
      <FluentProvider
        theme={
          fluentUIThemeInstanceRef.current
            ? fluentUIThemeInstanceRef.current
            : getTheme(props.themeType ?? AdaptiveCardHostThemeType.SharePoint)
        }
      >
        <div
          ref={renderElementRef}
          className={`${props.className ? props.className : ""}`}
          style={props.style}
        />
      </FluentProvider>
    </IdPrefixProvider>
  );
};
