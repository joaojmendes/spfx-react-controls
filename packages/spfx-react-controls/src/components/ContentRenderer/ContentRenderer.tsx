import * as React from 'react';
import DOMPurify from 'dompurify';
import { makeStyles, tokens } from '@fluentui/react-components';
import { ContentType, detectContentType, IContentDetectionResult } from '../../utils/contentDetector';
import { MarkdownRenderer } from '../MarkdownRenderer';
import { AdaptiveCardHost } from '../adaptiveCardHost';
import { AdaptiveCardHostThemeType } from '../adaptiveCardHost/models/AdaptiveCardHostThemeType';
import { IContentRendererProps } from './IContentRendererProps';
import { useLogging } from '../../hooks/useLogging';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';

const useStyles = makeStyles({
  plainText: {
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    color: tokens.colorNeutralForeground1,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  htmlContent: {
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    color: tokens.colorNeutralForeground1,
    '& p': {
      marginTop: '0',
      marginBottom: tokens.spacingVerticalM,
    },
    '& h1, & h2, & h3, & h4, & h5, & h6': {
      marginTop: tokens.spacingVerticalL,
      marginBottom: tokens.spacingVerticalM,
      fontWeight: tokens.fontWeightSemibold,
    },
    '& table': {
      borderCollapse: 'collapse',
      width: '100%',
      marginBottom: tokens.spacingVerticalM,
    },
    '& th, & td': {
      border: `1px solid ${tokens.colorNeutralStroke1}`,
      padding: tokens.spacingHorizontalS,
      textAlign: 'left',
    },
    '& th': {
      backgroundColor: tokens.colorNeutralBackground3,
      fontWeight: tokens.fontWeightSemibold,
    },
     "& a": {
    color: tokens.colorBrandForegroundLink,
  },
  },
  debugBadge: {
    display: 'inline-block',
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    marginBottom: tokens.spacingVerticalS,
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusSmall,
    fontSize: tokens.fontSizeBase200,
    fontFamily: tokens.fontFamilyMonospace,
    color: tokens.colorNeutralForeground2,
  },
  adaptiveCardWrapper: {
    width: '100%',
  },
});

/**
 * ContentRenderer - Intelligently detects and renders content in the appropriate format
 * Supports: Markdown, HTML, Adaptive Cards, and Plain Text
 */
export const ContentRenderer: React.FC<IContentRendererProps> = ({
  content,
  forceType,
  onTypeDetected,
  context,
  theme = AdaptiveCardHostThemeType.SharePoint,
  fluentTheme,
  onAdaptiveCardAction,
  className,
  debug = false,
}) => {
  const styles = useStyles();
  const { error: logError } = useLogging();
  const commonStrings = useCommonStrings();
  const [detectionResult, setDetectionResult] = React.useState<IContentDetectionResult | null>(null);

  React.useEffect(() => {
    // If content is already a React node, skip detection
    if (React.isValidElement(content)) {
      return;
    }

    // Skip if content is not string or object
    if (typeof content !== 'string' && typeof content !== 'object') {
      return;
    }

    // Perform content type detection
    const result = detectContentType(content as string | object);
    setDetectionResult(result);

    // Notify parent component
    if (onTypeDetected) {
      onTypeDetected(result);
    }
  }, [content, onTypeDetected]);

  // If content is a React element (like LoadingDots), render it directly
  if (React.isValidElement(content)) {
    return <>{content}</>;
  }

  // Use forced type or detected type
  const contentType = forceType || detectionResult?.type;
  const actualContent = detectionResult?.content || content;

  // Render debug badge if enabled
  const renderDebugBadge = () => {
    if (!debug || !detectionResult) return null;
    return (
      <div className={styles.debugBadge}>
        {commonStrings.type}: {detectionResult.type} | {commonStrings.confidence}: {(detectionResult.confidence * 100).toFixed(0)}%
      </div>
    );
  };

  // Render based on detected or forced type
  const renderContent = () => {
    switch (contentType) {
      case ContentType.MARKDOWN:
        return (
          <MarkdownRenderer 
            content={actualContent as string} 
            className={className}
          />
        );

      case ContentType.HTML:
        return (
          <div
            className={` ${className || ''}`}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(actualContent as string) }}
          />
        );

      case ContentType.ADAPTIVE_CARD:
        return (
          <div className={`${styles.adaptiveCardWrapper} ${className || ''}`}>
            <AdaptiveCardHost
              card={typeof actualContent === 'string' ? JSON.parse(actualContent) : actualContent}
              context={context}
              theme={fluentTheme}
              themeType={theme}
              onInvokeAction={onAdaptiveCardAction || (() => {})}
              onError={(err) => logError(commonStrings.adaptiveCardError, err instanceof Error ? err : undefined)}
            />
          </div>
        );

      case ContentType.PLAIN_TEXT:
      default:
        return (
          <div className={`${styles.plainText} ${className || ''}`}>
            {actualContent as string}
          </div>
        );
    }
  };

  return (
    <>
      {renderDebugBadge()}
      {renderContent()}
    </>
  );
};

export default ContentRenderer;
