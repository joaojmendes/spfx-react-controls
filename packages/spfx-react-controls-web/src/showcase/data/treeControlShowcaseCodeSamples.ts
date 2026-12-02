/**
 * treeControlShowcaseCodeSamples.ts
 *
 * Code snippets rendered by the `TreeControl` showcase sections.
 */

export const treeControlBasicCode = `import { TreeControl, type ITreeControlNode } from '@spteck/spfx-react-controls';

const nodes: ITreeControlNode[] = [
  { value: 'root/Electronics', text: 'Electronics', hasChildren: true },
  { value: 'root/Apparel', text: 'Apparel', hasChildren: true },
];

<TreeControl
  nodes={nodes}
  // Called once per node, on first expand. Return the next page.
  loadChildren={async (node, skip, top) => {
    const page = await getChildren(node.value, skip, top);
    return { nodes: page.items, hasMore: page.hasMore };
  }}
  onSelectionChange={(values, selected) => console.log(values, selected)}
/>`;

export const treeControlSingleCode = `import { useState } from 'react';
import { TreeControl } from '@spteck/spfx-react-controls';

const [selected, setSelected] = useState<string[]>([]);

<TreeControl
  nodes={nodes}
  loadChildren={loadChildren}
  selectionMode="single"
  label="Choose a category"
  selectedValues={selected}
  onSelectionChange={(values) => setSelected(values)}
/>`;

export const treeControlMultipleCode = `import { useState } from 'react';
import { TreeControl } from '@spteck/spfx-react-controls';

const [selected, setSelected] = useState<string[]>([]);

<TreeControl
  nodes={nodes}
  loadChildren={loadChildren}
  selectionMode="multiple"
  label="Choose categories"
  selectedValues={selected}
  onSelectionChange={(values) => setSelected(values)}
/>`;

export const treeControlExpandedCode = `import { useState } from 'react';
import { TreeControl } from '@spteck/spfx-react-controls';

const [expanded, setExpanded] = useState<string[]>(['root/Electronics']);

<TreeControl
  nodes={nodes}
  loadChildren={loadChildren}
  // Controlled expansion: the host owns which nodes are open.
  expandedValues={expanded}
  onExpandedChange={(values) => setExpanded(values)}
/>`;

export const treeControlIndentCode = `import { TreeControl } from '@spteck/spfx-react-controls';

// indentSize is the extra padding applied per level. Because the chevron is a
// fixed-width flex item, a child's label starts exactly where its parent's
// label starts.
<TreeControl
  nodes={nodes}
  loadChildren={loadChildren}
  indentSize={28}
/>`;

export const treeControlPagingCode = `import { TreeControl } from '@spteck/spfx-react-controls';

// pageSize controls how many children are requested per call. Scrolling to the
// bottom of a node's children requests the next page automatically; the
// "Load more" button is always available as a fallback.
<TreeControl
  nodes={nodes}
  loadChildren={async (node, skip, top) => {
    const page = await getChildren(node.value, skip, top);
    return {
      nodes: page.items,
      hasMore: page.hasMore,
      // Advance the offset by the raw rows the page covered, not by the
      // number of items you kept after filtering.
      consumedHits: page.consumedHits,
    };
  }}
  pageSize={10}
  loadMoreMessage="Load more categories"
/>`;

export const treeControlErrorCode = `import { TreeControl } from '@spteck/spfx-react-controls';

// A rejected loadChildren renders an inline message with a retry action
// instead of breaking the tree.
<TreeControl
  nodes={nodes}
  loadChildren={flakyLoader}
  errorMessage="Could not load categories."
  retryMessage="Try again"
/>`;

export const treeControlDisabledCode = `import { TreeControl } from '@spteck/spfx-react-controls';

// disabled blocks selection and expansion while keeping the tree readable.
<TreeControl nodes={nodes} loadChildren={loadChildren} disabled />`;
