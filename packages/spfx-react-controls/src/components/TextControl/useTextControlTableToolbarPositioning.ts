import * as React from 'react';
import type { Editor } from '@tiptap/core';
import { getTextControlTableContext } from './textControlTableHelpers';

interface TextControlTableToolbarCoordinates {
  left: number;
  top: number;
}

interface TextControlPositioningRect {
  height: number;
  left: number;
  top: number;
  width: number;
}

export interface TextControlTableToolbarPositioning {
  style: React.CSSProperties;
  toolbarRef: React.RefObject<HTMLDivElement>;
  visible: boolean;
}

const findTableElement = (node: Node | null): HTMLElement | null => {
  if (typeof Element === 'undefined' || !node) return null;
  const element = node instanceof Element ? node : node.parentElement;
  if (!element) return null;
  if (element.matches('table')) return element as HTMLElement;
  return element.querySelector<HTMLElement>('table') ?? element.closest<HTMLElement>('table');
};

export const getTextControlActiveTableElement = (editor: Editor): HTMLElement | null => {
  const table = getTextControlTableContext(editor);
  if (!table) return null;

  const tableNode = findTableElement(editor.view.nodeDOM(table.position));
  if (tableNode) return tableNode;

  return findTableElement(editor.view.domAtPos(editor.state.selection.from).node);
};

export const calculateTextControlTableToolbarCoordinates = (
  tableRect: TextControlPositioningRect,
  toolbarRect: TextControlPositioningRect,
  viewportWidth: number,
): TextControlTableToolbarCoordinates => {
  const maximumLeft = Math.max(0, viewportWidth - toolbarRect.width);

  return {
    left: Math.min(Math.max(tableRect.left, 0), maximumLeft),
    top: Math.max(0, tableRect.top - toolbarRect.height),
  };
};

const coordinatesEqual = (
  current: TextControlTableToolbarCoordinates | null,
  next: TextControlTableToolbarCoordinates | null,
): boolean => current?.left === next?.left && current?.top === next?.top;

export const useTextControlTableToolbarPositioning = (
  editor: Editor,
): TextControlTableToolbarPositioning => {
  const toolbarRef = React.useRef<HTMLDivElement>(null);
  const animationFrameRef = React.useRef<number | null>(null);
  const [coordinates, setCoordinates] = React.useState<TextControlTableToolbarCoordinates | null>(null);

  const updatePosition = React.useCallback((): void => {
    const table = getTextControlActiveTableElement(editor);
    const toolbar = toolbarRef.current;

    if (!editor.isEditable || !table || !toolbar) {
      setCoordinates((current) => (coordinatesEqual(current, null) ? current : null));
      return;
    }

    const next = calculateTextControlTableToolbarCoordinates(
      table.getBoundingClientRect(),
      toolbar.getBoundingClientRect(),
      window.innerWidth,
    );

    setCoordinates((current) => (coordinatesEqual(current, next) ? current : next));
  }, [editor]);

  const schedulePositionUpdate = React.useCallback((): void => {
    if (typeof window === 'undefined') return;
    if (animationFrameRef.current !== null) window.cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = window.requestAnimationFrame(() => {
      animationFrameRef.current = null;
      updatePosition();
    });
  }, [updatePosition]);

  React.useLayoutEffect(() => {
    updatePosition();
  }, [updatePosition]);

  React.useEffect(() => {
    const scrollContainer = editor.view.dom.closest<HTMLElement>('[data-text-control-scroll-container]');
    const root = editor.view.dom.closest<HTMLElement>('[data-text-control-root]');
    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(schedulePositionUpdate);

    editor.on('selectionUpdate', schedulePositionUpdate);
    editor.on('transaction', schedulePositionUpdate);
    editor.on('focus', schedulePositionUpdate);
    window.addEventListener('resize', schedulePositionUpdate);
    window.addEventListener('scroll', schedulePositionUpdate, true);
    scrollContainer?.addEventListener('scroll', schedulePositionUpdate, { passive: true });
    editor.view.dom.addEventListener('load', schedulePositionUpdate, true);

    if (root) resizeObserver?.observe(root);
    if (toolbarRef.current) resizeObserver?.observe(toolbarRef.current);

    schedulePositionUpdate();

    return () => {
      editor.off('selectionUpdate', schedulePositionUpdate);
      editor.off('transaction', schedulePositionUpdate);
      editor.off('focus', schedulePositionUpdate);
      window.removeEventListener('resize', schedulePositionUpdate);
      window.removeEventListener('scroll', schedulePositionUpdate, true);
      scrollContainer?.removeEventListener('scroll', schedulePositionUpdate);
      editor.view.dom.removeEventListener('load', schedulePositionUpdate, true);
      resizeObserver?.disconnect();
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [editor, schedulePositionUpdate]);

  const visible = coordinates !== null;

  return {
    toolbarRef,
    visible,
    style: {
      position: 'fixed',
      left: coordinates?.left ?? 0,
      top: coordinates?.top ?? 0,
      visibility: visible ? 'visible' : 'hidden',
      pointerEvents: visible ? 'auto' : 'none',
    },
  };
};
