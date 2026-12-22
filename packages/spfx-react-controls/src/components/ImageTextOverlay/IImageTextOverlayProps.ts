import type { IBaseProps } from '../BaseComponentProps/IBaseProps';
import type { IBrandCenterFont } from '../../models/IBrandCenterFonts';
import type {
  ITextControlFont,
  TextControlChange,
  TextControlToolbarOptions,
} from '../TextControl/TextControl.types';
import type { ImageTextOverlayContentPosition } from './ImageTextOverlayContentPosition';
import type { IImageTextOverlayFreeLayout } from './IImageTextOverlayFreeLayout';

export type { ImageTextOverlayContentPosition };
export type { IImageTextOverlayFreeLayout };

export interface IImageTextOverlayProps extends Omit<IBaseProps, 'styles'> {
  // ── Background image (contract forwarded to BackgroundImage) ────────────
  /** Background image URL. */
  src: string;
  /** Responsive srcSet forwarded to BackgroundImage. */
  srcSet?: string;
  /** Sizes hint paired with srcSet. */
  sizes?: string;
  /** Accessible description of the background image. Passed through to BackgroundImage. */
  alt?: string;
  /** Background image opacity from 0 to 1. @default 1 */
  imageOpacity?: number;
  /** Minimum height of the image frame; the frame also grows with its content. @default '16rem' */
  minHeight?: string | number;

  // ── Scrim ────────────────────────────────────────────────────────────────
  /**
   * Scrim color painted between the image and the content — any CSS color
   * string including transparent, solid and alpha colors. @default '#000000'
   */
  scrimColor?: string;
  /**
   * Scrim opacity from 0 to 1, independent of the alpha channel already
   * present in `scrimColor`. @default 0
   */
  scrimOpacity?: number;

  // ── Rich text content (TextControl contract) ─────────────────────────────
  /** Controlled HTML document, following the TextControl contract. */
  value?: string;
  /** Initial HTML document for uncontrolled usage. */
  defaultValue?: string;
  /** Called with HTML, JSON, and the editor instance after edits. */
  onChange?: (change: TextControlChange) => void;
  /** Enables or disables all editing behavior. @default true */
  editable?: boolean;
  /** Placeholder shown when the document is empty. */
  placeholder?: string;
  /** Configures optional editing-toolbar groups, following TextControl. */
  toolbar?: TextControlToolbarOptions;
  /** Font families offered by the toolbar font family picker. */
  fontFamilies?: ReadonlyArray<ITextControlFont | IBrandCenterFont>;
  /** Font family used by the editing surface. */
  fontFamily?: string;

  // ── Content surface ──────────────────────────────────────────────────────
  /**
   * Background color of the content surface — CSS color string supporting
   * transparent, solid and alpha colors. Painted exactly once on the content
   * wrapper. @default 'transparent'
   */
  contentBackground?: string;
  /** Default text color of the overlay content. Authored colors win. @default '#ffffff' */
  contentColor?: string;
  /** Position of the content within the frame. @default 'bottom-left' */
  contentPosition?: ImageTextOverlayContentPosition;
  /**
   * Preferred content width. Defaults to 65% on wide frames (>= 480px) and
   * 100% on narrow frames, always clamped to the available width.
   * Accepts any CSS width value, e.g. '65%', '24rem'.
   * @default undefined
   */
  contentWidth?: string | number;
  /** Padding inside the content surface. @default '1.5rem' */
  contentPadding?: string | number;
  /**
   * Optional content rendered inside the integrated content surface (IC6),
   * directly below the rich text surface (e.g. a call-to-action button group).
   * When present, the text surface and the footer share one painted block:
   * `contentBackground` and `contentPadding` are applied to the wrapper that
   * contains both, so they move, resize and adapt to the block width together.
   * It follows the content position and the free-layout block, is never part
   * of the serialized document, and stays out of the editing surface. Without
   * a footer the surface renders `contentBackground`/`contentPadding`
   * directly on the text surface, as before.
   * @default undefined
   */
  footer?: React.ReactNode;

  // ── Free positioning (Phase I2) ──────────────────────────────────────────
  /**
   * Controlled free-layout configuration. When supplied, the nine
   * `contentPosition` presets and the `contentWidth` behavior are replaced by
   * free positioning: the content block is drag-repositionable
   * (`x`, `y` — normalized proportions of the available frame travel) and
   * width-resizable (`width` — proportion of the frame width) in editable
   * mode. The consumer owns and persists this configuration; the control
   * reports committed layouts through `onFreeLayoutChange` but never writes
   * storage itself. Invalid/out-of-range values are normalized to [0, 1].
   * @default undefined
   */
  freeLayout?: IImageTextOverlayFreeLayout;
  /**
   * Initial free layout for uncontrolled usage (or for controlled usage
   * before the first commit). @default { x: 0, y: 0, width: 1 }
   */
  defaultFreeLayout?: IImageTextOverlayFreeLayout;
  /**
   * Called exactly once when a drag or resize interaction completes with a
   * changed layout — never during intermediate pointer moves and never for
   * canceled interactions. Escape and pointer cancellation restore the
   * previous layout without firing this callback.
   */
  onFreeLayoutChange?: (layout: IImageTextOverlayFreeLayout) => void;

  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  style?: React.CSSProperties;
}