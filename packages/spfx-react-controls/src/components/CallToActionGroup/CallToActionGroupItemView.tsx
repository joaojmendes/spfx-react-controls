// @refresh reset
import * as React from 'react';
import { Button, Link } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import type { ICallToActionGroupItemViewProps } from './ICallToActionGroupItemViewProps';
import { useCallToActionGroupStyles } from './useCallToActionGroupStyles';

/**
 * Renders one sanitized CallToActionGroup item, keeping navigation and
 * host-owned actions strictly separate:
 *
 * - Items with a `url` render a **semantic anchor** — even when presented
 *   with the Fluent button look — and never dispatch the host action.
 * - Buttons without `url` render a Fluent `Button` and dispatch the host-
 *   owned `actionId` exactly once per activation. The control never
 *   derives an actionId from the item id or URL.
 * - In edit mode navigation is suppressed and host actions never dispatch,
 *   preventing accidental navigation or execution while editing.
 */
export const CallToActionGroupItemView: React.FC<
  ICallToActionGroupItemViewProps
> = ({ item, editable, actionClassName, iconClassName, onDispatch }) => {
  const styles = useCallToActionGroupStyles();
  const iconElement = item.icon ? (
    <Icon icon={item.icon} className={iconClassName} aria-hidden={true} />
  ) : undefined;

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>) => {
    // Belt-and-braces: edit mode must never activate a navigation.
    if (editable) event.preventDefault();
  };

  if (item.url) {
    if (editable) {
      // Edit mode: render inert, non-interactive text — never a focusable
      // control and never a navigable anchor. Keeps the same inline-flex
      // alignment as the rendered action so the icon stays centered with
      // the label instead of dropping to the text baseline.
      return (
        <span
          className={`${actionClassName} ${styles.inertAction}`}
          data-call-to-action-inert={item.type}
          aria-hidden={true}
        >
          {iconElement}
          {item.label}
        </span>
      );
    }
    if (item.type === 'button') {
      return (
        <a
          className={`${actionClassName} ${styles.buttonAnchor(
            item.appearance ?? 'primary',
            item.size ?? 'medium',
          )}`}
          href={item.url}
          target={item.openInNewWindow ? '_blank' : undefined}
          rel={item.openInNewWindow ? 'noopener noreferrer' : undefined}
          onClick={navigate}
        >
          {iconElement}
          {item.label}
        </a>
      );
    }
    return (
      <Link
        className={actionClassName}
        href={item.url}
        target={item.openInNewWindow ? '_blank' : undefined}
        rel={item.openInNewWindow ? 'noopener noreferrer' : undefined}
        onClick={navigate}
      >
        {iconElement}
        {item.label}
      </Link>
    );
  }

  // Host-action button: no URL, dispatches only the opaque host-owned id.
  return (
    <Button
      className={actionClassName}
      appearance={item.appearance ?? 'primary'}
      size={item.size ?? 'medium'}
      onClick={() => {
        if (editable) return; // Never fire actions by accident while editing.
        // Exactly one dispatch per activation, only with a host-owned id.
        if (item.actionId) onDispatch(item);
      }}
      icon={iconElement}
    >
      {item.label}
    </Button>
  );
};