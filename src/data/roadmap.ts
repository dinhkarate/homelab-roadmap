export type NodeType = 'core' | 'choice' | 'project' | 'validation' | 'warning' | 'advanced';
export type PhaseId = 'intent' | 'foundation' | 'service' | 'resilience' | 'operations' | 'scale';

export interface RoadmapResource {
  label: string;
  url: string;
  kind: 'docs' | 'guide' | 'community';
}

export interface RoadmapNode {
  id: string;
  phase: PhaseId;
  title: string;
  summary: string;
  type: NodeType;
  time: string;
  outcomes: string[];
  done: string[];
  prerequisites?: string[];
  alternatives?: string[];
  warning?: string;
  resources?: RoadmapResource[];
}

export interface RoadmapPhase {
  id: PhaseId;
  eyebrow: string;
  title: string;
  summary: string;
  tone: 'light' | 'dark';
}

export const phases: RoadmapPhase[] = [
  {
    id: 'intent',
    eyebrow: '01 — Start with why',
    title: 'Design the lab you actually need.',
    summary: 'A useful homelab begins with a constraint and a real workload—not a shopping cart.',
    tone: 'light',
  },
  {
    id: 'foundation',
    eyebrow: '02 — Build the foundation',
    title: 'Learn the parts that make everything else predictable.',
    summary: 'Linux, networking, storage and isolation become the stable base beneath every service.',
    tone: 'dark',
  },
  {
    id: 'service',
    eyebrow: '03 — Make it useful',
    title: 'Ship one service worth keeping.',
    summary: 'Turn infrastructure into a daily benefit, then make access deliberate and secure.',
    tone: 'light',
  },
  {
    id: 'resilience',
    eyebrow: '04 — Protect what matters',
    title: 'A backup is only real after a restore.',
    summary: 'Treat identity, secrets, data protection and recovery as product features—not chores for later.',
    tone: 'dark',
  },
  {
    id: 'operations',
    eyebrow: '05 — Operate it',
    title: 'Know when it breaks. Know how to rebuild it.',
    summary: 'Add observable signals, documentation and repeatable configuration before adding more complexity.',
    tone: 'light',
  },
  {
    id: 'scale',
    eyebrow: '06 — Grow with intent',
    title: 'Earn the right to add complexity.',
    summary: 'Clusters, Kubernetes and local AI are optional branches unlocked by a clear learning or reliability goal.',
    tone: 'dark',
  },
];

export const roadmapNodes: RoadmapNode[] = [
  {
    id: 'define-purpose', phase: 'intent', title: 'Define your purpose', type: 'core', time: '20 min',
    summary: 'Write down the one problem your first homelab should solve and who will depend on it.',
    outcomes: ['A primary goal', 'A first workload', 'A clear non-goal'],
    done: ['You can describe the first useful outcome in one sentence.', 'You know what you will not build yet.'],
  },
  {
    id: 'set-constraints', phase: 'intent', title: 'Set budget and constraints', type: 'core', time: '30 min', prerequisites: ['define-purpose'],
    summary: 'Choose limits for money, power draw, noise, physical space and acceptable downtime.',
    outcomes: ['Maximum initial spend', 'Power and noise limits', 'Downtime tolerance'],
    done: ['A written budget exists.', 'You have a maximum acceptable idle power target.'],
  },
  {
    id: 'inventory-hardware', phase: 'intent', title: 'Inventory what you own', type: 'core', time: '30 min', prerequisites: ['set-constraints'],
    summary: 'Start with an existing computer or VM before buying dedicated hardware.',
    outcomes: ['CPU/RAM/storage inventory', 'Network interface inventory', 'Reuse decision'],
    done: ['You know whether existing hardware can run the first workload.', 'Any purchase maps to a measured constraint.'],
  },
  {
    id: 'choose-path', phase: 'intent', title: 'Choose a starting path', type: 'choice', time: '15 min', prerequisites: ['inventory-hardware'],
    summary: 'Pick the smallest platform that supports your goal: existing OS, dedicated Linux host or hypervisor.',
    outcomes: ['A platform choice with rationale'],
    alternatives: ['Existing laptop or desktop with virtual machines', 'Dedicated Debian or Ubuntu host', 'Proxmox VE or another hypervisor'],
    done: ['You can explain why the simpler option is insufficient—or choose it.'],
  },
  {
    id: 'install-linux', phase: 'foundation', title: 'Install and update Linux', type: 'core', time: '1–2 h', prerequisites: ['choose-path'],
    summary: 'Create a minimal, patched base system and learn how to inspect services, logs and storage.',
    outcomes: ['Updated host', 'Non-root admin user', 'Basic service management'],
    done: ['The host reboots cleanly.', 'You can inspect a failed service and its logs.', 'Remote root password login is disabled.'],
    resources: [{ label: 'Debian Administrator’s Handbook', url: 'https://www.debian.org/doc/manuals/debian-handbook/', kind: 'docs' }],
  },
  {
    id: 'addressing-dhcp', phase: 'foundation', title: 'Understand IP and DHCP', type: 'core', time: '1 h', prerequisites: ['install-linux'],
    summary: 'Know how the host receives an address and make that address predictable without creating conflicts.',
    outcomes: ['IP/subnet understanding', 'DHCP reservation'],
    done: ['The host keeps the same address after a reboot.', 'You can identify its gateway and DNS resolver.'],
  },
  {
    id: 'local-dns', phase: 'foundation', title: 'Add local DNS', type: 'core', time: '1–2 h', prerequisites: ['addressing-dhcp'],
    summary: 'Replace memorized IP addresses with names you control. Prefer a subdomain of a domain you own.',
    outcomes: ['Local naming convention', 'Working forward lookup'],
    alternatives: ['Router DNS', 'Pi-hole or AdGuard Home', 'Technitium DNS', 'Authoritative resolver'],
    done: ['The host resolves by name from another device.', 'The naming scheme is documented.'],
    warning: 'Avoid using .local for unicast DNS; it is reserved for multicast DNS.',
  },
  {
    id: 'storage-basics', phase: 'foundation', title: 'Understand storage and data', type: 'core', time: '1–2 h', prerequisites: ['install-linux'],
    summary: 'Separate replaceable application state from irreplaceable personal data before deploying services.',
    outcomes: ['Data classification', 'Filesystem and mount awareness', 'Capacity baseline'],
    done: ['You can name every location containing irreplaceable data.', 'You know what may be deleted and recreated.'],
  },
  {
    id: 'isolation-model', phase: 'foundation', title: 'Choose an isolation model', type: 'choice', time: '1 h', prerequisites: ['install-linux', 'storage-basics'],
    summary: 'Choose containers, virtual machines or bare metal per workload instead of treating one technology as universal.',
    outcomes: ['Isolation choice', 'Resource allocation plan'],
    alternatives: ['Docker or Podman containers', 'LXC system containers', 'Virtual machines', 'Bare metal'],
    done: ['You can explain the failure and security boundary of the chosen model.'],
  },
  {
    id: 'network-boundary', phase: 'foundation', title: 'Define the network boundary', type: 'warning', time: '45 min', prerequisites: ['addressing-dhcp'],
    summary: 'Decide what stays LAN-only, what is reachable over VPN and what—if anything—is public.',
    outcomes: ['Exposure policy', 'Basic firewall policy'],
    done: ['No admin interface is intentionally public.', 'Every open port has an owner and purpose.'],
    warning: 'Do not forward ports simply to make setup easier. Remote access is designed in a later step.',
  },
  {
    id: 'foundation-check', phase: 'foundation', title: 'Foundation check', type: 'validation', time: '30 min', prerequisites: ['local-dns', 'isolation-model', 'network-boundary'],
    summary: 'Pause before adding applications and verify that the base is understandable and recoverable.',
    outcomes: ['Known-good baseline'],
    done: ['Host name resolves.', 'Updates install cleanly.', 'Storage locations are documented.', 'No unexplained listening ports exist.'],
  },
  {
    id: 'first-service', phase: 'service', title: 'Deploy one useful service', type: 'project', time: '2–4 h', prerequisites: ['foundation-check'],
    summary: 'Choose a small service you will use weekly, deploy it and resist adding a stack of unrelated applications.',
    outcomes: ['One working service', 'Persisted configuration', 'A clear owner'],
    alternatives: ['Ad blocking', 'Password manager', 'File sync', 'Photo management', 'Home automation', 'Monitoring'],
    done: ['The service survives a host reboot.', 'Its configuration and data locations are known.', 'A second device can use it.'],
  },
  {
    id: 'service-dns', phase: 'service', title: 'Give the service a name', type: 'core', time: '30 min', prerequisites: ['first-service', 'local-dns'],
    summary: 'Use a stable hostname instead of an IP address and port in daily use.',
    outcomes: ['Service DNS record'],
    done: ['The service opens through its intended hostname.', 'The old direct-IP workflow is no longer required.'],
  },
  {
    id: 'tls', phase: 'service', title: 'Add TLS', type: 'core', time: '1–2 h', prerequisites: ['service-dns'],
    summary: 'Encrypt browser traffic and establish a repeatable certificate renewal path.',
    outcomes: ['Trusted HTTPS connection', 'Certificate renewal plan'],
    alternatives: ['Caddy', 'Traefik', 'Nginx Proxy Manager', 'Internal certificate authority'],
    done: ['Browsers show a trusted certificate.', 'Renewal is automatic or documented and tested.'],
  },
  {
    id: 'remote-access', phase: 'service', title: 'Add remote access', type: 'choice', time: '1–3 h', prerequisites: ['network-boundary', 'first-service'],
    summary: 'Prefer a VPN or authenticated overlay network before exposing a service publicly.',
    outcomes: ['Remote access model', 'Revocation procedure'],
    alternatives: ['WireGuard', 'Tailscale or Headscale', 'NetBird', 'Public reverse proxy with strong authentication'],
    done: ['A remote client can connect.', 'Access can be revoked.', 'Admin surfaces remain private.'],
  },
  {
    id: 'useful-service-check', phase: 'service', title: 'Useful service check', type: 'validation', time: '30 min', prerequisites: ['tls', 'remote-access'],
    summary: 'Verify that convenience did not weaken the network boundary.',
    outcomes: ['Safely accessible service'],
    done: ['LAN access works by name over HTTPS.', 'Remote access works through the chosen secure path.', 'Untrusted internet clients cannot reach admin interfaces.'],
  },
  {
    id: 'identity-access', phase: 'resilience', title: 'Manage identity and access', type: 'core', time: '1–2 h', prerequisites: ['useful-service-check'],
    summary: 'Use individual accounts, strong authentication and least privilege before more people rely on the service.',
    outcomes: ['Account inventory', 'Admin separation', 'MFA where supported'],
    done: ['Daily use does not require the primary admin account.', 'Unused accounts can be identified and removed.'],
  },
  {
    id: 'secrets', phase: 'resilience', title: 'Keep secrets out of source', type: 'warning', time: '45 min', prerequisites: ['identity-access'],
    summary: 'Move passwords, API keys and tokens out of committed configuration and screenshots.',
    outcomes: ['Secret storage convention', 'Rotation plan'],
    done: ['Repository history contains no active secrets.', 'A compromised credential can be rotated.'],
    warning: 'Redacting a secret in the latest commit does not remove it from Git history. Rotate it immediately.',
  },
  {
    id: 'backup-strategy', phase: 'resilience', title: 'Design the backup strategy', type: 'core', time: '1–2 h', prerequisites: ['storage-basics', 'first-service'],
    summary: 'Back up irreplaceable data, configuration and application-consistent state to a separate failure domain.',
    outcomes: ['Backup scope', 'Schedule', 'Retention', 'Off-host copy'],
    alternatives: ['Restic', 'BorgBackup', 'Proxmox Backup Server', 'ZFS snapshots plus replication'],
    done: ['Backup destination is not the same physical disk.', 'Retention and encryption are documented.', 'Backup failures are visible.'],
  },
  {
    id: 'restore-drill', phase: 'resilience', title: 'Perform a restore drill', type: 'project', time: '2–3 h', prerequisites: ['backup-strategy'],
    summary: 'Delete a disposable test instance and recover the service from documented backups.',
    outcomes: ['Measured recovery time', 'Verified backup', 'Recovery runbook'],
    done: ['A clean instance is restored from backup.', 'Application data is verified.', 'Recovery gaps are written down and fixed.'],
    warning: 'Run the first drill against a disposable copy, never the only production instance.',
  },
  {
    id: 'recovery-check', phase: 'resilience', title: 'Recovery check', type: 'validation', time: '30 min', prerequisites: ['restore-drill', 'secrets'],
    summary: 'Confirm that losing the host is an inconvenience rather than the end of the service.',
    outcomes: ['Recoverable service'],
    done: ['The restore uses documented inputs.', 'Secrets can be reintroduced safely.', 'Recovery time is acceptable for the declared downtime tolerance.'],
  },
  {
    id: 'monitoring', phase: 'operations', title: 'Monitor availability and capacity', type: 'core', time: '1–3 h', prerequisites: ['recovery-check'],
    summary: 'Collect the smallest set of signals that tells you whether users are affected and resources are running out.',
    outcomes: ['Availability check', 'Disk and memory visibility', 'Alert destination'],
    alternatives: ['Uptime Kuma', 'Netdata', 'Prometheus and Grafana', 'Healthchecks.io-compatible service'],
    done: ['A stopped service triggers an alert.', 'Low disk space is visible before failure.'],
  },
  {
    id: 'logs', phase: 'operations', title: 'Make logs useful', type: 'core', time: '1 h', prerequisites: ['monitoring'],
    summary: 'Know where host and application logs live, how long they are retained and how to correlate a failure.',
    outcomes: ['Log locations', 'Retention policy', 'Troubleshooting workflow'],
    done: ['You can find the cause of a deliberate failed login or stopped process.', 'Logs cannot silently fill the disk.'],
  },
  {
    id: 'documentation', phase: 'operations', title: 'Create a source of truth', type: 'project', time: '1–2 h', prerequisites: ['logs'],
    summary: 'Record inventory, names, data locations, exposure, backup and recovery without publishing sensitive details.',
    outcomes: ['Architecture note', 'Service inventory', 'Recovery links'],
    done: ['A future maintainer can find the host, service, data and recovery procedure.', 'The document contains no active credentials.'],
  },
  {
    id: 'configuration-as-code', phase: 'operations', title: 'Make configuration repeatable', type: 'choice', time: '3–8 h', prerequisites: ['documentation'],
    summary: 'Move the parts you rebuild repeatedly into versioned Compose files, scripts or configuration management.',
    outcomes: ['Versioned configuration', 'Rebuild path', 'Change history'],
    alternatives: ['Docker Compose', 'Ansible', 'OpenTofu or Terraform', 'Nix'],
    done: ['A disposable environment can be recreated from versioned configuration.', 'Secrets remain external.'],
  },
  {
    id: 'operations-check', phase: 'operations', title: 'Operations check', type: 'validation', time: '45 min', prerequisites: ['configuration-as-code'],
    summary: 'Break one small thing on purpose and use alerts, logs and documentation to recover it.',
    outcomes: ['Tested operating loop'],
    done: ['The failure is detected.', 'The cause is found from logs.', 'Recovery follows a written process.', 'The improvement is committed back to documentation or code.'],
  },
  {
    id: 'segment-network', phase: 'scale', title: 'Segment the network when needed', type: 'advanced', time: '4–8 h', prerequisites: ['operations-check'],
    summary: 'Introduce VLANs and explicit firewall policy only when distinct trust zones or risky devices justify them.',
    outcomes: ['Trust-zone model', 'Inter-zone policy'],
    done: ['Every allowed inter-zone flow has a documented purpose.', 'Management access still works during troubleshooting.'],
  },
  {
    id: 'cluster', phase: 'scale', title: 'Add another node', type: 'advanced', time: '1–2 days', prerequisites: ['operations-check'],
    summary: 'Add compute for capacity, maintenance flexibility or learning—not to hide an unreliable single-node design.',
    outcomes: ['Second failure domain', 'Workload placement rules'],
    done: ['You know which services survive one node loss.', 'Quorum and storage failure modes are understood.'],
  },
  {
    id: 'kubernetes', phase: 'scale', title: 'Learn Kubernetes with a workload', type: 'advanced', time: '2–6 weeks', prerequisites: ['configuration-as-code', 'cluster'],
    summary: 'Use Kubernetes when orchestration itself is the learning goal or when multiple workloads justify its operating cost.',
    outcomes: ['Declarative deployment', 'Workload health model', 'Upgrade practice'],
    done: ['The same service can be upgraded and rolled back.', 'Persistent data has a tested recovery path.', 'You can explain why Compose is no longer enough.'],
  },
  {
    id: 'local-ai', phase: 'scale', title: 'Add local AI safely', type: 'advanced', time: '1–3 days', prerequisites: ['operations-check'],
    summary: 'Separate inference workloads and constrain any agent access to infrastructure or private data.',
    outcomes: ['Resource budget', 'Private API boundary', 'Approval gates'],
    done: ['Inference cannot starve critical services.', 'Tool access is logged and bounded.', 'Sensitive data paths are documented.'],
  },
  {
    id: 'share-journey', phase: 'scale', title: 'Share your journey', type: 'project', time: '1–2 h', prerequisites: ['operations-check'],
    summary: 'Publish the goal, constraints, decisions, failures and measured lessons that would help the next person.',
    outcomes: ['Community Journey', 'Reusable lessons', 'Attribution links'],
    done: ['The journey includes what failed.', 'Costs and constraints are disclosed.', 'Secrets and identifiable network details are removed.'],
  },
];

export const nodeById = new Map(roadmapNodes.map((node) => [node.id, node]));
