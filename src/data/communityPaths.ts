export type MilestoneKind =
  | 'goal'
  | 'budget-power'
  | 'hardware'
  | 'network'
  | 'platform'
  | 'storage'
  | 'services'
  | 'access-security'
  | 'backup-recovery'
  | 'operations'
  | 'automation'
  | 'next';

export interface CommunityPathStep {
  id: string;
  kind: MilestoneKind;
  title: string;
  choice: string;
  detail: string;
  proof: string;
  x: number;
  y: number;
  optional?: boolean;
}

export interface CommunityPath {
  slug: string;
  name: string;
  author: string;
  authorUrl: string;
  avatar: string;
  description: string;
  status: 'Draft' | 'Verified';
  tags: string[];
  accent: string;
  steps: CommunityPathStep[];
}

export const milestoneLabels: Record<MilestoneKind, string> = {
  goal: 'Goal',
  'budget-power': 'Budget & power',
  hardware: 'Hardware',
  network: 'Network',
  platform: 'Platform',
  storage: 'Storage',
  services: 'Services',
  'access-security': 'Access & security',
  'backup-recovery': 'Backup & recovery',
  operations: 'Operations',
  automation: 'Automation',
  next: 'Next step',
};

export const requiredMilestones: MilestoneKind[] = [
  'goal',
  'budget-power',
  'hardware',
  'network',
  'platform',
  'storage',
  'services',
  'access-security',
  'backup-recovery',
  'operations',
];

const serpentinePositions = [
  [260, 250], [600, 250], [940, 250], [1280, 250], [1620, 250], [1960, 250],
  [1960, 610], [1620, 610], [1280, 610], [940, 610], [600, 610], [260, 610],
  [260, 970], [600, 970], [940, 970], [1280, 970],
] as const;

function step(
  index: number,
  kind: MilestoneKind,
  title: string,
  choice: string,
  detail: string,
  proof: string,
  optional = false,
): CommunityPathStep {
  const [x, y] = serpentinePositions[index];
  return { id: `${kind}-${index}`, kind, title, choice, detail, proof, x, y, optional };
}

export const communityPaths: CommunityPath[] = [
  {
    slug: 'thatnghiepdev',
    name: 'thatnghiepdev creator infrastructure',
    author: 'thatnghiepdev',
    authorUrl: 'https://thatnghiep.dev',
    avatar: '7N',
    description: 'A reuse-first path for publishing, experiments and privately operated developer services.',
    status: 'Draft',
    tags: ['Creator', 'Reuse-first', 'Developer services'],
    accent: '#0066cc',
    steps: [
      step(0, 'goal', 'Define the creator workload', 'Publishing + developer services', 'List the services that directly support writing, deployment, monitoring and controlled experiments.', 'Every first service has a named user and outcome.'),
      step(1, 'budget-power', 'Set the operating envelope', 'Reuse before buying', 'Cap acquisition cost, idle power, noise and the amount of weekly maintenance the lab may consume.', 'A purchase only happens after a measured resource limit.'),
      step(2, 'hardware', 'Inventory available compute', 'Existing host, VM or mini PC', 'Assign each machine a role instead of treating every device as a permanent server.', 'CPU, RAM, disks, NICs and power draw are recorded.'),
      step(3, 'network', 'Separate private and public traffic', 'LAN + private VPN + deliberate ingress', 'Keep management private. Publish only services that require a public audience.', 'Every exposed port and DNS record has an owner.'),
      step(4, 'platform', 'Build a boring Linux base', 'Linux + containers', 'Use a patched host and a simple container workflow before considering orchestration.', 'The host and first workload survive a reboot.'),
      step(5, 'storage', 'Classify creator data', 'Content, configuration and disposable cache', 'Separate source material and production data from rebuildable application state.', 'Every irreplaceable path is named and sized.'),
      step(6, 'services', 'Ship the first useful stack', 'Publishing support + monitoring', 'Deploy only the services used in the active publishing and development workflow.', 'At least one service is used weekly.'),
      step(7, 'access-security', 'Make access explicit', 'TLS, individual accounts and VPN administration', 'Avoid public admin panels and keep secrets outside repositories and screenshots.', 'Remote access can be revoked without rebuilding the host.'),
      step(8, 'backup-recovery', 'Prove the recovery path', 'Encrypted off-host backup', 'Back up content, configuration and service state, then restore to a disposable machine.', 'A clean restore completes from written steps.'),
      step(9, 'operations', 'Observe user impact', 'Availability, capacity and logs', 'Alert on service failure and storage pressure without building an oversized monitoring platform.', 'A deliberate failure is detected and explained.'),
      step(10, 'automation', 'Automate repeated rebuilds', 'Compose and selective configuration management', 'Version only the pieces that are rebuilt often and keep credentials external.', 'A test environment can be recreated from source.'),
      step(11, 'next', 'Publish the verified journey', 'Share decisions and failures', 'Replace assumptions in this draft with measured hardware, power, cost and recovery evidence.', 'The public path contains no credentials or sensitive network details.'),
    ],
  },
  {
    slug: 'zero-dollar',
    name: 'The zero-dollar learning lab',
    author: 'Community example',
    authorUrl: '/journeys/the-zero-dollar-lab',
    avatar: '$0',
    description: 'Learn the operating loop inside disposable virtual machines before buying any hardware.',
    status: 'Verified',
    tags: ['$0', 'Beginner', 'Virtual machines'],
    accent: '#248a3d',
    steps: [
      step(0, 'goal', 'Learn without purchase risk', 'Linux, networking and recovery', 'Use the existing computer as a safe learning environment.', 'The first goal fits in one virtual machine.'),
      step(1, 'budget-power', 'Spend nothing', '$0 and on-demand power', 'Run the lab only during learning sessions.', 'No new device or recurring service is required.'),
      step(2, 'hardware', 'Use the current computer', '16 GB host + one VM', 'Reserve enough resources for the daily operating system.', 'The host stays responsive during the lab.'),
      step(3, 'platform', 'Create a disposable Linux VM', 'Debian virtual machine', 'Snapshots make destructive experiments reversible.', 'The VM can be recreated in under one hour.'),
      step(4, 'network', 'Learn virtual networking', 'NAT first, bridged only when needed', 'Understand addresses and ports without exposing the VM publicly.', 'A second local client can reach the test service.'),
      step(5, 'storage', 'Separate VM and backup files', 'Virtual disk + host backup folder', 'Treat the VM disk as disposable and exported configuration as durable.', 'Important files exist outside the VM.'),
      step(6, 'services', 'Run one small service', 'Containerized utility', 'Choose a service with a simple health check.', 'It returns after a VM reboot.'),
      step(7, 'access-security', 'Keep it LAN-only', 'SSH keys and no port forwarding', 'Practice secure administration before remote exposure.', 'Password root login is disabled.'),
      step(8, 'backup-recovery', 'Delete and restore the VM', 'Configuration export + fresh install', 'Recovery is the final exercise, not an optional extra.', 'The service returns on a new VM.'),
      step(9, 'operations', 'Read logs and disk usage', 'Built-in Linux tools', 'Avoid adding monitoring before understanding native signals.', 'A stopped service is diagnosed from logs.'),
      step(10, 'next', 'Measure the limitation', 'Buy only when blocked', 'Record whether memory, uptime, storage or power is the real constraint.', 'The first purchase has a written reason.'),
    ],
  },
  {
    slug: 'quiet-mini-pc',
    name: 'Quiet mini-PC home server',
    author: 'Community example',
    authorUrl: '/journeys/quiet-mini-pc-home',
    avatar: 'N1',
    description: 'A compact, low-power path for a few reliable household services behind CGNAT.',
    status: 'Verified',
    tags: ['Mini PC', 'Low power', 'CGNAT'],
    accent: '#7b4ab5',
    steps: [
      step(0, 'goal', 'Serve the household', 'Passwords, DNS and status', 'Select services that remove a recurring household problem.', 'Each service has an actual weekly user.'),
      step(1, 'budget-power', 'Stay quiet and efficient', '$220 · 8–14 W idle', 'Prefer one maintained node to an unnecessary cluster.', 'Idle power and noise meet the apartment limit.'),
      step(2, 'hardware', 'Choose a used mini PC', 'N100 · 16 GB · 1 TB NVMe', 'Buy enough memory and storage for measured workloads.', 'SMART data and memory pass basic checks.'),
      step(3, 'network', 'Plan around CGNAT', 'Local DNS + overlay VPN', 'Avoid inbound port forwarding and make names stable inside the home.', 'Remote access works without public ingress.'),
      step(4, 'platform', 'Install Debian and Compose', 'Simple container host', 'Keep the base patched and the application definitions versioned.', 'All containers return after reboot.'),
      step(5, 'storage', 'Map persistent data', 'Named service directories', 'Document configuration, database and user data separately.', 'Every volume has a retention decision.'),
      step(6, 'services', 'Deploy the small stack', 'Vaultwarden + DNS + Uptime Kuma', 'Add one service at a time and verify it before the next.', 'The stack is useful without constant maintenance.'),
      step(7, 'access-security', 'Use private administration', 'Tailscale + HTTPS', 'Only household-facing services are reachable by normal users.', 'Admin interfaces stay behind the VPN.'),
      step(8, 'backup-recovery', 'Back up in two directions', 'USB + encrypted object storage', 'Keep one local copy for speed and one remote copy for disaster recovery.', 'A service restores on a spare VM.'),
      step(9, 'operations', 'Alert on simple failures', 'Uptime + disk pressure', 'Notify only on conditions that require action.', 'A dead container and low disk space trigger alerts.'),
      step(10, 'automation', 'Pin and update deliberately', 'Versioned Compose', 'Review releases instead of using unbounded latest tags.', 'Rollback instructions exist for each critical service.'),
      step(11, 'next', 'Stay single-node until blocked', 'Capacity before clustering', 'Scale only after uptime or resource measurements justify it.', 'The next node has a named workload.'),
    ],
  },
  {
    slug: 'storage-first',
    name: 'Family data, storage first',
    author: 'Community example',
    authorUrl: '/journeys/storage-and-compute-split',
    avatar: '4B',
    description: 'Protect family photos and documents first, then add rebuildable compute around the data.',
    status: 'Verified',
    tags: ['NAS', 'Family data', 'Recovery'],
    accent: '#b25000',
    steps: [
      step(0, 'goal', 'Protect family data', 'Photos, documents and shared files', 'Availability is useful, but recovery from deletion and hardware loss is the primary goal.', 'The irreplaceable datasets are listed.'),
      step(1, 'budget-power', 'Budget over two years', '$900 staged · 45–70 W', 'Purchase storage first and add compute after the data workflow is stable.', 'Each phase works before the next purchase.'),
      step(2, 'hardware', 'Build the storage node', 'Four-bay NAS + tested drives', 'Use redundancy for availability while keeping backup independent.', 'Drive health and replacement procedure are documented.'),
      step(3, 'network', 'Keep storage private', 'Wired LAN + VPN access', 'Do not publish storage administration or file protocols to the internet.', 'Remote users enter through authenticated VPN.'),
      step(4, 'storage', 'Create datasets and snapshots', 'Mirrored storage + snapshot policy', 'Separate family data, application data and backups with distinct retention.', 'Accidental deletion can be reversed quickly.'),
      step(5, 'platform', 'Add rebuildable compute', 'Used business mini PC', 'Applications mount only the data they need.', 'Compute can be reinstalled without changing primary storage.'),
      step(6, 'services', 'Add photo and file services', 'Application layer over the NAS', 'Keep the authoritative data layout independent of a single app.', 'Files remain recoverable if an app is removed.'),
      step(7, 'access-security', 'Give each person an account', 'Least privilege + MFA where possible', 'Separate family use from administration.', 'No shared administrator credential is needed.'),
      step(8, 'backup-recovery', 'Replicate off-site', 'Encrypted independent backup', 'Test both individual file recovery and full dataset recovery.', 'A documented restore drill succeeds.'),
      step(9, 'operations', 'Watch capacity and drive health', 'SMART, snapshots and backup jobs', 'Alerts arrive before capacity or disk failures become emergencies.', 'A failed backup cannot remain silent.'),
      step(10, 'automation', 'Version compute configuration', 'Ansible + Compose', 'Treat storage configuration cautiously and application hosts as replaceable.', 'A second compute node can be provisioned consistently.'),
      step(11, 'next', 'Add compute only for availability', 'Second mini PC', 'Do not confuse more nodes with better data protection.', 'Failure behavior is tested before calling the service highly available.'),
    ],
  },
];

export const defaultCommunityPath = communityPaths[0];
