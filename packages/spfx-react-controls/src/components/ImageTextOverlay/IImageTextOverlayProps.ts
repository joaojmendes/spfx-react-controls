import type { IBaseProps } from '../BaseComponentProps/IBaseProps';
import type { IBrandCenterFont } from '../../models/IBrandCenterFonts';
import type {
  ITextControlFont,
  TextControlChange,
  TextControlToolbarOptions,
} from '../TextControl/TextControl.types';
import type { ImageTextOverlayContentPosition } from './ImageTextOverlayContentPosition';

export type { ImageTextOverlayContentPosition };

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

  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  style?: React.CSSProperties;
}