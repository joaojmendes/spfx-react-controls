import React, { useCallback, useMemo, useState } from 'react';
import { Button, tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, TreeControl, TypographyControl } from '@spteck/spfx-react-controls';
import type { ITreeControlChildrenPage, ITreeControlNode } from '@spteck/spfx-react-controls';
import { treeControlProps } from '../../data/componentProps';
import {
  MOCK_TAXONOMY_NODES,
  MOCK_TAXONOMY_ROOT_COUNT,
  createFlakyTreeLoader,
  mockLoadTaxonomyChildren,
} from '../../data/treeControlShowcaseData';
import {
  treeControlBasicCode,
  treeControlDisabledCode,
  treeControlErrorCode,
  treeControlExpandedCode,
  treeControlIndentCode,
  treeControlMultipleCode,
  treeControlPagingCode,
  treeControlSingleCode,
} from '../../data/treeControlShowcaseCodeSamples';

const selectionStyle: React.CSSProperties = {
  color: tokens.colorNeutralForeground2,
  fontSize: tokens.fontSizeBase200,
  wordBreak: 'break-word',
};

/** Small static tree used by the section that does not need lazy loading. */
const STATIC_NODES: ITreeControlNode[] = [
  {
    value: 'docs',
    text: 'Documents',
    hasChildren: true,
    children: [
      { value: 'docs/contracts', text: 'Contracts' },
      { value: 'docs/policies', text: 'Policies' },
    ],
  },
  { value: 'images', text: 'Images' },
];

/** No-op loader for the static tree, which never needs to fetch. */
const staticLoader = async (): Promise<ITreeControlChildrenPage> => ({
  nodes: [],
  hasMore: false,
});

export const TreeControlShowcase: React.FC = () => {
  const [single, setSingle] = useState<string[]>([]);
  const [multiple, setMultiple] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string[]>(['root/Electronics']);
  const [flakyKey, setFlakyKey] = useState(0);
  const [flakyLoader, setFlakyLoader] = useState(() => createFlakyTreeLoader(1));

  const resetFlakyDemo = useCallback((): void => {
    setFlakyLoader(() => createFlakyTreeLoader(1));
    setFlakyKey((value) => value + 1);
  }, []);

  const handleSingleChange = useCallback((values: string[]): void => {
    setSingle(values);
  }, []);

  const handleMultipleChange = useCallback((values: string[]): void => {
    setMultiple(values);
  }, []);

  const handleExpandedChange = useCallback((values: string[]): void => {
    setExpanded(values);
  }, []);

  const electronicsChildren = useMemo(
    () => MOCK_TAXONOMY_NODES.filter((node) => node.value === 'root/Electronics'),
    [],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="TreeControl"
        description="A standalone, data-source-agnostic tree with per-node lazy loading, infinite scroll and single or multiple selection. Children are fetched the first time a node is expanded, and because each node owns its own state, expanding one branch never re-renders or reloads the rest of the tree."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Basic"
        description={`${MOCK_TAXONOMY_ROOT_COUNT} root nodes. Expanding a node calls loadChildren once for that node only — the rest of the tree is untouched.`}
        properties={treeControlProps}
        code={treeControlBasicCode}
      >
        <TreeControl
          nodes={MOCK_TAXONOMY_NODES}
          loadChildren={mockLoadTaxonomyChildren}
          label="Product taxonomy"
        />
      </ShowcaseSection>

      {/* Single selection */}
      <ShowcaseSection
        title="Single selection"
        description="selectionMode defaults to single: circular checkboxes and at most one selected node."
        properties={treeControlProps}
        code={treeControlSingleCode}
      >
        <Stack direction="vertical" gap="m">
          <TreeControl
            nodes={MOCK_TAXONOMY_NODES}
            loadChildren={mockLoadTaxonomyChildren}
            selectionMode="single"
            label="Choose a category"
            selectedValues={single}
            onSelectionChange={handleSingleChange}
          />
          <TypographyControl style={selectionStyle}>
            {single.length > 0 ? `Selected: ${single[0]}` : 'No category selected yet.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Multiple selection */}
      <ShowcaseSection
        title="Multiple selection"
        description="selectionMode switches the checkboxes to square and lets several nodes be selected at once. Selection is reported as values plus the resolved nodes."
        properties={treeControlProps}
        code={treeControlMultipleCode}
      >
        <Stack direction="vertical" gap="m">
          <TreeControl
            nodes={MOCK_TAXONOMY_NODES}
            loadChildren={mockLoadTaxonomyChildren}
            selectionMode="multiple"
            label="Choose categories"
            selectedValues={multiple}
            onSelectionChange={handleMultipleChange}
          />
          <TypographyControl style={selectionStyle}>
            {multiple.length > 0
              ? `${multiple.length} selected: ${multiple.join(', ')}`
              : 'Select one or more categories.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Controlled expansion */}
      <ShowcaseSection
        title="Controlled expansion"
        description="expandedValues and onExpandedChange make the open set controlled, so the host can persist or restore it."
        properties={treeControlProps}
        code={treeControlExpandedCode}
      >
        <Stack direction="vertical" gap="m">
          <TreeControl
            nodes={MOCK_TAXONOMY_NODES}
            loadChildren={mockLoadTaxonomyChildren}
            expandedValues={expanded}
            onExpandedChange={handleExpandedChange}
            label="Expanded nodes are controlled"
          />
          <TypographyControl style={selectionStyle}>
            {expanded.length > 0 ? `Expanded: ${expanded.join(', ')}` : 'Nothing expanded.'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Infinite scroll */}
      <ShowcaseSection
        title="Infinite scroll and paging"
        description="The Electronics branch holds 30 children. With pageSize 10 the first page renders immediately and the rest load as you scroll — or via the Load more button."
        properties={treeControlProps}
        code={treeControlPagingCode}
      >
        <TreeControl
          nodes={MOCK_TAXONOMY_NODES}
          loadChildren={mockLoadTaxonomyChildren}
          pageSize={10}
          loadMoreMessage="Load more categories"
          label="Paged children"
        />
      </ShowcaseSection>

      {/* Indentation */}
      <ShowcaseSection
        title="Indentation"
        description="indentSize is the extra padding applied per level. Because the chevron is a fixed-width flex item, a child's label starts exactly where its parent's label starts."
        properties={treeControlProps}
        code={treeControlIndentCode}
      >
        <Stack direction="horizontal" gap="l" wrap>
          <TreeControl
            nodes={electronicsChildren}
            loadChildren={mockLoadTaxonomyChildren}
            indentSize={20}
            defaultExpandedValues={['root/Electronics']}
            label="indentSize 20 (default)"
            width={280}
          />
          <TreeControl
            nodes={electronicsChildren}
            loadChildren={mockLoadTaxonomyChildren}
            indentSize={36}
            defaultExpandedValues={['root/Electronics']}
            label="indentSize 36"
            width={280}
          />
        </Stack>
      </ShowcaseSection>

      {/* Static children */}
      <ShowcaseSection
        title="Static children"
        description="Provide children directly on a node to skip loading for that branch. Nodes without children and without hasChildren render as leaves with no chevron."
        properties={treeControlProps}
        code={treeControlBasicCode}
      >
        <TreeControl
          nodes={STATIC_NODES}
          loadChildren={staticLoader}
          defaultExpandedValues={['docs']}
          label="Inline children"
        />
      </ShowcaseSection>

      {/* Error and retry */}
      <ShowcaseSection
        title="Error handling and retry"
        description="The loader rejects once to simulate a throttled request. The tree surfaces the error inline and the retry action recovers."
        properties={treeControlProps}
        code={treeControlErrorCode}
      >
        <Stack direction="vertical" gap="m">
          <TreeControl
            key={flakyKey}
            nodes={MOCK_TAXONOMY_NODES}
            loadChildren={flakyLoader}
            errorMessage="Could not load categories."
            retryMessage="Try again"
            label="Throttled on first expand"
          />
          <Stack direction="horizontal" gap="s" alignItems="center">
            <TypographyControl style={selectionStyle}>
              Expand a node to trigger the simulated failure, then press retry.
            </TypographyControl>
            <Button appearance="subtle" size="small" onClick={resetFlakyDemo}>
              Reset demo
            </Button>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* Disabled */}
      <ShowcaseSection
        title="Disabled"
        description="disabled blocks selection and expansion while keeping the tree readable."
        properties={treeControlProps}
        code={treeControlDisabledCode}
      >
        <TreeControl
          nodes={MOCK_TAXONOMY_NODES}
          loadChildren={mockLoadTaxonomyChildren}
          defaultExpandedValues={['root/Electronics']}
          disabled
          label="Read-only tree"
        />
      </ShowcaseSection>
    </Stack>
  );
};
