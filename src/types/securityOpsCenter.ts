// ═══════════════════════════════════════════════════════════════════
// Enterprise Security Operations Center (SOC) — Type Definitions
// ═══════════════════════════════════════════════════════════════════

export type ThreatSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type ThreatCategory =
  | 'malware'
  | 'phishing'
  | 'ransomware'
  | 'ddos'
  | 'brute_force'
  | 'data_exfiltration'
  | 'insider_threat'
  | 'supply_chain'
  | 'zero_day'
  | 'credential_stuffing';

export type IncidentStatus =
  | 'new'
  | 'investigating'
  | 'contained'
  | 'eradicated'
  | 'recovered'
  | 'closed'
  | 'escalated';

export type IncidentPriority = 'P1' | 'P2' | 'P3' | 'P4';

export type VulnerabilityStatus =
  | 'open'
  | 'patched'
  | 'mitigated'
  | 'accepted_risk'
  | 'false_positive';

export type ScanType =
  | 'network'
  | 'web_application'
  | 'container'
  | 'infrastructure'
  | 'cloud';

export type AlertSource =
  | 'siem'
  | 'ids'
  | 'edr'
  | 'cloud_trail'
  | 'email_gateway'
  | 'threat_intel'
  | 'user_report'
  | 'honeypot';

export type AssetCriticality = 'mission_critical' | 'high' | 'medium' | 'low';

export interface ThreatIndicator {
  id: string;
  type: 'ip' | 'domain' | 'hash' | 'url' | 'email';
  value: string;
  threat: ThreatCategory;
  severity: ThreatSeverity;
  confidence: number; // 0–100
  source: string;
  firstSeen: string;
  lastSeen: string;
  tags: string[];
  relatedIndicators: string[];
  description: string;
}

export interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: ThreatSeverity;
  priority: IncidentPriority;
  status: IncidentStatus;
  category: ThreatCategory;
  assignee: string;
  reporter: string;
  createdAt: string;
  updatedAt: string;
  detectedAt: string;
  containedAt?: string;
  resolvedAt?: string;
  affectedAssets: string[];
  indicators: string[];
  timeline: IncidentTimelineEntry[];
  tags: string[];
  mitreTactics: string[];
}

export interface IncidentTimelineEntry {
  timestamp: string;
  action: string;
  actor: string;
  details: string;
}

export interface Vulnerability {
  id: string;
  title: string;
  description: string;
  severity: ThreatSeverity;
  cvssScore: number;
  cveId?: string;
  status: VulnerabilityStatus;
  scanType: ScanType;
  affectedAsset: string;
  affectedAssetCriticality: AssetCriticality;
  discoveredAt: string;
  patchedAt?: string;
  remediationSteps: string[];
  exploitAvailable: boolean;
  discoveredBy: string;
}

export interface SiemAlert {
  id: string;
  title: string;
  description: string;
  severity: ThreatSeverity;
  source: AlertSource;
  ruleName: string;
  matchedPattern: string;
  sourceIp: string;
  destinationIp: string;
  timestamp: string;
  status: 'open' | 'acknowledged' | 'investigating' | 'resolved' | 'dismissed';
  assignedTo?: string;
  enrichedData?: Record<string, string>;
  relatedIncidentId?: string;
}

export interface SecurityAsset {
  id: string;
  name: string;
  type: 'server' | 'workstation' | 'network_device' | 'cloud_instance' | 'container' | 'database';
  ip: string;
  owner: string;
  department: string;
  criticality: AssetCriticality;
  lastScanDate: string;
  openVulnerabilities: number;
  criticalVulnerabilities: number;
  patchCompliance: number;
  status: 'healthy' | 'at_risk' | 'compromised' | 'offline';
}

export interface SOCWorkflow {
  id: string;
  name: string;
  description: string;
  triggers: string[];
  steps: string[];
  automationLevel: 'fully_automated' | 'semi_automated' | 'manual';
  lastExecuted: string;
  executionCount: number;
  avgResponseTimeSeconds: number;
  successRate: number;
  isEnabled: boolean;
}

export interface SOCDashboardMetrics {
  totalIncidents: number;
  openIncidents: number;
  criticalIncidents: number;
  meanTimeToDetect: number; // minutes
  meanTimeToRespond: number; // minutes
  meanTimeToContain: number; // minutes
  totalVulnerabilities: number;
  openVulnerabilities: number;
  criticalVulnerabilities: number;
  patchComplianceRate: number;
  activeThreatIndicators: number;
  siemAlertsLast24h: number;
  assetsMonitored: number;
  slaBreaches: number;
  automatedResponsesLast30d: number;
  threatScore: number; // 0–100
}

export interface SOCActivityLog {
  id: string;
  timestamp: string;
  type: 'incident' | 'vulnerability' | 'alert' | 'asset' | 'workflow' | 'system';
  action: string;
  actor: string;
  target: string;
  details: string;
  severity: ThreatSeverity;
}

export type SOCTab =
  | 'overview'
  | 'incidents'
  | 'vulnerabilities'
  | 'threat_intel'
  | 'siem_alerts'
  | 'assets'
  | 'workflows'
  | 'activity';

export interface SOCFilterState {
  searchQuery: string;
  severityFilter: ThreatSeverity | 'all';
  statusFilter: string;
  categoryFilter: ThreatCategory | 'all';
  dateRange: '24h' | '7d' | '30d' | '90d' | 'all';
  sourceFilter: AlertSource | 'all';
}
