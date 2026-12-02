/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/core';

import { useRichTextEditorContext } from './RichTextEditorContext';
import { useRichTextEditorStyles } from './useRichTextEditorStyles';
import type {
  IRichTextEditorControlProps,
  IRichTextEditorControlBaseProps,
  ICreateControlProps,
} from './IRichTextEditorProps';

/**
 * Base control button for the RichTextEditor toolbar.
 */
export const RichTextEditorControl = React.forwardRef<HTMLButtonElement, IRichTextEditorControlProps>(
  (props, ref) => {
    const {
      interactive = true,
      active,
      disabled,
      onClick,
      onMouseDown,
      children,
      className,
      style,
      ...rest
    } = props;

    const { variant, editable } = useRichTextEditorContext();
    const styles = useRichTextEditorStyles(variant);
    const isDisabled = disabled || !editable;

    return (
      <button
        ref={ref}
        type="button"
        {...rest}
        className={mergeClasses(
          styles.control,
          active && styles.controlActive,
          isDisabled && styles.controlDisabled,
          className,
        )}
        style={style}
        disabled={isDisabled}
        tabIndex={interactive ? 0 : -1}
        data-interactive={interactive || undefined}
        data-disabled={isDisabled || undefined}
        data-active={active || undefined}
        aria-pressed={active && interactive ? true : undefined}
        aria-hidden={!interactive || undefined}
        onMouseDown={(event) => {
          event.preventDefault();
          onMouseDown?.(event);
        }}
        onClick={isDisabled ? undefined : onClick}
      >
        {children}
      </button>
    );
  },
);

RichTextEditorControl.displayName = 'RichTextEditorControl';

/**
 * Control button with an icon.
 */
export const RichTextEditorControlBase = React.forwardRef<
  HTMLButtonElement,
  IRichTextEditorControlBaseProps & { icon: React.FC<{ style: React.CSSProperties }> }
>(({ icon: Icon, className, ...rest }, ref) => {
  const { variant } = useRichTextEditorContext();
  const styles = useRichTextEditorStyles(variant);
  const isSubtle = variant === 'subtle';
  const iconSize = isSubtle ? '16px' : '20px';

  return (
    <RichTextEditorControl ref={ref} className={className} {...rest}>
      <span className={styles.controlIcon}>
        <Icon style={{ width: iconSize, height: iconSize }} />
      </span>
    </RichTextEditorControl>
  );
});

RichTextEditorControlBase.displayName = 'RichTextEditorControlBase';

const isHeadingActiveDefinition = (
  isActive: ICreateControlProps['isActive'],
): isActive is { name: 'heading'; attributes: { level: number } } =>
  isActive?.name === 'heading' &&
  typeof isActive.attributes === 'object' &&
  isActive.attributes !== null &&
  typeof isActive.attributes.level === 'number';

const getElementFromSelectionNode = (node: Node | null): Element | null => {
  if (!node) {
    return null;
  }

  return node.nodeType === Node.ELEMENT_NODE
    ? (node as Element)
    : node.parentElement;
};

const isSelectionNodeInsideHeading = (
  node: Node | null,
  editorRoot: HTMLElement,
  level: number,
): boolean => {
  const element = getElementFromSelectionNode(node);
  const heading = element?.closest(`h${level}`);

  return !!heading && editorRoot.contains(heading);
};

const isDomSelectionInsideHeading = (
  editor: Editor | null,
  isActive: ICreateControlProps['isActive'],
): boolean => {
  if (
    !isHeadingActiveDefinition(isActive) ||
    typeof document === 'undefined' ||
    !editor?.view?.dom
  ) {
    return false;
  }

  const selection = document.getSelection();
  const editorRoot = editor.view.dom;
  const level = isActive.attributes.level;

  if (!selection?.rangeCount || !selection.anchorNode) {
    return false;
  }

  const isAnchorInsideHeading = isSelectionNodeInsideHeading(
    selection.anchorNode,
    editorRoot,
    level,
  );
  const isFocusInsideHeading = isSelectionNodeInsideHeading(
    selection.focusNode,
    editorRoot,
    level,
  );

  return selection.isCollapsed
    ? isAnchorInsideHeading
    : isAnchorInsideHeading && isFocusInsideHeading;
};

const isDomSelectionInEditor = (editor: Editor | null): boolean => {
  if (typeof document === 'undefined' || !editor?.view?.dom) {
    return false;
  }

  const selection = document.getSelection();
  const editorRoot = editor.view.dom;

  return !!(
    selection?.anchorNode &&
    editorRoot.contains(selection.anchorNode) &&
    (!selection.focusNode || editorRoot.contains(selection.focusNode))
  );
};

const useDomSelectionVersion = (editor: Editor | null, enabled: boolean): number => {
  const [version, forceUpdate] = React.useReducer((value: number) => value + 1, 0);

  React.useEffect(() => {
    if (!enabled || typeof document === 'undefined') {
      return undefined;
    }

    const handleSelectionChange = (): void => {
      if (isDomSelectionInEditor(editor)) {
        forceUpdate();
      }
    };

    document.addEventListener('selectionchange', handleSelectionChange);

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [editor, enabled]);

  return version;
};

/**
 * Factory function to create a toolbar control with a specific editor operation.
 */
export function createControl({
  label,
  isActive,
  operation,
  icon,
  isDisabled,
}: ICreateControlProps) {
  const Control = (props: IRichTextEditorControlBaseProps) => {
    const { editor, labels, editable } = useRichTextEditorContext();
    const labelValue = labels[label];
    const _label = typeof labelValue === 'function' ? '' : (labelValue as string);
    const domSelectionVersion = useDomSelectionVersion(
      editor,
      isHeadingActiveDefinition(isActive),
    );
    const editorControlState = useEditorState({
      editor,
      selector: ({ editor: currentEditor }) => ({
        active: isActive?.name
          ? currentEditor?.isActive(
              isActive.name,
              isActive.attributes as Record<string, unknown>,
            ) ?? false
          : false,
        disabled: isDisabled?.(currentEditor) ?? false,
      }),
    });
    const isDomHeadingActive = React.useMemo(
      () => isDomSelectionInsideHeading(editor, isActive),
      [editor, domSelectionVersion],
    );

    return (
      <RichTextEditorControlBase
        {...props}
        aria-label={_label}
        title={_label}
        active={(editorControlState?.active ?? false) || isDomHeadingActive}
        icon={props.icon || icon}
        disabled={!editable || editorControlState?.disabled || props.disabled}
        onClick={() => {
          if (!editable) return;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (editor as any)?.chain().focus()[operation.name](operation.attributes).run()
        }}
      />
    );
  };

  Control.displayName = `RichTextEditorControl_${label as string}`;

  return Control;
}
