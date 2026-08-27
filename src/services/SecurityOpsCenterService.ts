// ═══════════════════════════════════════════════════════════════════
// Enterprise Security Operations Center (SOC) — Service Layer
// ═══════════════════════════════════════════════════════════════════

import {
  ThreatSeverity, ThreatCategory, IncidentStatus, IncidentPriority,
  VulnerabilityStatus, ScanType, AlertSource, AssetCriticality,
  ThreatIndicator, SecurityIncident, Vulnerability, SiemAlert,
  SecurityAsset, SOCWorkflow, SOCDashboardMetrics, SOCActivityLog,
  SOCFilterState, IncidentTimelineEntry,
} from '../types/securityOpsCenter';

// ─── Helpers ──────────────────────────────────────────────────────
const gid = (p: string) => `${p}-${Math.random().toString(36).substring(2, 10)}`;
const rand = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

const SEVERITIES: ThreatSeverity[] = ['critical', 'high', 'medium', 'low', 'info'];
const CATEGORIES: ThreatCategory[] = [
  'malware', 'phishing', 'ransomware', 'ddos', 'brute_force',
  'data_exfiltration', 'insider_threat', 'supply_chain', 'zero_day', 'credential_stuffing',
];
const STATUSES: IncidentStatus[] = [
  'new', 'investigating', 'contained', 'eradicated', 'recovered', 'closed', 'escalated',
];
const PRIORITIES: IncidentPriority[] = ['P1', 'P2', 'P3', 'P4'];
const VULN_STATUSES: VulnerabilityStatus[] = [
  'open', 'patched', 'mitigated', 'accepted_risk', 'false_positive',
];
const SCAN_TYPES: ScanType[] = ['network', 'web_application', 'container', 'infrastructure', 'cloud'];
const ALERT_SOURCES: AlertSource[] = [
  'siem', 'ids', 'edr', 'cloud_trail', 'email_gateway', 'threat_intel', 'user_report', 'honeypot',
];
const CRITICALITIES: AssetCriticality[] = ['mission_critical', 'high', 'medium', 'low'];
const ASSET_TYPES: SecurityAsset['type'][] = ['server', 'workstation', 'network_device', 'cloud_instance', 'container', 'database'];

const DEPARTMENTS = [
  'Engineering', 'Security Operations', 'IT Infrastructure', 'Cloud Platform',
  'Data Science', 'Compliance', 'DevOps', 'Network Operations',
];

const ASSIGNABLE_USERS = [
  'alice@soc.io', 'bob@soc.io', 'carol@soc.io', 'dave@soc.io',
  'eve@soc.io', 'frank@soc.io', 'grace@soc.io', 'henry@soc.io',
];

const MITRE_TACTICS = [
  'Initial Access', 'Execution', 'Persistence', 'Privilege Escalation',
  'Defense Evasion', 'Credential Access', 'Discovery', 'Lateral Movement',
  'Collection', 'Exfiltration', 'Impact', 'Command and Control',
];

const INDICATOR_TYPES: ThreatIndicator['type'][] = ['ip', 'domain', 'hash', 'url', 'email'];

function dateOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(rand(0, 23), rand(0, 59), rand(0, 59));
  return d.toISOString();
}

function randomIp(): string {
  return `${rand(10, 223)}.${rand(0, 255)}.${rand(0, 255)}.${rand(1, 254)}`;
}

function severityWeightedPick(): ThreatSeverity {
  const r = Math.random();
  if (r < 0.08) return 'critical';
  if (r < 0.28) return 'high';
  if (r < 0.60) return 'medium';
  if (r < 0.88) return 'low';
  return 'info';
}

// ─── Indicators ───────────────────────────────────────────────────
function generateIndicator(i: number): ThreatIndicator {
  const type = pick(INDICATOR_TYPES);
  const severity = severityWeightedPick();
  let value = '';
  switch (type) {
    case 'ip': value = randomIp(); break;
    case 'domain': value = `${pick(['malware', 'phish', 'c2', 'exploit', 'botnet'])}${rand(1, 999)}.malicious.example.com`; break;
    case 'hash': value = Array.from({ length: 64 }, () => '0123456789abcdef'[rand(0, 15)]).join(''); break;
    case 'url': value = `https://${randomIp()}/${pick(['payload', 'exploit', 'c2', 'drop'])}.bin`; break;
    case 'email': value = `attacker${rand(1, 999)}@${pick(['protonmail', 'guerrilla', 'maildrop'])}.example.com`; break;
  }
  return {
    id: gid('THR'),
    type,
    value,
    threat: pick(CATEGORIES),
    severity,
    confidence: rand(40, 99),
    source: pick(['VirusTotal', 'AlienVault OTX', 'MISP', 'Shodan', 'CrowdStrike', 'Manual Analysis']),
    firstSeen: dateOffset(rand(1, 90)),
    lastSeen: dateOffset(rand(0, 14)),
    tags: [pick(['apt28', 'apt29', 'lazarus', 'cobalt-strike', 'emotet', 'conti']), pick(['malware', 'c2', 'reconnaissance'])],
    relatedIndicators: Array.from({ length: rand(0, 3) }, (_, j) => gid('THR')),
    description: `Threat indicator detected via automated ${pick(['sandbox analysis', 'network scan', 'intel feed', 'behavioral analysis'])}.`,
  };
}

// ─── Incidents ────────────────────────────────────────────────────
function generateTimeline(severity: ThreatSeverity): IncidentTimelineEntry[] {
  const count = rand(3, 8);
  const actions = [
    'Alert triggered by SIEM correlation rule',
    'Assigned to SOC analyst for investigation',
    'Initial triage completed — threat confirmed',
    'Indicators of Compromise extracted',
    'Containment measures applied — host isolated',
    'Malware samples collected and sent to sandbox',
    'Root cause analysis initiated',
    'Eradication steps completed',
    'System restored from verified clean backup',
    'Post-incident review scheduled',
  ];
  return Array.from({ length: count }, (_, i) => ({
    timestamp: dateOffset(rand(0, 7)),
    action: actions[i % actions.length],
    actor: pick(ASSIGNABLE_USERS),
    details: `${actions[i % actions.length]} — severity ${severity} incident pathway.`,
  })).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

function generateIncident(i: number): SecurityIncident {
  const severity = severityWeightedPick();
  const status = pick(STATUSES);
  const category = pick(CATEGORIES);
  const titles: Record<ThreatCategory, string[]> = {
    malware: ['Trojan horse detected in endpoint', 'RAT communication to C2 server', 'Fileless malware execution observed'],
    phishing: ['CEO fraud email campaign detected', 'Credential harvesting page impersonating SSO', 'Spear phishing targeting finance team'],
    ransomware: ['Ransomware encryption on file share', 'Ransomware deployment via RDP', 'Double extortion attempt detected'],
    ddos: ['Volumetric DDoS against API gateway', 'Application-layer DDoS on login portal', 'DNS amplification attack detected'],
    brute_force: ['SSH brute force against production', 'Password spray targeting admin accounts', 'Credential stuffing on customer portal'],
    data_exfiltration: ['Large data transfer to external IP', 'Database dump exfiltrated via DNS tunnel', 'Sensitive files staged for exfiltration'],
    insider_threat: ['Unusual access pattern by privileged user', 'Data hoarding detected on employee workstation', 'Unauthorized cloud storage upload'],
    supply_chain: ['Compromised npm package dependency', 'Third-party vendor API anomalous behavior', 'Build pipeline integrity violation'],
    zero_day: ['Unknown exploit in production web server', 'Novel privilege escalation in kernel module', 'Zero-day in SAML authentication library'],
    credential_stuffing: ['Automated login attempts across accounts', 'Credential stuffing botnet targeting OAuth', 'Leaked credentials used in active sessions'],
  };

  return {
    id: gid('INC'),
    title: pick(titles[category]),
    description: `Automated detection engine flagged a ${severity} severity ${category.replace(/_/g, ' ')} incident. Initial indicators suggest active exploitation or attempted compromise. Immediate triage recommended.`,
    severity,
    priority: severity === 'critical' ? 'P1' : severity === 'high' ? 'P2' : severity === 'medium' ? 'P3' : 'P4',
    status,
    category,
    assignee: status === 'new' ? 'Unassigned' : pick(ASSIGNABLE_USERS),
    reporter: pick(['SIEM Auto-Alert', 'EDR Detection', 'User Report', 'Threat Intel Feed', 'CloudTrail Monitor']),
    createdAt: dateOffset(rand(0, 60)),
    updatedAt: dateOffset(rand(0, 7)),
    detectedAt: dateOffset(rand(0, 60)),
    containedAt: ['contained', 'eradicated', 'recovered', 'closed'].includes(status) ? dateOffset(rand(0, 14)) : undefined,
    resolvedAt: ['recovered', 'closed'].includes(status) ? dateOffset(rand(0, 7)) : undefined,
    affectedAssets: Array.from({ length: rand(1, 5) }, () => gid('AST')),
    indicators: Array.from({ length: rand(1, 4) }, () => gid('THR')),
    timeline: generateTimeline(severity),
    tags: [category, severity, pick(['internal', 'external', 'cloud', 'on-prem'])],
    mitreTactics: Array.from({ length: rand(1, 3) }, () => pick(MITRE_TACTICS)),
  };
}

// ─── Vulnerabilities ──────────────────────────────────────────────
function generateVulnerability(i: number): Vulnerability {
  const severity = severityWeightedPick();
  const cvssBase = severity === 'critical' ? 9.0 : severity === 'high' ? 7.0 : severity === 'medium' ? 4.0 : 1.0;
  return {
    id: gid('VUL'),
    title: pick([
      'Remote Code Execution via deserialization flaw',
      'SQL Injection in legacy admin panel',
      'Cross-Site Scripting (XSS) in search endpoint',
      'Privilege Escalation via misconfigured IAM role',
      'TLS certificate validation bypass',
      'Server-Side Request Forgery (SSRF) in webhook handler',
      'Insecure Direct Object Reference in file API',
      'Hardcoded credentials in configuration file',
      'Denial of Service via malformed input',
      'Path traversal in file upload service',
    ]),
    description: `A ${severity} severity vulnerability was discovered during ${pick(['scheduled', 'ad-hoc', 'penetration test', 'bug bounty'])} scanning. The issue affects ${pick(['authentication', 'authorization', 'input validation', 'data handling', 'configuration'])} mechanisms.`,
    severity,
    cvssScore: Number((cvssBase + Math.random() * (severity === 'critical' ? 1.0 : 3.0)).toFixed(1)),
    cveId: Math.random() > 0.3 ? `CVE-${2024 + rand(0, 2)}-${rand(10000, 99999)}` : undefined,
    status: pick(VULN_STATUSES),
    scanType: pick(SCAN_TYPES),
    affectedAsset: gid('AST'),
    affectedAssetCriticality: pick(CRITICALITIES),
    discoveredAt: dateOffset(rand(1, 90)),
    patchedAt: ['patched'].includes(pick(VULN_STATUSES)) ? dateOffset(rand(0, 14)) : undefined,
    remediationSteps: [
      'Identify affected component and version',
      'Assess exploitation risk and exposure',
      'Apply vendor-supplied patch or mitigation',
      'Verify fix with regression scan',
      'Update asset inventory and compliance records',
    ],
    exploitAvailable: Math.random() > 0.6,
    discoveredBy: pick(['Automated Scan', 'Penetration Test', 'Bug Bounty', 'Code Review', 'Threat Hunting']),
  };
}

// ─── SIEM Alerts ──────────────────────────────────────────────────
function generateSiemAlert(i: number): SiemAlert {
  const severity = severityWeightedPick();
  return {
    id: gid('ALR'),
    title: pick([
      'Anomalous login activity detected',
      'Malware signature match on endpoint',
      'Unusual DNS query volume',
      'Privilege escalation attempt',
      'Data egress to known C2 IP',
      'Failed authentication spike on SSO',
      'Unauthorized firewall rule change',
      'Suspicious PowerShell execution',
      'Brute force lockout triggered',
      'Crypto mining process detected',
    ]),
    description: `SIEM correlation rule ${pick(['RULE-4521', 'RULE-7823', 'RULE-1190', 'RULE-5643', 'RULE-9012'])} triggered with ${severity} severity. Automated enrichment and correlation applied.`,
    severity,
    source: pick(ALERT_SOURCES),
    ruleName: pick(['brute-force-detect', 'c2-beacon', 'exfil-volume', 'process-anomaly', 'auth-spike', 'malware-hash-match', 'dns-tunnel', 'lateral-movement']),
    matchedPattern: pick(['IP reputation match', 'Behavioral anomaly', 'Signature match', 'Threshold exceeded', 'Regex pattern match', 'YARA rule match']),
    sourceIp: randomIp(),
    destinationIp: randomIp(),
    timestamp: dateOffset(rand(0, 30)),
    status: pick(['open', 'acknowledged', 'investigating', 'resolved', 'dismissed']),
    assignedTo: Math.random() > 0.3 ? pick(ASSIGNABLE_USERS) : undefined,
    enrichedData: {
      'Geo Location': pick(['United States', 'Russia', 'China', 'Brazil', 'Germany', 'India', 'Nigeria']),
      'ASN': `AS${rand(1000, 65535)}`,
      'Reputation Score': `${rand(10, 100)}/100`,
      'First Seen': dateOffset(rand(30, 90)),
    },
    relatedIncidentId: Math.random() > 0.5 ? gid('INC') : undefined,
  };
}

// ─── Assets ───────────────────────────────────────────────────────
function generateAsset(i: number): SecurityAsset {
  const criticality = pick(CRITICALITIES);
  return {
    id: gid('AST'),
    name: pick([
      'prod-web-01', 'prod-api-gateway', 'prod-db-primary', 'staging-app-02',
      'ci-runner-03', 'cdn-edge-01', 'auth-service', 'payment-processor',
      'log-aggregator', 'monitoring-stack', 'vpn-gateway', 'email-relay',
      'ml-training-node', 'redis-cluster', 'kafka-broker', 'elasticsearch-node',
    ]) + `-${rand(1, 50)}`,
    type: pick(ASSET_TYPES),
    ip: randomIp(),
    owner: pick(ASSIGNABLE_USERS),
    department: pick(DEPARTMENTS),
    criticality,
    lastScanDate: dateOffset(rand(0, 14)),
    openVulnerabilities: rand(0, 25),
    criticalVulnerabilities: criticality === 'mission_critical' ? rand(0, 3) : rand(0, 1),
    patchCompliance: rand(60, 100),
    status: pick(['healthy', 'healthy', 'healthy', 'at_risk', 'compromised', 'offline']),
  };
}

// ─── Workflows ────────────────────────────────────────────────────
function generateWorkflow(i: number): SOCWorkflow {
  return {
    id: gid('WF'),
    name: pick([
      'Automated Phishing Response',
      'Ransomware Containment Playbook',
      'DDoS Mitigation Workflow',
      'Credential Compromise Response',
      'Malware Isolation & Analysis',
      'Insider Threat Investigation',
      'Vulnerability Patch Deployment',
      'Incident Escalation Protocol',
      'Threat Intel Enrichment Pipeline',
      'SIEM Alert Auto-Triage',
    ]),
    description: pick([
      'Automated workflow that isolates affected endpoints, extracts IOCs, and creates an incident ticket for analyst review.',
      'Step-by-step play for containing active ransomware outbreaks across the network with automated backup verification.',
      'Triggers CDN failover and rate-limiting when volumetric DDoS patterns are detected by the edge monitoring layer.',
      'Immediate credential rotation and session revocation triggered by confirmed credential compromise alerts.',
      'Endpoint isolation, memory dump collection, and sandbox submission for automated malware behavioral analysis.',
      'Evidence collection workflow for insider threat investigations with chain-of-custody tracking.',
      'Automated patch deployment pipeline with rollback capability for critical vulnerability remediation.',
      'Tiered escalation matrix from L1 → L2 → L3 based on incident severity and SLA thresholds.',
      'Automatic enrichment of raw alerts with threat intel feeds, asset context, and user identity information.',
      'Smart triage that correlates duplicate alerts, assigns priority, and routes to appropriate response queue.',
    ]),
    triggers: [
      pick(['Severity = Critical', 'Category = Ransomware', 'Source = EDR', 'Status = New']),
      pick(['Asset Criticality = Mission Critical', 'SLA Breach Imminent', 'Regulatory Impact = Yes']),
    ],
    steps: Array.from({ length: rand(4, 7) }, (_, j) => pick([
      'Detect and validate alert', 'Enrich with context data', 'Determine impact scope',
      'Execute containment actions', 'Collect forensic evidence', 'Eradicate threat',
      'Restore systems', 'Generate incident report', 'Conduct post-mortem review',
    ])),
    automationLevel: pick(['fully_automated', 'semi_automated', 'manual']),
    lastExecuted: dateOffset(rand(0, 30)),
    executionCount: rand(5, 200),
    avgResponseTimeSeconds: rand(30, 3600),
    successRate: Number((85 + Math.random() * 15).toFixed(1)),
    isEnabled: Math.random() > 0.15,
  };
}

// ─── Activity Log ─────────────────────────────────────────────────
function generateActivityLog(i: number): SOCActivityLog {
  const type = pick<SOCActivityLog['type']>(['incident', 'vulnerability', 'alert', 'asset', 'workflow', 'system']);
  const actions: Record<SOCActivityLog['type'], string[]> = {
    incident: ['Incident created', 'Incident escalated', 'Incident contained', 'Incident resolved', 'Incident reopened'],
    vulnerability: ['Vulnerability discovered', 'Patch applied', 'Risk accepted', 'False positive confirmed', 'Scan completed'],
    alert: ['Alert generated', 'Alert acknowledged', 'Alert dismissed', 'Alert enriched', 'Alert correlated'],
    asset: ['Asset onboarded', 'Asset scanned', 'Asset decommissioned', 'Asset criticality updated', 'Asset quarantined'],
    workflow: ['Workflow executed', 'Workflow enabled', 'Workflow updated', 'Workflow failed', 'Workflow version deployed'],
    system: ['System health check', 'SIEM integration synced', 'Threat intel feed updated', 'Certificate renewed', 'Backup verified'],
  };
  const severity = severityWeightedPick();
  return {
    id: gid('ACT'),
    timestamp: dateOffset(rand(0, 30)),
    type,
    action: pick(actions[type]),
    actor: pick([...ASSIGNABLE_USERS, 'system@soc.io', 'cron-automation']),
    target: `${type.toUpperCase()}-${rand(1000, 9999)}`,
    details: `${pick(actions[type])} — severity ${severity}. Automated processing applied.`,
    severity,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Service API
// ═══════════════════════════════════════════════════════════════════

export class SecurityOpsCenterService {

  public static async getMetrics(filters: SOCFilterState): Promise<SOCDashboardMetrics> {
    await new Promise(r => setTimeout(r, 500));
    const base = {
      totalIncidents: rand(120, 300),
      openIncidents: rand(8, 45),
      criticalIncidents: rand(1, 6),
      meanTimeToDetect: rand(2, 30),
      meanTimeToRespond: rand(15, 120),
      meanTimeToContain: rand(30, 480),
      totalVulnerabilities: rand(200, 800),
      openVulnerabilities: rand(40, 200),
      criticalVulnerabilities: rand(3, 15),
      patchComplianceRate: Number((78 + Math.random() * 20).toFixed(1)),
      activeThreatIndicators: rand(50, 300),
      siemAlertsLast24h: rand(80, 500),
      assetsMonitored: rand(150, 600),
      slaBreaches: rand(0, 8),
      automatedResponsesLast30d: rand(50, 300),
      threatScore: rand(25, 85),
    };
    return base;
  }

  public static async getIncidents(filters: SOCFilterState): Promise<SecurityIncident[]> {
    await new Promise(r => setTimeout(r, 600));
    let data = Array.from({ length: 120 }, (_, i) => generateIncident(i));
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      data = data.filter(inc => inc.title.toLowerCase().includes(q) || inc.id.toLowerCase().includes(q));
    }
    if (filters.severityFilter !== 'all') {
      data = data.filter(inc => inc.severity === filters.severityFilter);
    }
    if (filters.categoryFilter !== 'all') {
      data = data.filter(inc => inc.category === filters.categoryFilter);
    }
    if (filters.statusFilter && filters.statusFilter !== 'all') {
      data = data.filter(inc => inc.status === filters.statusFilter);
    }
    return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public static async getVulnerabilities(filters: SOCFilterState): Promise<Vulnerability[]> {
    await new Promise(r => setTimeout(r, 550));
    let data = Array.from({ length: 100 }, (_, i) => generateVulnerability(i));
    if (filters.severityFilter !== 'all') {
      data = data.filter(v => v.severity === filters.severityFilter);
    }
    return data.sort((a, b) => b.cvssScore - a.cvssScore);
  }

  public static async getThreatIndicators(filters: SOCFilterState): Promise<ThreatIndicator[]> {
    await new Promise(r => setTimeout(r, 500));
    let data = Array.from({ length: 80 }, (_, i) => generateIndicator(i));
    if (filters.severityFilter !== 'all') {
      data = data.filter(t => t.severity === filters.severityFilter);
    }
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      data = data.filter(t => t.value.toLowerCase().includes(q) || t.tags.some(tag => tag.includes(q)));
    }
    return data.sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime());
  }

  public static async getSiemAlerts(filters: SOCFilterState): Promise<SiemAlert[]> {
    await new Promise(r => setTimeout(r, 600));
    let data = Array.from({ length: 150 }, (_, i) => generateSiemAlert(i));
    if (filters.severityFilter !== 'all') {
      data = data.filter(a => a.severity === filters.severityFilter);
    }
    if (filters.sourceFilter !== 'all') {
      data = data.filter(a => a.source === filters.sourceFilter);
    }
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      data = data.filter(a => a.title.toLowerCase().includes(q) || a.ruleName.includes(q));
    }
    return data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public static async getAssets(filters: SOCFilterState): Promise<SecurityAsset[]> {
    await new Promise(r => setTimeout(r, 500));
    let data = Array.from({ length: 60 }, (_, i) => generateAsset(i));
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      data = data.filter(a => a.name.toLowerCase().includes(q) || a.ip.includes(q));
    }
    return data.sort((a, b) => {
      const order: AssetCriticality[] = ['mission_critical', 'high', 'medium', 'low'];
      return order.indexOf(a.criticality) - order.indexOf(b.criticality);
    });
  }

  public static async getWorkflows(): Promise<SOCWorkflow[]> {
    await new Promise(r => setTimeout(r, 400));
    return Array.from({ length: 10 }, (_, i) => generateWorkflow(i));
  }

  public static async getActivityLog(filters: SOCFilterState): Promise<SOCActivityLog[]> {
    await new Promise(r => setTimeout(r, 500));
    let data = Array.from({ length: 200 }, (_, i) => generateActivityLog(i));
    if (filters.severityFilter !== 'all') {
      data = data.filter(l => l.severity === filters.severityFilter);
    }
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      data = data.filter(l => l.action.toLowerCase().includes(q) || l.actor.toLowerCase().includes(q));
    }
    return data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
}
