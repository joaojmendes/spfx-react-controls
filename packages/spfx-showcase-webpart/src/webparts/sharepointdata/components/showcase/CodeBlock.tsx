import * as React from 'react';
import { Button, Tooltip, tokens } from '@fluentui/react-components';
import { Checkmark24Regular, Copy24Regular } from '@fluentui/react-icons';
import { Stack } from '@spteck/spfx-react-controls/stack';
import { TypographyControl } from '@spteck/spfx-react-controls/typography-control';
import { MarkdownRenderer } from '@spteck/spfx-react-controls/markdown-renderer';
import { useCodeBlockStyles } from './useCodeBlockStyles';

export interface ICodeBlockProps {
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<ICodeBlockProps> = ({ code, language = 'tsx' }) => {
  const styles = useCodeBlockStyles();
  const [copied, setCopied] = React.useState<boolean>(false);

  const handleCopy = React.useCallback((): void => {
    navigator.clipboard
      .writeText(code)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => setCopied(false));
  }, [code]);

  const markdownContent = React.useMemo(
    () => `\`\`\`${language}\n${code}\n\`\`\``,
    [code, language],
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
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2}>
          {language}
        </TypographyControl>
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
