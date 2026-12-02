import type * as React from "react";

/**
 * A single node rendered by {@link TreeControl}.
 *
 * Nodes are supplied by the host as a flat, lazily expandable hierarchy: the
 * control only knows about the nodes it has been given, and asks the host for
 * more through `loadChildren` when a node is expanded.
 */
export interface ITreeControlNode {
  /** Stable identifier of the node. Must be unique across the whole tree. */
  value: string;

  /** Primary label rendered for the node. */
  text: string;

  /** Optional secondary line rendered under the label. */
  secondaryText?: string;

  /** Optional leading visual (icon, avatar, …). */
  media?: React.ReactNode;

  /**
   * `true` when the node may have children that are not loaded yet.
   *
   * When omitted the control infers it from `children` and from whether a
   * `loadChildren` callback was provided.
   */
  hasChildren?: boolean;

  /**
   * Children already known to the host.
   *
   * Optional: a purely lazy tree can omit this and rely on `loadChildren`.
   */
  children?: ITreeControlNode[];

  /** Disables selection and expansion of this node. */
  disabled?: boolean;

  /** Arbitrary host payload carried through selection callbacks. */
  data?: unknown;
}
