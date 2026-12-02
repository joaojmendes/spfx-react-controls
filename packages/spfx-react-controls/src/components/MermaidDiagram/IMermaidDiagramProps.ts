export type MermaidTheme = 'default' | 'neutral' | 'dark' | 'forest' | 'base';

export interface IMermaidDiagramProps {
  /** Mermaid diagram definition string. Takes priority over `url`. */
  source?: string;
  /** URL pointing to a `.mmd` or plain-text file containing a Mermaid definition. */
  url?: string;
  /** Mermaid theme to apply. When omitted the component auto-detects
   *  dark / light mode from the Fluent UI provider tokens. */
  theme?: MermaidTheme;
  /** Background color of the diagram container. @default 'transparent' */
  backgroundColor?: string;
  /** CSS class name for the root wrapper. */
  className?: string;
  /** Inline styles for the root wrapper. */
  styles?: React.CSSProperties;
  /** Fixed width for the diagram container. If omitted the diagram is responsive. */
  width?: string | number;
  /** Fixed height for the diagram container. */
  height?: string | number;
  /** Whether to allow the user to zoom/pan the SVG diagram. @default false */
  zoomable?: boolean;
  /** Callback fired when the diagram is rendered successfully. Receives the SVG string. */
  onRendered?: (svg: string) => void;
  /** Callback fired when rendering fails. Receives the error. */
  onError?: (error: Error) => void;
  /** Custom loading indicator. Shown while fetching from URL. */
  loadingContent?: React.ReactNode;
  /** Custom error indicator. Receives the error. */
  errorContent?: (error: Error) => React.ReactNode;
}
