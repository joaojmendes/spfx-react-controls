import type { IFlexibleLayoutConstraints } from "./IFlexibleLayoutConstraints";
import type { IFlexibleLayoutGeometry } from "./IFlexibleLayoutGeometry";

/**
 * One canvas item: stable instance id, canonical geometry, arbitrary host
 * payload and optional constraints. Only `id`, `geometry` and host-owned
 * serializable `data` belong in a persisted layout document.
 */
export interface IFlexibleLayoutItem<T = unknown> {
  /** Stable instance identifier (React key and collision identity). */
  id: string;
  /** Name used by screen readers while editing. Defaults to `id`. */
  label?: string;
  /** Canonical grid geometry owned by the caller (controlled API). */
  geometry: IFlexibleLayoutGeometry;
  /** Host payload rendered by the caller's renderItem. */
  data: T;
  /** Editor constraints; not part of the serialized geometry. */
  constraints?: IFlexibleLayoutConstraints;
}