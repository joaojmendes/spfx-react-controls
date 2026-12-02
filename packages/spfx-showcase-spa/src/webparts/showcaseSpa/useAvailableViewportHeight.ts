import * as React from 'react';
import { tokens } from '@fluentui/react-components';

const ACTIVE_CLASS = 'spfx-showcase-spa-active';
const STYLE_ID = 'spfx-showcase-spa-scrollbars';

interface IOverflowSnapshot {
  overflow: string;
  overflowX: string;
  overflowY: string;
  overflowPriority: string;
  overflowXPriority: string;
  overflowYPriority: string;
}

export const getAvailableViewportHeight = (
  elementTop: number,
  viewportHeight: number,
): number => Math.max(0, Math.floor(viewportHeight - Math.max(0, elementTop)));

const getScrollContainers = (hostElement: HTMLElement): HTMLElement[] => {
  const containers: HTMLElement[] = [document.documentElement, document.body];
  let current = hostElement.parentElement;

  while (current && current !== document.body) {
    containers.push(current);
    current = current.parentElement;
  }

  return containers.filter(
    (element, index, values) => values.indexOf(element) === index,
  );
};

const installScrollbarStyles = (): void => {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    html.${ACTIVE_CLASS},
    html.${ACTIVE_CLASS} body,
    html.${ACTIVE_CLASS} body * {
      scrollbar-width: thin !important;
      scrollbar-color:
        var(--spfx-showcase-scrollbar-thumb, ${tokens.colorBrandBackground})
        var(--spfx-showcase-scrollbar-track, ${tokens.colorNeutralBackground3}) !important;
    }

    html.${ACTIVE_CLASS}::-webkit-scrollbar,
    html.${ACTIVE_CLASS} body::-webkit-scrollbar,
    html.${ACTIVE_CLASS} body *::-webkit-scrollbar {
      width: ${tokens.spacingHorizontalS} !important;
      height: ${tokens.spacingHorizontalS} !important;
    }

    html.${ACTIVE_CLASS}::-webkit-scrollbar-track,
    html.${ACTIVE_CLASS} body::-webkit-scrollbar-track,
    html.${ACTIVE_CLASS} body *::-webkit-scrollbar-track {
      background:
        var(--spfx-showcase-scrollbar-track, ${tokens.colorNeutralBackground3}) !important;
    }

    html.${ACTIVE_CLASS}::-webkit-scrollbar-thumb,
    html.${ACTIVE_CLASS} body::-webkit-scrollbar-thumb,
    html.${ACTIVE_CLASS} body *::-webkit-scrollbar-thumb {
      border-radius: ${tokens.borderRadiusCircular} !important;
      background:
        var(--spfx-showcase-scrollbar-thumb, ${tokens.colorBrandBackground}) !important;
    }

    html.${ACTIVE_CLASS}::-webkit-scrollbar-thumb:hover,
    html.${ACTIVE_CLASS} body::-webkit-scrollbar-thumb:hover,
    html.${ACTIVE_CLASS} body *::-webkit-scrollbar-thumb:hover {
      background:
        var(
          --spfx-showcase-scrollbar-thumb-hover,
          ${tokens.colorBrandBackgroundHover}
        ) !important;
    }
  `;
  document.head.append(style);
};

const removeScrollbarStyles = (): void => {
  document.getElementById(STYLE_ID)?.remove();
};

export const useAvailableViewportHeight = (
  hostElement: HTMLElement,
): number => {
  const [height, setHeight] = React.useState(() =>
    getAvailableViewportHeight(
      hostElement.getBoundingClientRect().top,
      window.visualViewport?.height ?? window.innerHeight,
    ),
  );

  React.useLayoutEffect(() => {
    const containers = getScrollContainers(hostElement);
    const snapshots = containers.map(
      (element): [HTMLElement, IOverflowSnapshot] => [
        element,
        {
          overflow: element.style.getPropertyValue('overflow'),
          overflowX: element.style.getPropertyValue('overflow-x'),
          overflowY: element.style.getPropertyValue('overflow-y'),
          overflowPriority: element.style.getPropertyPriority('overflow'),
          overflowXPriority: element.style.getPropertyPriority('overflow-x'),
          overflowYPriority: element.style.getPropertyPriority('overflow-y'),
        },
      ],
    );

    document.documentElement.classList.add(ACTIVE_CLASS);
    installScrollbarStyles();
    for (const element of containers) {
      element.style.setProperty('overflow', 'hidden', 'important');
      element.style.setProperty('overflow-x', 'hidden', 'important');
      element.style.setProperty('overflow-y', 'hidden', 'important');
    }

    const updateHeight = (): void => {
      const nextHeight = getAvailableViewportHeight(
        hostElement.getBoundingClientRect().top,
        window.visualViewport?.height ?? window.innerHeight,
      );
      setHeight((current) => (current === nextHeight ? current : nextHeight));
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    window.addEventListener('orientationchange', updateHeight);
    window.visualViewport?.addEventListener('resize', updateHeight);

    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(updateHeight);
    observer?.observe(hostElement.parentElement ?? hostElement);

    return () => {
      observer?.disconnect();
      window.visualViewport?.removeEventListener('resize', updateHeight);
      window.removeEventListener('orientationchange', updateHeight);
      window.removeEventListener('resize', updateHeight);
      document.documentElement.classList.remove(ACTIVE_CLASS);
      removeScrollbarStyles();
      for (const [element, snapshot] of snapshots) {
        if (snapshot.overflow) {
          element.style.setProperty('overflow', snapshot.overflow, snapshot.overflowPriority);
        } else {
          element.style.removeProperty('overflow');
        }
        if (snapshot.overflowX) {
          element.style.setProperty('overflow-x', snapshot.overflowX, snapshot.overflowXPriority);
        } else {
          element.style.removeProperty('overflow-x');
        }
        if (snapshot.overflowY) {
          element.style.setProperty('overflow-y', snapshot.overflowY, snapshot.overflowYPriority);
        } else {
          element.style.removeProperty('overflow-y');
        }
      }
    };
  }, [hostElement]);

  return height;
};
