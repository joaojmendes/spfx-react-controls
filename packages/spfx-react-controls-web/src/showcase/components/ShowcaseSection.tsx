import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  Button,
  Divider,
  tokens,
} from '@fluentui/react-components';
import { useShowcaseSectionStyles } from './useShowcaseSectionStyles';
import {
  Code24Regular,
  Eye24Regular,
  DocumentBulletList24Regular,
} from '@fluentui/react-icons';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { CodeBlock } from './CodeBlock';
import { ControlProps } from './ControlProps';
import type { ControlPropsProps } from './ControlProps';

// Re-export types so existing imports from ShowcaseSection keep working
export type { IInterfaceProperty, IInterfaceDefinition, IPropertyDefinition, IPropertyGroup, ControlPropsProps } from './ControlProps';

interface ShowcaseSectionProps extends Partial<ControlPropsProps> {
  title: string;
  description?: string;
  code?: string;
  children: React.ReactNode;
  previewStyle?: React.CSSProperties;
}

type TabView = 'props' | 'preview' | 'code';

export const ShowcaseSection: React.FC<ShowcaseSectionProps> = ({
  title,
  description,
  code,
  children,
  properties,
  additionalProperties,
  previewStyle,
}) => {
  const styles = useShowcaseSectionStyles();
  const hasProps = (properties && properties.length > 0) || (additionalProperties && additionalProperties.length > 0);
  const [activeTab, setActiveTab] = useState<TabView>('preview');

  return (
    <Card className={styles.card} size="large">
      <CardHeader
        className={styles.header}
        header={
          <TypographyControl fontWeight="semibold" fontSize="m">
            {title}
          </TypographyControl>
        }
        description={
          description ? (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
              className={styles.descriptionText}
            >
              {description}
            </TypographyControl>
          ) : undefined
        }
        action={
          <Stack direction="horizontal" gap="xs" wrap width="100%">
            {hasProps && (
              <Button
                appearance={activeTab === 'props' ? 'subtle' : 'transparent'}
                size="small"
                icon={<DocumentBulletList24Regular />}
                onClick={() => setActiveTab('props')}
              >
                Props
              </Button>
            )}
            <Button
              appearance={activeTab === 'preview' ? 'subtle' : 'transparent'}
              size="small"
              icon={<Eye24Regular />}
              onClick={() => setActiveTab('preview')}
            >
              Preview
            </Button>
            <Button
              appearance={activeTab === 'code' ? 'subtle' : 'transparent'}
              size="small"
              icon={<Code24Regular />}
              onClick={() => setActiveTab('code')}
            >
              Code
            </Button>
          </Stack>
        }
      />

      {activeTab === 'props' && hasProps && (
        <Stack direction="vertical" className={styles.propsArea}>
          <ControlProps properties={properties ?? []} additionalProperties={additionalProperties} />
        </Stack>
      )}

      {activeTab === 'preview' && (
        <Stack direction="vertical" className={styles.preview} style={previewStyle}>
          {children}
        </Stack>
      )}

      {activeTab === 'code' && (
        <Stack direction="vertical" className={styles.codeArea}>
          <Divider style={{ marginBottom: 16 }} />
          {code && <CodeBlock code={code} />}
        </Stack>
      )}
    </Card>
  );
};
