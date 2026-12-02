import React, { useMemo, useState } from 'react';
import { Button, Tooltip, tokens } from '@fluentui/react-components';
import { useCodeBlockStyles } from './useCodeBlockStyles';
import { Copy24Regular, Checkmark24Regular } from '@fluentui/react-icons';
import { Stack, TypographyControl, MarkdownRenderer } from '@spteck/spfx-react-controls';

interface CodeBlockProps {
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = 'tsx' }) => {
  const styles = useCodeBlockStyles();
  const [copied, setCopied] = useState(false);

  const handleCopy = (): void => {
    navigator.clipboard.writeText(code)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setCopied(false));
  };

  // Wrap the code in a markdown fenced code block so MarkdownRenderer renders it with syntax formatting
  const markdownContent = useMemo(
    () => `\`\`\`${language}\n${code}\n\`\`\``,
    [code, language]
  );

  return (
    <div className={styles.wrapper}>
      <Stack
        direction="horizontal"
        alignItems="center"
        justifyContent="space-between"
        padding="xs"
        className={styles.headerBar}
      >
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2}>{language}</TypographyControl>
        <Tooltip content={copied ? 'Copied!' : 'Copy code'} relationship="label">
          <Button
            appearance="subtle"
            size="small"
            icon={copied ? <Checkmark24Regular /> : <Copy24Regular />}
            onClick={handleCopy}
            aria-label={copied ? 'Copied' : 'Copy code'}
          />
        </Tooltip>
      </Stack>
      <div className={styles.codeBlock}>
        <MarkdownRenderer content={markdownContent} />
      </div>
    </div>
  );
};
