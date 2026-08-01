export interface Journey {
  slug: string;
  title: string;
  author: string;
  authorUrl: string;
  summary: string;
  goal: string;
  budget: string;
  hardware: string;
  power: string;
  level: string;
  constraints: string[];
  path: string[];
  wins: string[];
  failures: string[];
  lessons: string[];
}

export const journeys: Journey[] = [
  {
    slug: 'the-zero-dollar-lab',
    title: 'The zero-dollar lab',
    author: 'Homelab Roadmap editors',
    authorUrl: '/contribute',
    summary: 'Learn Linux, containers and recovery on the computer you already own before buying a server.',
    goal: 'Build practical infrastructure skills without purchasing hardware.',
    budget: '$0',
    hardware: 'Existing laptop, 16 GB RAM, VirtualBox',
    power: 'On demand only',
    level: 'Beginner',
    constraints: ['No dedicated hardware', 'Must not disturb the daily operating system', 'No public exposure'],
    path: ['Create a Debian virtual machine', 'Learn IP, SSH and systemd', 'Run one containerized service', 'Back up configuration to the host', 'Delete and restore the VM'],
    wins: ['Zero financial risk', 'Fast reset after mistakes', 'Clear path to dedicated hardware later'],
    failures: ['Allocated too much RAM to the VM and slowed the host', 'Tried three services before documenting the first'],
    lessons: ['A disposable environment makes experimentation safer.', 'The first purchase should answer a measured limitation.'],
  },
  {
    slug: 'quiet-mini-pc-home',
    title: 'A quiet mini-PC home server',
    author: 'Homelab Roadmap editors',
    authorUrl: '/contribute',
    summary: 'A small, low-power Debian host for DNS, passwords, monitoring and household utilities.',
    goal: 'Run a few useful household services with low noise and maintenance.',
    budget: '$220',
    hardware: 'Used Intel N100 mini PC, 16 GB RAM, 1 TB NVMe',
    power: '8–14 W idle',
    level: 'Beginner → Intermediate',
    constraints: ['Apartment-friendly', 'CGNAT connection', 'One physical node'],
    path: ['Install Debian', 'Add Docker Compose', 'Configure local DNS', 'Deploy Vaultwarden and Uptime Kuma', 'Add Tailscale', 'Back up with Restic to USB and object storage'],
    wins: ['Quiet enough for a living room', 'No inbound ports', 'Restore tested on a spare VM'],
    failures: ['Used the application database file without a consistent backup method', 'Relied on container tags without pinning versions'],
    lessons: ['One maintained host beats a cluster you cannot recover.', 'Remote access and public exposure are different design choices.'],
  },
  {
    slug: 'storage-and-compute-split',
    title: 'Storage and compute, separated',
    author: 'Homelab Roadmap editors',
    authorUrl: '/contribute',
    summary: 'A path for growing from a useful single host into independent storage and compute failure domains.',
    goal: 'Protect family data while keeping the application platform easy to rebuild.',
    budget: '$900 over two years',
    hardware: '4-bay NAS plus two used business mini PCs',
    power: '45–70 W combined',
    level: 'Intermediate',
    constraints: ['Family photo archive', 'Maintenance without full outage', 'No need for Kubernetes initially'],
    path: ['Build the single-host service first', 'Move irreplaceable data to mirrored storage', 'Replicate backups off-site', 'Add a second compute node', 'Automate configuration with Ansible', 'Evaluate orchestration only after operations are stable'],
    wins: ['Compute can be rebuilt without touching primary data', 'Maintenance windows are shorter', 'Recovery ownership is clearer'],
    failures: ['Mistook RAID for backup', 'Added a second node before centralizing configuration'],
    lessons: ['Separate concerns when failure cost justifies it.', 'Redundancy improves availability; independent backups provide recovery.'],
  },
];

export const journeyBySlug = new Map(journeys.map((journey) => [journey.slug, journey]));
