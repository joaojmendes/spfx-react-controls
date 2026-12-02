
export interface IToastOptions {
  intent?: "success" | "error" | "warning" | "info";
  appearance?: "inverted";
  timeout?: number;
  pauseOnHover?: boolean;
  pauseOnWindowBlur?: boolean;
  position?: "top-start" | "top" | "top-end" | "bottom-start" | "bottom" | "bottom-end";
  priority?: number;
  politeness?: "polite" | "assertive";
  announce?: boolean;
  imperativeRef?: React.Ref<HTMLElement>;
  rootId?: string;
}
