// ═══════════════════════════════════════════════════════════════════
// Enterprise Document Classification & Data Governance — Service Layer
// ═══════════════════════════════════════════════════════════════════

import {
  ClassificationLevel, DocumentStatus, RetentionAction,
  GovernancePolicyStatus, ComplianceRegulation, RiskSeverity,
  ClassifiedDocument, DataRetentionPolicy, GovernancePolicy,
  GovernanceMetrics, GovernanceAlert, GovernanceActivityEntry,
  GovernanceFilterState
} from '../types/documentGovernance';

const gid = (p: string) => `${p}-${Math.random().toString(36).substring(2, 10)}`;
const rand = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

const CLASSIFICATIONS: ClassificationLevel[] = [
  'public', 'internal', 'confidential', 'restricted', 'top_secret'
];

const DEPARTMENTS = [
  'Engineering', 'Human Resources', 'Finance', 'Legal',
  'Marketing', 'Operations', 'Security', 'Data Science',
  'Product', 'Customer Success'
];

const REGULATIONS: ComplianceRegulation[] = [
  'GDPR', 'HIPAA', 'SOX', 'CCPA', 'ISO27001', 'NIST', 'PCI_DSS', 'FERPA'
];

const OWNERS = [
  'alice@corp.io', 'bob@corp.io', 'carol@corp.io', 'dave@corp.io',
  'eve@corp.io', 'frank@corp.io', 'grace@corp.io', 'henry@corp.io'
];

const DOC_NAMES = [
  'Q4 Financial Report', 'Employee Handbook 2025', 'API Key Inventory',
  'Vendor Agreement - CloudCo', 'Penetration Test Results', 'Customer Database Export',
  'Board Meeting Minutes', 'Product Roadmap v3.2', 'Security Audit Report',
  'GDPR Data Processing Agreement', 'HIPAA Compliance Checklist',
  'SOC2 Evidence Package', 'Incident Response Playbook',
  'Architecture Decision Record #47', 'Infrastructure-as-Code Terraform Files',
  'CI/CD Pipeline Configuration', 'User Research Study Results',
  'Merger Due Diligence Docs', 'Patent Application Draft',
  'Employee Salary Matrix', 'Marketing Campaign Analytics',
  'Log Analysis - Production Incident', 'Encryption Key Rotation Log',
  'Third-Party Risk Assessment', 'Business Continuity Plan',
  'Data Subject Access Request Log', 'Access Review Audit Trail',
  'Cloud Cost Optimization Report', 'Machine Learning Training Dataset',
  'Regulatory Filing Submission'
];

const MIME_TYPES = [
  'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain', 'application/vnd.ms-excel', 'application/json',
  'application/zip', 'text/csv', 'application/vnd.ms-powerpoint'
];

const POLICY_NAMES = [
  'Data Classification & Handling Policy', 'Retention & Disposal Schedule',
  'Access Control Governance', 'Encryption Standards Policy',
  'Incident Response Governance', 'Third-Party Data Sharing Policy',
  'Employee Data Protection Policy', 'Cloud Data Governance Framework',
  'Sensitive Data Discovery Protocol', 'Regulatory Compliance Mandate'
];

const RETENTION_ACTIONS: RetentionAction[] = [
  'retain', 'archive', 'delete', 'review', 'encrypt'
];

function daysFromNow(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  return dt.toISOString();
}

function generateDocuments(count: number): ClassifiedDocument[] {
  return Array.from({ length: count }, (_, i) => {
    const classification = pick(CLASSIFICATIONS);
    const status = pick(['active', 'active', 'active', 'archived', 'pending_review', 'quarantined'] as DocumentStatus[]);
    const violations = classification === 'top_secret' ? rand(0, 3) :
                       classification === 'restricted' ? rand(0, 4) :
                       classification === 'confidential' ? rand(0, 6) : rand(0, 2);

    return {
      id: gid('doc'),
      name: DOC_NAMES[i % DOC_NAMES.length],
      classification,
      status,
      owner: pick(OWNERS),
      department: pick(DEPARTMENTS),
      fileSize: `${(Math.random() * 50 + 0.1).toFixed(1)} MB`,
      mimeType: pick(MIME_TYPES),
      createdAt: daysFromNow(-rand(1, 365)),
      lastAccessedAt: daysFromNow(-rand(0, 30)),
      lastReviewedAt: Math.random() > 0.4 ? daysFromNow(-rand(1, 90)) : undefined,
      retentionExpiry: daysFromNow(rand(30, 730)),
      tags: [pick(['sensitive', 'regulatory', 'internal-only', 'legacy', 'active-project'])],
      encryptionApplied: classification === 'restricted' || classification === 'top_secret' || Math.random() > 0.5,
      accessCount: rand(0, 200),
      riskScore: parseFloat((Math.random() * 100).toFixed(1)),
      violations
    };
  });
}

function generateRetentionPolicies(): DataRetentionPolicy[] {
  return CLASSIFICATIONS.map(cls => ({
    id: gid('ret'),
    name: `${cls.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} Retention Policy`,
    description: `Automated retention and disposal rules for ${cls.replace(/_/g, ' ')} classified documents.`,
    classification: cls,
    retentionDays: cls === 'top_secret' ? 2555 : cls === 'restricted' ? 1825 : cls === 'confidential' ? 1095 : cls === 'internal' ? 730 : 365,
    action: pick(RETENTION_ACTIONS),
    regulations: [pick(REGULATIONS), pick(REGULATIONS)],
    isEnabled: Math.random() > 0.2,
    createdBy: pick(OWNERS),
    createdAt: daysFromNow(-rand(30, 365)),
    lastAppliedAt: daysFromNow(-rand(1, 30)),
    affectedDocuments: rand(10, 500),
    lastRunResults: {
      processed: rand(50, 200),
      retained: rand(30, 100),
      archived: rand(10, 50),
      deleted: rand(0, 20),
      errors: rand(0, 5)
    }
  }));
}

function generatePolicies(): GovernancePolicy[] {
  return POLICY_NAMES.map((name, i) => ({
    id: gid('pol'),
    name,
    description: `Enterprise governance policy: ${name}. Covers data handling, access controls, and regulatory compliance.`,
    status: pick(['active', 'active', 'active', 'draft', 'under_review', 'expired'] as GovernancePolicyStatus[]),
    regulations: [pick(REGULATIONS), pick(REGULATIONS)],
    classifications: CLASSIFICATIONS.slice(0, rand(2, 5)),
    requirements: [
      `${name} must be reviewed quarterly`,
      `All violations require escalation within 24h`,
      `Annual compliance attestation required`
    ],
    createdBy: pick(OWNERS),
    createdAt: daysFromNow(-rand(60, 365)),
    expiresAt: daysFromNow(rand(30, 365)),
    lastAuditAt: daysFromNow(-rand(1, 60)),
    complianceScore: parseFloat((70 + Math.random() * 30).toFixed(1)),
    violationsCount: rand(0, 15),
    owner: pick(OWNERS)
  }));
}

function generateAlerts(): GovernanceAlert[] {
  const titles = [
    'Encryption not applied to confidential document',
    'Retention policy expiration approaching',
    'Unauthorized access attempt detected',
    'Document classification missing',
    'Policy compliance score below threshold',
    'Sensitive data exported without approval',
    'Access review overdue for restricted documents',
    'Vendor sharing policy violation',
    'Data residency requirement breach',
    'Orphaned document ownership detected'
  ];

  return Array.from({ length: 12 }, () => ({
    id: gid('alert'),
    title: pick(titles),
    description: 'Automated governance monitoring has detected a potential compliance issue requiring attention.',
    severity: pick(['critical', 'high', 'high', 'medium', 'medium', 'low'] as RiskSeverity[]),
    documentId: Math.random() > 0.3 ? gid('doc') : undefined,
    policyId: Math.random() > 0.5 ? gid('pol') : undefined,
    classification: pick(CLASSIFICATIONS),
    status: pick(['open', 'open', 'investigating', 'resolved', 'dismissed'] as const),
    createdAt: daysFromNow(-rand(0, 14)),
    resolvedAt: Math.random() > 0.5 ? daysFromNow(-rand(0, 3)) : undefined
  }));
}

function generateActivity(): GovernanceActivityEntry[] {
  const actions = [
    { action: 'Document Classified', details: 'Document reclassified from internal to confidential' },
    { action: 'Retention Policy Applied', details: 'Automated retention schedule executed for Q4 documents' },
    { action: 'Policy Updated', details: 'Encryption standards policy updated with new requirements' },
    { action: 'Access Review Completed', details: 'Quarterly access review for restricted documents completed' },
    { action: 'Document Quarantined', details: 'Document flagged for potential policy violation' },
    { action: 'Alert Resolved', details: 'Governance alert resolved after investigation' },
    { action: 'Encryption Applied', details: 'AES-256 encryption applied to sensitive document' },
    { action: 'Compliance Audit Run', details: 'Automated compliance check completed for all active policies' },
    { action: 'Document Archived', details: 'Document moved to archive per retention schedule' },
    { action: 'Access Revoked', details: 'Access permissions revoked for former employee' }
  ];

  return Array.from({ length: 25 }, (_, i) => {
    const entry = pick(actions);
    return {
      id: gid('act'),
      action: entry.action,
      actor: pick(OWNERS),
      targetDocument: Math.random() > 0.4 ? pick(DOC_NAMES) : undefined,
      targetPolicy: Math.random() > 0.6 ? pick(POLICY_NAMES) : undefined,
      details: entry.details,
      timestamp: daysFromNow(-rand(0, 30)),
      severity: pick(['info', 'info', 'warning', 'success'] as const)
    };
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export class DocumentGovernanceService {
  private static documents = generateDocuments(35);
  private static retentionPolicies = generateRetentionPolicies();
  private static policies = generatePolicies();
  private static alerts = generateAlerts();
  private static activity = generateActivity();

  static async getMetrics(): Promise<GovernanceMetrics> {
    await new Promise(r => setTimeout(r, 300));
    const docs = this.documents;
    const docsByClassification = {} as Record<ClassificationLevel, number>;
    const docsByDept = {} as Record<string, number>;
    const riskDist = { critical: 0, high: 0, medium: 0, low: 0 };

    CLASSIFICATIONS.forEach(cls => { docsByClassification[cls] = 0; });

    docs.forEach(d => {
      docsByClassification[d.classification]++;
      docsByDept[d.department] = (docsByDept[d.department] || 0) + 1;
      if (d.riskScore >= 80) riskDist.critical++;
      else if (d.riskScore >= 60) riskDist.high++;
      else if (d.riskScore >= 30) riskDist.medium++;
      else riskDist.low++;
    });

    const totalViolations = docs.reduce((sum, d) => sum + d.violations, 0);
    const criticalViolations = docs.filter(d => d.riskScore >= 80).reduce((sum, d) => sum + d.violations, 0);
    const encryptionCount = docs.filter(d => d.encryptionApplied).length;

    return {
      totalDocuments: docs.length,
      classifiedDocuments: docs.filter(d => d.status !== 'deleted').length,
      unclassifiedDocuments: docs.filter(d => !d.tags.length).length,
      overallComplianceScore: parseFloat((80 + Math.random() * 18).toFixed(1)),
      activePolicies: this.policies.filter(p => p.status === 'active').length,
      pendingReviews: docs.filter(d => d.status === 'pending_review').length,
      retentionActionsPending: rand(5, 25),
      totalViolations,
      criticalViolations,
      encryptionCoverage: parseFloat(((encryptionCount / docs.length) * 100).toFixed(1)),
      documentsByClassification: docsByClassification,
      documentsByDepartment: docsByDept,
      riskDistribution: riskDist
    };
  }

  static async getDocuments(filters: GovernanceFilterState): Promise<ClassifiedDocument[]> {
    await new Promise(r => setTimeout(r, 250));
    let result = [...this.documents];

    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q)
      );
    }
    if (filters.classificationFilter !== 'all') {
      result = result.filter(d => d.classification === filters.classificationFilter);
    }
    if (filters.statusFilter !== 'all') {
      result = result.filter(d => d.status === filters.statusFilter);
    }
    if (filters.departmentFilter !== 'all') {
      result = result.filter(d => d.department === filters.departmentFilter);
    }

    return result;
  }

  static async getRetentionPolicies(): Promise<DataRetentionPolicy[]> {
    await new Promise(r => setTimeout(r, 200));
    return [...this.retentionPolicies];
  }

  static async getPolicies(): Promise<GovernancePolicy[]> {
    await new Promise(r => setTimeout(r, 200));
    return [...this.policies];
  }

  static async getAlerts(): Promise<GovernanceAlert[]> {
    await new Promise(r => setTimeout(r, 200));
    return [...this.alerts];
  }

  static async getActivity(): Promise<GovernanceActivityEntry[]> {
    await new Promise(r => setTimeout(r, 200));
    return [...this.activity];
  }

  static async getDepartments(): Promise<string[]> {
    return [...DEPARTMENTS];
  }
}
