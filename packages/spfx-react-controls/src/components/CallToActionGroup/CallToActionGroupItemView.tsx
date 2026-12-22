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
 *   with the Fluent button look (Fluent `Button as="a"`, which keeps the
 *   anchor element and its link semantics) — and never dispatch the host
 *   action.
 * - Buttons without `url` render a Fluent `Button` and dispatch the host-
 *   owned `actionId` exactly once per activation. The control never
 *   derives an actionId from the item id or URL.
 * - In edit mode navigation is suppressed and host actions never dispatch,
 *   preventing accidental navigation or execution while editing.
 * - With `interactionDisabled` the item keeps its normal presentation but
 *   never navigates (click and Enter are both blocked) and never dispatches
 *   the host action.
 */
export const CallToActionGroupItemView: React.FC<
  ICallToActionGroupItemViewProps
> = ({
  item,
  editable,
  interactionDisabled,
  actionClassName,
  iconClassName,
  onDispatch,
}) => {
  const styles = useCallToActionGroupStyles();
  const iconElement = item.icon ? (
    <Icon icon={item.icon} className={iconClassName} aria-hidden={true} />
  ) : undefined;

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>) => {
    // Belt-and-braces: edit mode and suppressed interaction must never
    // activate a navigation.
    if (editable || interactionDisabled) event.preventDefault();
  };

  const suppressEnterNavigation = (event: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (interactionDisabled && event.key === 'Enter') event.preventDefault();
  };

  const inertAnchorProps = interactionDisabled
    ? {
        'aria-disabled': true as const,
        onClick: navigate,
        onKeyDown: suppressEnterNavigation,
      }
    : {};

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
      // NOTE (architecture audit): a Fluent `Button as="a"` was evaluated
      // here and rejected — in @fluentui/react-button 9.74.x,
      // useARIAButtonProps strips `href` whenever the anchor is disabled
      // (`aria-disabled`), while this control's established, tested
      // behaviour keeps the navigable href on suppressed items and blocks
      // activation via handlers instead. The anchor is a **semantic
      // native link**, not a recreated Fluent button: all button
      // appearance/size/icon handling comes from Fluent `Button` below and
      // for link items (`Link`), and this branch carries only the Fluent
      // token-based presentation from useCallToActionGroupStyles.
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
          {...inertAnchorProps}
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
        {...inertAnchorProps}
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
      style={styles.hostActionButtonStyle(item.size ?? 'medium')}
      appearance={item.appearance ?? 'primary'}
      size={item.size ?? 'medium'}
      disabled={interactionDisabled ? true : undefined}
      onClick={() => {
        // Never fire actions by accident while editing or when interaction
        // is suppressed.
        if (editable || interactionDisabled) return;
        // Exactly one dispatch per activation, only with a host-owned id.
        if (item.actionId) onDispatch(item);
      }}
      icon={iconElement}
    >
      {item.label}
    </Button>
  );
};