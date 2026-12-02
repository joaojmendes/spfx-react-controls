import * as React from "react";
import { Text, tokens } from "@fluentui/react-components";
import mermaid from "mermaid";
import { IMermaidDiagramProps } from "./IMermaidDiagramProps";
import { useMermaidDiagramStyles } from "./useMermaidDiagramStyles";
import { useMermaidDiagramStrings } from "../../localization";
import { ShowMessage } from "../showMessage";
import { Stack as Stack } from "../stack";
import { EMessageType, RenderSpinner } from "../..";
import { useSPFxTheme } from "../../spfx/useSPFxTheme";

/* Monotonically-increasing id to guarantee unique SVG ids for each render */
let instanceCounter = 0;

/**
 * MermaidDiagram — Renders Mermaid diagrams from inline source or from
 * a remote `.mmd` / text URL.  Built entirely with Fluent UI 9 tokens
 * for consistent theming.
 */
export const MermaidDiagram: React.FC<IMermaidDiagramProps> = (props) => {
  const {
    source,
    url,
    theme,
    backgroundColor,
    className,
    styles: userStyles,
    zoomable = false,
    onRendered,
    onError,
    loadingContent,
    errorContent,
  } = props;

  const styles = useMermaidDiagramStyles(props);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const svgContainerRef = React.useRef<HTMLDivElement>(null);

  const isDark = useSPFxTheme()?.isDarkTheme ?? false;
  const resolvedTheme = theme ?? (isDark ? 'dark' : 'default');

  const [svg, setSvg] = React.useState<string | null>(null);
  const [error, setError] = React.useState<Error | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [definition, setDefinition] = React.useState<string | null>(null);
  const {
    loading: loadingString,
    errorTitle,
    errorMessage,
    noSource,
    ariaLabel,
  } = useMermaidDiagramStrings();

  //  Resolve definition (inline or fetched)
  React.useEffect(() => {
    if (source) {
      setDefinition(source);
      setError(null);
      return;
    }

    if (url) {
      let cancelled = false;
      setLoading(true);
      setError(null);

      fetch(url)
        .then((res) => {
          if (!res.ok)
            throw new Error(
              `Failed to fetch ${url}: ${res.status} ${res.statusText}`,
            );
          return res.text();
        })
        .then((text) => {
          if (!cancelled) {
            setDefinition(text);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            const fetchError =
              err instanceof Error ? err : new Error(String(err));
            setError(fetchError);
            setLoading(false);
            onError?.(fetchError);
          }
        });

      return () => {
        cancelled = true;
      };
    }

    setDefinition(null);
  }, [source, url, onError]);

  // Render the mermaid diagram
  React.useEffect(() => {
    if (!definition) {
      setSvg(null);
      return;
    }

    let cancelled = false;
    const id = `mermaid-diagram-${++instanceCounter}`;

    /* Configure mermaid for each render to pick up theme changes */
    mermaid.initialize({
      startOnLoad: false,
      theme: resolvedTheme,
      securityLevel: "loose",
      fontFamily: tokens.fontFamilyBase,
      suppressErrorRendering: true,
    });

    mermaid
      .render(id, definition)
      .then(({ svg: renderedSvg }) => {
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
          onRendered?.(renderedSvg);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const renderError =
            err instanceof Error ? err : new Error(String(err));
          setError(renderError);
          setSvg(null);
          onError?.(renderError);
        }
        /* Clean up any orphaned temp elements mermaid may have left in the DOM */
        const orphan = document.getElementById(id);
        orphan?.remove();
      });

    return () => {
      cancelled = true;
      /* Clean up temp element on unmount as well */
      const orphan = document.getElementById(id);
      orphan?.remove();
    };
  }, [definition, resolvedTheme, onRendered, onError]);

  //  Zoom / pan via wheel (optional)
  const [scale, setScale] = React.useState(1);
  const [translate, setTranslate] = React.useState({ x: 0, y: 0 });
  const isPanning = React.useRef(false);
  const lastPos = React.useRef({ x: 0, y: 0 });

  /* Attach zoom / pan event listeners via native events on the Stack ref */
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || !zoomable) return;

    const onWheel = (e: WheelEvent): void => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setScale((prev) => Math.min(Math.max(prev + delta, 0.25), 4));
    };

    const onMouseDown = (e: MouseEvent): void => {
      isPanning.current = true;
      lastPos.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent): void => {
      if (!isPanning.current) return;
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      lastPos.current = { x: e.clientX, y: e.clientY };
      setTranslate((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    };

    const onMouseUp = (): void => {
      isPanning.current = false;
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("mousedown", onMouseDown);
    el.addEventListener("mousemove", onMouseMove);
    el.addEventListener("mouseup", onMouseUp);
    el.addEventListener("mouseleave", onMouseUp);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("mousedown", onMouseDown);
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("mouseup", onMouseUp);
      el.removeEventListener("mouseleave", onMouseUp);
    };
  }, [zoomable]);

  // Reset zoom when definition changes
  React.useEffect(() => {
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  }, [definition]);

  /* Inject SVG HTML into the container ref (avoids dangerouslySetInnerHTML on a raw div) */
  React.useEffect(() => {
    const el = svgContainerRef.current;
    if (!el) return;
    el.innerHTML = svg ?? "";
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', ariaLabel ?? errorTitle);
  }, [ariaLabel, errorTitle, svg]);

  // Render
  const rootClass = [styles.root, className].filter(Boolean).join(" ");

  /* Loading state */
  if (loading) {
    return (
      <Stack
        className={rootClass}
        style={userStyles}
        alignItems="center"
        justifyContent="center"
        overflow="hidden"
        background={backgroundColor}
      >
        <Stack
          className={styles.loading}
          alignItems="center"
          justifyContent="center"
          padding="xxl"
        >
          {loadingContent ?? (
            <RenderSpinner size={"small"} label={loadingString} />
          )}
        </Stack>
      </Stack>
    );
  }

  /* Error state */
  if (error) {
    return (
      <Stack
        className={rootClass}
        style={userStyles}
        alignItems="center"
        justifyContent="center"
        overflow="hidden"
        background={backgroundColor}
      >
        {errorContent ? (
          errorContent(error)
        ) : (
          <ShowMessage
            message={errorMessage}
            messageType={EMessageType.ERROR}
          />
        )}
      </Stack>
    );
  }

  /* No content */
  if (!svg) {
    return (
      <Stack
        className={rootClass}
        style={userStyles}
        alignItems="center"
        justifyContent="center"
        overflow="hidden"
        background={backgroundColor}
      >
        <Stack
          className={styles.loading}
          alignItems="center"
          justifyContent="center"
          padding="xxl"
        >
          <Text>{noSource}</Text>
        </Stack>
      </Stack>
    );
  }

  /* Success – render the SVG */
  const svgContainerStyle: React.CSSProperties | undefined = zoomable
    ? {
        transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
        transformOrigin: "center center",
      }
    : undefined;

  return (
    <Stack
      ref={containerRef}
      className={rootClass}
      style={userStyles}
      alignItems="center"
      justifyContent="center"
      overflow={zoomable ? "auto" : "hidden"}
      background={backgroundColor}
    >
      <Stack
        ref={svgContainerRef}
        className={styles.svgContainer}
        alignItems="center"
        justifyContent="center"
        style={svgContainerStyle}
      >
        {/* SVG content injected via ref */}
        <></>
      </Stack>
    </Stack>
  );
};
