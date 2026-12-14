import {
  KeyboardCode,
  KeyboardSensor,
  PointerSensor,
  type Activator,
  type Activators,
  type KeyboardCoordinateGetter,
  type KeyboardCodes,
  type SensorInstance,
  type SensorProps,
} from "@dnd-kit/core";
import { getEventCoordinates, getOwnerDocument } from "@dnd-kit/utilities";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MutableRefObject,
  PointerEvent as ReactPointerEvent,
} from "react";

const keyboardCodes: KeyboardCodes = {
  start: [KeyboardCode.Space, KeyboardCode.Enter],
  end: [KeyboardCode.Space, KeyboardCode.Enter],
  cancel: [KeyboardCode.Esc, KeyboardCode.Tab],
};

export interface IPackedSensorControl {
  cancel: () => void;
  dispose: () => void;
}

interface IPackedSensorOptions {
  coordinateGetter: KeyboardCoordinateGetter;
  control: MutableRefObject<IPackedSensorControl | null>;
}

/** Allows a packed Dashboard to end its own sensor when its grid changes. */
export class PackedDashboardSensor implements SensorInstance {
  public static readonly activators: Activators<IPackedSensorOptions> = [
    ...PointerSensor.activators.map<Activator<IPackedSensorOptions>>(({ eventName, handler }) => ({
      eventName,
      handler: (event: ReactPointerEvent) => handler(event, {}),
    })),
    ...KeyboardSensor.activators.map<Activator<IPackedSensorOptions>>(({ eventName, handler }) => ({
      eventName,
      handler: (event: ReactKeyboardEvent, _options, context) =>
        !event.repeat && handler(event, { keyboardCodes }, context),
    })),
  ];

  public readonly autoScrollEnabled: boolean;

  public constructor({ active, activeNode, context, event, options, onStart, onMove, onEnd, onCancel }: SensorProps<IPackedSensorOptions>) {
    const ownerDocument = getOwnerDocument(event.target);
    const pointerId = "pointerId" in event && typeof event.pointerId === "number"
      ? event.pointerId
      : undefined;
    this.autoScrollEnabled = pointerId !== undefined;
    const listeners = new AbortController();
    const { signal } = listeners;
    const rect = activeNode.node.current?.getBoundingClientRect();
    let coordinates = getEventCoordinates(event) ?? { x: rect?.left ?? 0, y: rect?.top ?? 0 };

    const dispose = (): void => {
      listeners.abort();
      if (options.control.current === control) options.control.current = null;
    };
    const finish = (callback: () => void): void => {
      if (signal.aborted) return;
      dispose();
      callback();
    };
    const control = { dispose, cancel: () => finish(onCancel) };
    options.control.current = control;

    ownerDocument.addEventListener("keydown", (keyEvent) => {
      if (keyEvent === event) return;
      const { code } = keyEvent;
      if (code === KeyboardCode.Esc || (!this.autoScrollEnabled && code === KeyboardCode.Tab)) {
        keyEvent.preventDefault();
        control.cancel();
      } else if (!this.autoScrollEnabled) {
        if (keyboardCodes.end.includes(code)) {
          keyEvent.preventDefault();
          if (!keyEvent.repeat) finish(onEnd);
          return;
        }
        const next = options.coordinateGetter(keyEvent, {
          active, currentCoordinates: coordinates, context: context.current,
        });
        if (next) {
          coordinates = next;
          onMove(next);
        }
      }
    }, { signal });
    ownerDocument.addEventListener("visibilitychange", control.cancel, { signal });
    ownerDocument.defaultView?.addEventListener("resize", control.cancel, { signal });

    if (pointerId !== undefined) {
      ownerDocument.addEventListener("pointermove", (moveEvent) => {
        if (moveEvent.pointerId !== pointerId) return;
        moveEvent.preventDefault();
        onMove({ x: moveEvent.clientX, y: moveEvent.clientY });
      }, { signal, passive: false });
      ownerDocument.addEventListener("pointerup", (upEvent) => {
        if (upEvent.pointerId === pointerId) finish(onEnd);
      }, { signal });
      ownerDocument.addEventListener("pointercancel", (cancelEvent) => {
        if (cancelEvent.pointerId === pointerId) control.cancel();
      }, { signal });
      ownerDocument.getSelection()?.removeAllRanges();
      ownerDocument.addEventListener("selectionchange", () => {
        ownerDocument.getSelection()?.removeAllRanges();
      }, { signal });
      ownerDocument.defaultView?.addEventListener("dragstart", (dragEvent) => dragEvent.preventDefault(), { signal });
      ownerDocument.defaultView?.addEventListener("contextmenu", (menuEvent) => menuEvent.preventDefault(), { signal });
    }

    onStart(coordinates);
  }
}
