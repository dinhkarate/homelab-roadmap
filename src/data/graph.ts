import type { PhaseId, RoadmapNode } from './roadmap';

export type GraphCategory = 'plan' | 'platform' | 'network' | 'storage' | 'delivery' | 'security' | 'reliability' | 'operations' | 'advanced';

export interface GraphPosition {
  id: string;
  row: number;
  col: number;
  span?: number;
  category: GraphCategory;
  label?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  dashed?: boolean;
}

export interface GraphBand {
  row: number;
  phase: PhaseId;
  title: string;
  label: string;
}

export const graphPositions: GraphPosition[] = [
  { id: 'define-purpose', row: 1, col: 3, category: 'plan' },
  { id: 'set-constraints', row: 2, col: 2, category: 'plan' },
  { id: 'inventory-hardware', row: 2, col: 4, category: 'platform' },
  { id: 'choose-path', row: 3, col: 3, span: 1, category: 'platform' },

  { id: 'install-linux', row: 5, col: 3, category: 'platform' },
  { id: 'addressing-dhcp', row: 6, col: 2, category: 'network' },
  { id: 'storage-basics', row: 6, col: 4, category: 'storage' },
  { id: 'local-dns', row: 7, col: 1, category: 'network' },
  { id: 'network-boundary', row: 7, col: 2, category: 'security' },
  { id: 'isolation-model', row: 7, col: 4, category: 'platform' },
  { id: 'foundation-check', row: 8, col: 3, category: 'reliability' },

  { id: 'first-service', row: 10, col: 3, category: 'delivery' },
  { id: 'service-dns', row: 11, col: 2, category: 'network' },
  { id: 'tls', row: 12, col: 1, category: 'security' },
  { id: 'remote-access', row: 11, col: 4, category: 'security' },
  { id: 'useful-service-check', row: 12, col: 3, category: 'reliability' },

  { id: 'identity-access', row: 14, col: 2, category: 'security' },
  { id: 'secrets', row: 15, col: 1, category: 'security' },
  { id: 'backup-strategy', row: 14, col: 4, category: 'storage' },
  { id: 'restore-drill', row: 15, col: 4, category: 'reliability' },
  { id: 'recovery-check', row: 16, col: 3, category: 'reliability' },

  { id: 'monitoring', row: 18, col: 2, category: 'operations' },
  { id: 'logs', row: 19, col: 1, category: 'operations' },
  { id: 'documentation', row: 18, col: 4, category: 'operations' },
  { id: 'configuration-as-code', row: 19, col: 4, category: 'delivery' },
  { id: 'operations-check', row: 20, col: 3, category: 'reliability' },

  { id: 'segment-network', row: 22, col: 1, category: 'advanced' },
  { id: 'cluster', row: 22, col: 2, category: 'advanced' },
  { id: 'kubernetes', row: 23, col: 2, category: 'advanced' },
  { id: 'local-ai', row: 22, col: 4, category: 'advanced' },
  { id: 'share-journey', row: 24, col: 3, category: 'delivery' },
];

export const graphEdges: GraphEdge[] = [
  { from: 'define-purpose', to: 'set-constraints' },
  { from: 'define-purpose', to: 'inventory-hardware' },
  { from: 'set-constraints', to: 'choose-path' },
  { from: 'inventory-hardware', to: 'choose-path' },
  { from: 'choose-path', to: 'install-linux' },
  { from: 'install-linux', to: 'addressing-dhcp' },
  { from: 'install-linux', to: 'storage-basics' },
  { from: 'addressing-dhcp', to: 'local-dns' },
  { from: 'addressing-dhcp', to: 'network-boundary' },
  { from: 'storage-basics', to: 'isolation-model' },
  { from: 'local-dns', to: 'foundation-check' },
  { from: 'network-boundary', to: 'foundation-check' },
  { from: 'isolation-model', to: 'foundation-check' },
  { from: 'foundation-check', to: 'first-service' },
  { from: 'first-service', to: 'service-dns' },
  { from: 'first-service', to: 'remote-access' },
  { from: 'service-dns', to: 'tls' },
  { from: 'tls', to: 'useful-service-check' },
  { from: 'remote-access', to: 'useful-service-check' },
  { from: 'useful-service-check', to: 'identity-access' },
  { from: 'useful-service-check', to: 'backup-strategy' },
  { from: 'identity-access', to: 'secrets' },
  { from: 'backup-strategy', to: 'restore-drill' },
  { from: 'secrets', to: 'recovery-check' },
  { from: 'restore-drill', to: 'recovery-check' },
  { from: 'recovery-check', to: 'monitoring' },
  { from: 'recovery-check', to: 'documentation' },
  { from: 'monitoring', to: 'logs' },
  { from: 'documentation', to: 'configuration-as-code' },
  { from: 'logs', to: 'operations-check' },
  { from: 'configuration-as-code', to: 'operations-check' },
  { from: 'operations-check', to: 'segment-network', dashed: true },
  { from: 'operations-check', to: 'cluster', dashed: true },
  { from: 'operations-check', to: 'local-ai', dashed: true },
  { from: 'cluster', to: 'kubernetes' },
  { from: 'segment-network', to: 'share-journey', dashed: true },
  { from: 'kubernetes', to: 'share-journey', dashed: true },
  { from: 'local-ai', to: 'share-journey', dashed: true },
];

export const graphBands: GraphBand[] = [
  { row: 1, phase: 'intent', label: '01', title: 'Plan the lab' },
  { row: 5, phase: 'foundation', label: '02', title: 'Build the foundation' },
  { row: 10, phase: 'service', label: '03', title: 'Ship something useful' },
  { row: 14, phase: 'resilience', label: '04', title: 'Protect and recover' },
  { row: 18, phase: 'operations', label: '05', title: 'Operate with confidence' },
  { row: 22, phase: 'scale', label: '06', title: 'Choose an advanced branch' },
];

export const categoryLabels: Record<GraphCategory, string> = {
  plan: 'Planning',
  platform: 'Platform',
  network: 'Networking',
  storage: 'Storage',
  delivery: 'Delivery',
  security: 'Security',
  reliability: 'Checkpoint',
  operations: 'Operations',
  advanced: 'Advanced',
};

export function validateGraph(nodes: RoadmapNode[]) {
  const nodeIds = new Set(nodes.map((node) => node.id));
  const positionedIds = new Set(graphPositions.map((item) => item.id));
  const missing = nodes.filter((node) => !positionedIds.has(node.id)).map((node) => node.id);
  const unknown = graphPositions.filter((item) => !nodeIds.has(item.id)).map((item) => item.id);
  return { missing, unknown };
}
