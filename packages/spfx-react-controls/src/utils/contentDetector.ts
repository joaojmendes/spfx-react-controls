/**
 * Enum for content types
 */
export enum ContentType {
  HTML = 'html',
  MARKDOWN = 'markdown',
  ADAPTIVE_CARD = 'adaptiveCard',
  PLAIN_TEXT = 'plainText',
}

/**
 * Interface for content detection result
 */
export interface IContentDetectionResult {
  type: ContentType;
  content: string | object;
  confidence: number; // 0-1 score indicating confidence in detection
}

/**
 * Detects if content is valid JSON
 */
const isValidJSON = (text: string): boolean => {
  try {
    const parsed = JSON.parse(text);
    return typeof parsed === 'object' && parsed !== null;
  } catch {
    return false;
  }
};

/**
 * Detects if content is an Adaptive Card
 */
const isAdaptiveCard = (text: string): boolean => {
  try {
    const parsed = JSON.parse(text);
    // Adaptive Cards always have a type and version property
    return (
      parsed &&
      typeof parsed === 'object' &&
      (parsed.type === 'AdaptiveCard' || parsed.$schema?.includes('adaptivecards.io'))
    );
  } catch {
    return false;
  }
};

/**
 * Detects if content is HTML
 */
const isHTML = (text: string): boolean => {
  const trimmed = text.trim();
  
  // Check for common HTML patterns
  const htmlPatterns = [
    /^<!DOCTYPE\s+html/i,
    /^<html[\s>]/i,
    /^<\?xml/i,
    /<(div|span|p|h[1-6]|table|ul|ol|li|a|img|br|hr|strong|em|b|i)[\s>]/i,
  ];

  // Check if content starts and ends with HTML tags
  const hasHTMLTags = /<[^>]+>/.test(trimmed);
  const startsWithTag = /^<[^>]+>/.test(trimmed);
  
  // More sophisticated check: count opening tags
  const openTags = (trimmed.match(/<(?!\/)[^>]+>/g) || []).length;
  
  // If it has balanced tags or matches HTML patterns, likely HTML
  return (
    htmlPatterns.some(pattern => pattern.test(trimmed)) ||
    (hasHTMLTags && startsWithTag && openTags > 0)
  );
};

/**
 * Detects if content is Markdown
 */
const isMarkdown = (text: string): boolean => {
  const trimmed = text.trim();
  
  // Markdown patterns
  const markdownPatterns = [
    /^#{1,6}\s+.+$/m, // Headers
    /\*\*.*?\*\*/,     // Bold
    /\*.*?\*/,         // Italic
    /__.*?__/,         // Bold (underscore)
    /_.*?_/,           // Italic (underscore)
    /\[.*?\]\(.*?\)/,  // Links
    /^\s*[-*+]\s+/m,   // Unordered lists
    /^\s*\d+\.\s+/m,   // Ordered lists
    /`[^`]+`/,         // Inline code
    /^```/m,           // Code blocks
    /^\|.*\|.*\|$/m,   // Tables
    /^>\s+/m,          // Blockquotes
    /^\s*---\s*$/m,    // Horizontal rules
  ];

  // Check for markdown patterns
  const hasMarkdownSyntax = markdownPatterns.some(pattern => pattern.test(trimmed));
  
  // Additional heuristic: markdown typically doesn't have HTML opening tags at the start
  const startsWithHTMLTag = /^<[^>]+>/.test(trimmed);
  
  return hasMarkdownSyntax && !startsWithHTMLTag;
};

/**
 * Calculates confidence score based on pattern matches
 */
const calculateConfidence = (
  text: string,
  patterns: RegExp[],
  isNegativeCheck = false
): number => {
  const matches = patterns.filter(pattern => pattern.test(text)).length;
  const score = matches / patterns.length;
  return isNegativeCheck ? 1 - score : score;
};

/**
 * Detects the format/type of content and returns the result
 * @param content - The content to analyze
 * @returns Detection result with type, content, and confidence
 */
export const detectContentType = (content: string | object): IContentDetectionResult => {
  // Handle object input (already parsed)
  if (typeof content === 'object' && content !== null) {
    const contentObj = content as any;
    if (contentObj.type === 'AdaptiveCard' || contentObj.$schema?.includes('adaptivecards.io')) {
      return {
        type: ContentType.ADAPTIVE_CARD,
        content: content,
        confidence: 1.0,
      };
    }
    // If it's an object but not an Adaptive Card, convert to JSON string
    content = JSON.stringify(content, null, 2);
  }

  const text = content as string;
  const trimmed = text.trim();

  // Empty or very short content
  if (!trimmed || trimmed.length < 3) {
    return {
      type: ContentType.PLAIN_TEXT,
      content: text,
      confidence: 1.0,
    };
  }

  // Check for Adaptive Card (highest priority after JSON validation)
  if (isValidJSON(trimmed) && isAdaptiveCard(trimmed)) {
    return {
      type: ContentType.ADAPTIVE_CARD,
      content: JSON.parse(trimmed),
      confidence: 1.0,
    };
  }

  // Check for HTML
  if (isHTML(trimmed)) {
    const htmlPatterns = [
      /^<!DOCTYPE\s+html/i,
      /^<html[\s>]/i,
      /<(div|span|p|h[1-6]|table|ul|ol|li)[\s>]/i,
    ];
    const confidence = Math.max(
      0.7,
      calculateConfidence(trimmed, htmlPatterns)
    );
    
    return {
      type: ContentType.HTML,
      content: text,
      confidence,
    };
  }

  // Check for Markdown
  if (isMarkdown(trimmed)) {
    const markdownPatterns = [
      /^#{1,6}\s+.+$/m,
      /\*\*.*?\*\*/,
      /\[.*?\]\(.*?\)/,
      /^\s*[-*+]\s+/m,
      /`[^`]+`/,
      /^```/m,
      /^\|.*\|.*\|$/m,
    ];
    const confidence = Math.max(
      0.6,
      calculateConfidence(trimmed, markdownPatterns)
    );
    
    return {
      type: ContentType.MARKDOWN,
      content: text,
      confidence,
    };
  }

  // Default to plain text
  return {
    type: ContentType.PLAIN_TEXT,
    content: text,
    confidence: 0.5,
  };
};

/**
 * Detects content type with a simpler API that just returns the type
 */
export const getContentType = (content: string | object): ContentType => {
  return detectContentType(content).type;
};
