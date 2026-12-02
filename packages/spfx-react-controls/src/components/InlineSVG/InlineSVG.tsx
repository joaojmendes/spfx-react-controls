import React, { useEffect, useMemo, useRef } from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { IInlineSVGProps } from './IInlineSVGProps';
import { useInlineSVG, processSVG } from './useInlineSVG';
import { useInlineSVGStyles } from './useInlineSVGStyles';

export const InlineSVG: React.FC<IInlineSVGProps> = React.memo(
  ({
    src,
    cacheRequests = true,
    title,
    description,
    uniquifyIDs = false,
    uniqueHash,
    baseURL,
    preProcessor,
    fetchOptions,
    loader,
    children,
    innerRef,
    onLoad,
    onError,
    width,
    height,
    className,
    style,
  }) => {
    const styles = useInlineSVGStyles();
    const containerRef = useRef<HTMLDivElement>(null);
    const onLoadRef = useRef(onLoad);
    onLoadRef.current = onLoad;

    const { content, status, isCached } = useInlineSVG({
      src,
      cacheRequests,
      fetchOptions,
      onError,
    });

    const processedSVG = useMemo(() => {
      if (!content) return null;

      return processSVG({
        content,
        preProcessor,
        title,
        description,
        uniquifyIDs,
        uniqueHash,
        baseURL,
        width,
        height,
      });
    }, [content, preProcessor, title, description, uniquifyIDs, uniqueHash, baseURL, width, height]);

    // Set innerRef to the rendered SVG element
    useEffect(() => {
      if (!containerRef.current || !processedSVG) return;

      const svg = containerRef.current.querySelector('svg');

      if (!svg || !innerRef) return;

      if (typeof innerRef === 'function') {
        innerRef(svg as SVGSVGElement);
      } else {
        (innerRef as React.MutableRefObject<SVGSVGElement | null>).current =
          svg as SVGSVGElement;
      }
    }, [processedSVG, innerRef]);

    // Call onLoad after successful processing
    useEffect(() => {
      if (processedSVG && status === 'loaded') {
        onLoadRef.current?.(src, isCached);
      }
    }, [processedSVG, status, src, isCached]);

    // Loading
    if (status === 'loading' || (status === 'idle' && !processedSVG)) {
      return <>{loader ?? null}</>;
    }

    // Error / Unsupported
    if (status === 'failed' || status === 'unsupported' || !processedSVG) {
      return <>{children ?? null}</>;
    }

    return (
      <div
        ref={containerRef}
        className={mergeClasses(styles.root, className)}
        style={style}
        dangerouslySetInnerHTML={{ __html: processedSVG }}
      />
    );
  },
);

InlineSVG.displayName = 'InlineSVG';
