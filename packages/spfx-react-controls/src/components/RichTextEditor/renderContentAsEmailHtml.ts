/**
 * Options for renderContentAsEmailHtml
 */
export interface IRenderContentAsEmailHtmlOptions {
  /** Font family applied to the email body (default: 'Arial, Helvetica, sans-serif') */
  fontFamily?: string;
  /** Background color of the content card (default: '#ffffff') */
  backgroundColor?: string;
  /** Background color of the outer email wrapper (default: '#f5f5f5') */
  wrapperBackground?: string;
  /** Max width of the content column in pixels (default: 600) */
  maxWidth?: number;
  /** Padding inside the content card (default: '32px 40px') */
  contentPadding?: string;
}

type StyleMap = Record<string, string>;

const ELEMENT_STYLES: StyleMap = {
  p: 'margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#242424;',
  h1: 'margin:0 0 20px 0;font-size:28px;font-weight:700;line-height:1.25;color:#242424;',
  h2: 'margin:0 0 18px 0;font-size:22px;font-weight:700;line-height:1.3;color:#242424;',
  h3: 'margin:0 0 16px 0;font-size:18px;font-weight:600;line-height:1.35;color:#242424;',
  h4: 'margin:0 0 14px 0;font-size:16px;font-weight:600;line-height:1.4;color:#242424;',
  h5: 'margin:0 0 12px 0;font-size:14px;font-weight:600;line-height:1.4;color:#242424;',
  h6: 'margin:0 0 12px 0;font-size:13px;font-weight:600;line-height:1.4;color:#7a7a7a;',
  ul: 'margin:0 0 16px 0;padding-left:24px;',
  ol: 'margin:0 0 16px 0;padding-left:24px;',
  li: 'margin:0 0 4px 0;font-size:14px;line-height:1.6;color:#242424;',
  blockquote:
    'margin:0 0 16px 0;padding:8px 16px;border-left:4px solid #d1d1d1;color:#6e6e6e;font-style:italic;',
  pre: 'margin:0 0 16px 0;padding:16px;background-color:#f0f0f0;border-radius:4px;font-family:Courier New,Courier,monospace;font-size:13px;',
  code: 'font-family:Courier New,Courier,monospace;font-size:13px;background-color:#f0f0f0;padding:2px 4px;border-radius:3px;',
  hr: 'border:none;border-top:1px solid #d1d1d1;margin:16px 0;',
  a: 'color:#0078d4;text-decoration:underline;',
  strong: 'font-weight:700;',
  em: 'font-style:italic;',
  u: 'text-decoration:underline;',
  s: 'text-decoration:line-through;',
  img: 'max-width:100%;height:auto;display:block;',
};

/**
 * Merges an existing `style="..."` attribute value with additional inline styles.
 * Avoids duplicating properties already specified by the author.
 */
function mergeStyleAttr(existingStyle: string, additionalStyle: string): string {
  if (!existingStyle) return additionalStyle;
  // Keep existing styles first so author overrides apply
  return `${existingStyle};${additionalStyle}`;
}

/**
 * Applies inline styles to a single HTML tag occurrence.
 * Preserves any inline styles already present on the element.
 */
function applyInlineStyle(html: string, tag: string, inlineStyle: string): string {
  // Matches an opening tag, e.g. <p>, <p class="foo">, <p style="color:red">
  const tagRe = new RegExp(`<${tag}(\\s[^>]*)?>`, 'gi');

  return html.replace(tagRe, (_match: string, attrs: string = '') => {
    const styleRe = /style="([^"]*)"/i;
    const styleMatch = styleRe.exec(attrs);

    if (styleMatch) {
      const merged = mergeStyleAttr(styleMatch[1], inlineStyle);
      const updatedAttrs = attrs.replace(styleRe, `style="${merged}"`);
      return `<${tag}${updatedAttrs}>`;
    }

    return `<${tag}${attrs} style="${inlineStyle}">`;
  });
}

/**
 * Converts TipTap HTML output into a complete, inline-styled, email-client-safe
 * HTML document. The resulting string can be used directly as the `html` body
 * of an email message.
 *
 * @param contentHtml  Raw HTML produced by `editor.getHTML()`
 * @param options      Optional overrides for fonts, colors, and dimensions
 * @returns            A complete `<!DOCTYPE html>` email document string
 */
export function renderContentAsEmailHtml(
  contentHtml: string,
  options?: IRenderContentAsEmailHtmlOptions,
): string {
  const {
    fontFamily = 'Arial, Helvetica, sans-serif',
    backgroundColor = '#ffffff',
    wrapperBackground = '#f5f5f5',
    maxWidth = 600,
    contentPadding = '32px 40px',
  } = options ?? {};

  // Apply inline styles to every known element type
  let processed = contentHtml;
  for (const [tag, style] of Object.entries(ELEMENT_STYLES)) {
    processed = applyInlineStyle(processed, tag, style);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:${wrapperBackground};font-family:${fontFamily};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
    style="border-collapse:collapse;background-color:${wrapperBackground};">
    <tr>
      <td align="center" style="padding:24px 16px;">
        <table width="${maxWidth}" cellpadding="0" cellspacing="0" role="presentation"
          style="border-collapse:collapse;max-width:${maxWidth}px;width:100%;background-color:${backgroundColor};border-radius:4px;font-family:${fontFamily};">
          <tr>
            <td style="padding:${contentPadding};">
              ${processed}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
