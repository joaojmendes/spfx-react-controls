import * as React from 'react';
import { Button, Card, CardHeader, Divider, tokens } from '@fluentui/react-components';
import { Code24Regular, DocumentBulletList24Regular, Eye24Regular } from '@fluentui/react-icons';
import { Stack } from '@spteck/spfx-react-controls/stack';
import { TypographyControl } from '@spteck/spfx-react-controls/typography-control';
import { CodeBlock } from './CodeBlock';
import { ControlProps, type IPropertyDefinition, type IPropertyGroup } from './ControlProps';
import { useShowcaseSectionStyles } from './useShowcaseSectionStyles';

export type {
  IInterfaceDefinition,
  IInterfaceProperty,
  IPropertyDefinition,
  IPropertyGroup,
} from './ControlProps';

export interface IShowcaseSectionProps {
  title: string;
  description?: string;
  code?: string;
  children: React.ReactNode;
  properties?: IPropertyDefinition[];
  /** Extra prop tables rendered below the main one, grouped by sub-component. */
  additionalProperties?: IPropertyGroup[];
  previewStyle?: React.CSSProperties;
}

type TabView = 'props' | 'preview' | 'code';

export const ShowcaseSection: React.FC<IShowcaseSectionProps> = ({
  title,
  description,
  code,
  children,
  properties,
  additionalProperties,
  previewStyle,
}) => {
  const styles = useShowcaseSectionStyles();
  const hasProps = properties !== undefined && properties.length > 0;
  const [activeTab, setActiveTab] = React.useState<TabView>('preview');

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
            {hasProps ? (
              <Button
                appearance={activeTab === 'props' ? 'subtle' : 'transparent'}
                size="small"
                icon={<DocumentBulletList24Regular />}
                onClick={() => setActiveTab('props')}
              >
                Props
              </Button>
            ) : null}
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

      {activeTab === 'props' && properties ? (
        <Stack direction="vertical" className={styles.propsArea}>
          <ControlProps properties={properties} additionalProperties={additionalProperties} />
        </Stack>
      ) : null}

      {activeTab === 'preview' ? (
        <Stack direction="vertical" className={styles.preview} style={previewStyle}>
          {children}
        </Stack>
      ) : null}

      {activeTab === 'code' ? (
        <Stack direction="vertical" className={styles.codeArea}>
          <Divider style={{ marginBottom: 16 }} />
          {code ? <CodeBlock code={code} /> : null}
        </Stack>
      ) : null}
    </Card>
  );
};
