import * as React from 'react';
import {
  Badge,
  Card,
  MessageBar,
  MessageBarBody,
  tokens,
} from '@fluentui/react-components';
import {
  AddRegular,
  DeleteRegular,
  EditRegular,
} from '@fluentui/react-icons';
import {
  Stack,
  TermSetNavigation,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import type {
  ITermSetNavigationAction,
  TermSetNavigationTerm,
} from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { termSetNavigationProps } from '../../data/componentProps';
import { termSetNavigationBasicCode } from '../../data/termSetNavigationShowcaseCodeSamples';
import {
  MOCK_TERM_SET_ID,
  mockLoadTerms,
} from '../../data/pickerMockData';

const ACTIONS: ITermSetNavigationAction[] = [
  { key: 'add', text: 'Add', icon: <AddRegular /> },
  { key: 'edit', text: 'Edit', icon: <EditRegular /> },
  { key: 'remove', text: 'Remove', icon: <DeleteRegular /> },
];

const formatTermPath = (path: string): string =>
  path.split('|').map((part) => part.trim()).filter(Boolean).join(' / ');

export const TermSetNavigationShowcase: React.FC = () => {
  const [selected, setSelected] = React.useState<TermSetNavigationTerm>();
  const [lastAction, setLastAction] = React.useState<string>();

  const handleAction = React.useCallback(
    (term: TermSetNavigationTerm, action: string): void => {
      setLastAction(`${action}: ${formatTermPath(term.path)}`);
    },
    [],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="TermSetNavigation"
        description="A Fluent UI 2 term-set navigation tree with lazy paging, single selection and per-term actions."
        badge="New"
      />

      <ShowcaseSection
        title="Term-set navigation with actions"
        description="Reuses TaxonomyPicker's lazy data layer and TreeControl. Expand a branch, select a term, or open its Fluent context menu."
        code={termSetNavigationBasicCode}
        properties={termSetNavigationProps}
        previewStyle={{ width: '100%' }}
      >
        <Card appearance="outline" size="large">
          <Stack direction="vertical" gap="m" width="100%">
            <TermSetNavigation
              termSetId={MOCK_TERM_SET_ID}
              label="Corporate taxonomy"
              loadTerms={mockLoadTerms}
              showContextMenu
              contextMenuItems={ACTIONS}
              onSelected={setSelected}
              onSelectedTermAction={handleAction}
              maxHeight={440}
            />

            <Stack direction="vertical" gap="xs" alignItems="flex-start" width="100%">
              <Badge appearance="tint" color="informative">
                {selected ? formatTermPath(selected.path) : 'No term selected'}
              </Badge>
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
                block
                wrap
              >
                {lastAction ?? 'Choose Add, Edit or Remove from a term menu.'}
              </TypographyControl>
            </Stack>

            <MessageBar intent="info" layout="multiline">
              <MessageBarBody style={{ minWidth: 0 }}>
                <TypographyControl fontSize="s" wrap>
                  Root terms load immediately. Child terms are requested only when
                  their branch expands, and the selection/action callbacks receive
                  the structured term object.
                </TypographyControl>
              </MessageBarBody>
            </MessageBar>
          </Stack>
        </Card>
      </ShowcaseSection>
    </Stack>
  );
};

export default TermSetNavigationShowcase;
