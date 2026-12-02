/**
 * treeControlShowcaseData.ts
 *
 * Deterministic, data-source-agnostic mock data for the `TreeControl` showcase.
 *
 * `TreeControl` knows nothing about SharePoint — it only needs a list of root
 * nodes and a `loadChildren` callback. This file therefore models a generic
 * product taxonomy rather than folders, which makes the point that the control
 * is reusable for any hierarchical data.
 *
 * The loaders honour the documented contract:
 *   - `skip` is a 0-based offset over the node's children
 *   - `top` is the requested page size
 *   - `hasMore` reports whether another page exists
 *   - `consumedHits` reports how many raw rows the page covered
 */

import type { ITreeControlChildrenPage, ITreeControlNode } from '@spteck/spfx-react-controls';

/** Simulated network latency so loading states are observable. */
const MOCK_LATENCY_MS = 400;

const delay = (ms = MOCK_LATENCY_MS): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

interface ITaxonomySeed {
  /** Display name of the node. */
  name: string;
  /** Optional secondary label. */
  meta?: string;
  /** Child names, when the node has children. */
  children?: readonly string[];
}

/**
 * Taxonomy keyed by the node's path.
 *
 * The `Electronics` branch is deliberately wide so infinite scrolling is
 * observable at the default page size of 25.
 */
const TAXONOMY: Map<string, readonly ITaxonomySeed[]> = new Map<
  string,
  readonly ITaxonomySeed[]
>([
  [
    'root',
    [
      { name: 'Electronics', meta: '1,284 products', children: ['Audio', 'Cameras', 'Computers', 'Phones', 'Wearables'] },
      { name: 'Home & Garden', meta: '842 products', children: ['Furniture', 'Kitchen', 'Outdoor'] },
      { name: 'Apparel', meta: '2,105 products', children: ['Footwear', 'Outerwear', 'Shirts'] },
      { name: 'Sports', meta: '517 products', children: ['Cycling', 'Fitness', 'Water Sports'] },
      { name: 'Toys & Games', meta: '396 products', children: ['Board Games', 'Building Sets'] },
      { name: 'Books', meta: '9,730 products' },
      { name: 'Automotive', meta: '288 products', children: ['Parts', 'Tools'] },
      { name: 'Grocery', meta: '1,442 products' },
      { name: 'Health', meta: '673 products', children: ['Personal Care', 'Supplements'] },
      { name: 'Office', meta: '455 products', children: ['Paper', 'Printers'] },
    ],
  ],
  [
    'root/Electronics',
    [
      { name: 'Audio', meta: '312 products', children: ['Headphones', 'Speakers', 'Microphones'] },
      { name: 'Cameras', meta: '148 products', children: ['DSLR', 'Mirrorless', 'Action'] },
      { name: 'Computers', meta: '402 products', children: ['Laptops', 'Desktops', 'Monitors'] },
      { name: 'Phones', meta: '221 products', children: ['Android', 'iOS', 'Accessories'] },
      { name: 'Wearables', meta: '201 products', children: ['Fitness Trackers', 'Smart Watches'] },
      { name: 'Cables', meta: '96 products' },
      { name: 'Chargers', meta: '74 products' },
      { name: 'Docks', meta: '38 products' },
      { name: 'Keyboards', meta: '112 products' },
      { name: 'Mice', meta: '87 products' },
      { name: 'Networking', meta: '64 products', children: ['Routers', 'Switches'] },
      { name: 'Printers', meta: '53 products' },
      { name: 'Projectors', meta: '29 products' },
      { name: 'Scanners', meta: '18 products' },
      { name: 'Storage', meta: '141 products', children: ['External Drives', 'NAS'] },
      { name: 'Tablets', meta: '77 products' },
      { name: 'TVs', meta: '134 products' },
      { name: 'Webcams', meta: '41 products' },
      { name: 'Smart Home', meta: '189 products', children: ['Hubs', 'Lighting', 'Sensors'] },
      { name: 'Gaming', meta: '256 products', children: ['Consoles', 'Controllers'] },
      { name: 'VR Headsets', meta: '22 products' },
      { name: 'Drones', meta: '31 products' },
      { name: 'E-Readers', meta: '14 products' },
      { name: 'GPS Devices', meta: '19 products' },
      { name: 'Power Banks', meta: '68 products' },
      { name: 'Adapters', meta: '93 products' },
      { name: 'Hubs', meta: '47 products' },
      { name: 'Stands', meta: '58 products' },
      { name: 'Cases', meta: '126 products' },
      { name: 'Screen Protectors', meta: '84 products' },
    ],
  ],
  [
    'root/Electronics/Audio',
    [
      { name: 'Headphones', meta: '128 products', children: ['Over-Ear', 'In-Ear', 'Wireless'] },
      { name: 'Speakers', meta: '96 products', children: ['Bluetooth', 'Soundbars', 'Studio'] },
      { name: 'Microphones', meta: '88 products', children: ['Condenser', 'Dynamic', 'USB'] },
    ],
  ],
  [
    'root/Electronics/Audio/Headphones',
    [
      { name: 'Over-Ear', meta: '54 products' },
      { name: 'In-Ear', meta: '41 products' },
      { name: 'Wireless', meta: '33 products' },
    ],
  ],
  [
    'root/Electronics/Computers',
    [
      { name: 'Laptops', meta: '164 products', children: ['Business', 'Gaming', 'Ultrabooks'] },
      { name: 'Desktops', meta: '98 products' },
      { name: 'Monitors', meta: '140 products', children: ['4K', 'Ultrawide'] },
    ],
  ],
  [
    'root/Home & Garden',
    [
      { name: 'Furniture', meta: '312 products', children: ['Chairs', 'Desks', 'Sofas'] },
      { name: 'Kitchen', meta: '284 products', children: ['Cookware', 'Appliances'] },
      { name: 'Outdoor', meta: '246 products', children: ['Grills', 'Patio'] },
    ],
  ],
  [
    'root/Apparel',
    [
      { name: 'Footwear', meta: '612 products', children: ['Boots', 'Sneakers'] },
      { name: 'Outerwear', meta: '488 products' },
      { name: 'Shirts', meta: '1,005 products' },
    ],
  ],
  [
    'root/Sports',
    [
      { name: 'Cycling', meta: '184 products', children: ['Bikes', 'Helmets'] },
      { name: 'Fitness', meta: '212 products' },
      { name: 'Water Sports', meta: '121 products' },
    ],
  ],
  [
    'root/Toys & Games',
    [
      { name: 'Board Games', meta: '208 products' },
      { name: 'Building Sets', meta: '188 products' },
    ],
  ],
  [
    'root/Automotive',
    [
      { name: 'Parts', meta: '176 products' },
      { name: 'Tools', meta: '112 products' },
    ],
  ],
  [
    'root/Health',
    [
      { name: 'Personal Care', meta: '394 products' },
      { name: 'Supplements', meta: '279 products' },
    ],
  ],
  [
    'root/Office',
    [
      { name: 'Paper', meta: '241 products' },
      { name: 'Printers', meta: '214 products' },
    ],
  ],
]);

/** Builds the node value for a child of `parentPath`. */
const childPath = (parentPath: string, name: string): string =>
  parentPath === 'root' ? `root/${name}` : `${parentPath}/${name}`;

const toNode = (parentPath: string, seed: ITaxonomySeed): ITreeControlNode => ({
  value: childPath(parentPath, seed.name),
  text: seed.name,
  secondaryText: seed.meta,
  hasChildren: (seed.children?.length ?? 0) > 0,
});

/** Root nodes of the taxonomy. */
export const MOCK_TAXONOMY_NODES: ITreeControlNode[] = (
  TAXONOMY.get('root') ?? []
).map((seed) => toNode('root', seed));

/**
 * Lazy children loader for the taxonomy.
 *
 * `skip` is a 0-based offset and `consumedHits` reports how many raw rows the
 * page covered, so the control can advance the offset correctly.
 */
export const mockLoadTaxonomyChildren = async (
  node: ITreeControlNode,
  skip: number,
  top: number,
): Promise<ITreeControlChildrenPage> => {
  await delay();

  const matches = TAXONOMY.get(node.value) ?? [];
  const start = Math.max(0, skip);
  const page = matches.slice(start, start + top);

  return {
    nodes: page.map((seed) => toNode(node.value, seed)),
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
  };
};

/**
 * Loader that fails the first `failuresBeforeSuccess` calls, then recovers.
 *
 * Used to demonstrate the inline error state and its retry action.
 */
export const createFlakyTreeLoader = (
  failuresBeforeSuccess = 1,
): ((node: ITreeControlNode, skip: number, top: number) => Promise<ITreeControlChildrenPage>) => {
  let remainingFailures = failuresBeforeSuccess;

  return async (node, skip, top) => {
    await delay(300);

    if (remainingFailures > 0) {
      remainingFailures -= 1;
      throw new Error('Simulated throttling response (429). Please retry.');
    }

    return mockLoadTaxonomyChildren(node, skip, top);
  };
};

/** Total number of root nodes, useful for showcase copy. */
export const MOCK_TAXONOMY_ROOT_COUNT = MOCK_TAXONOMY_NODES.length;
