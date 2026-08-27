// ═══════════════════════════════════════════════════════════════════
// Enterprise Document Classification & Data Governance — Type Definitions
// ═══════════════════════════════════════════════════════════════════

export type ClassificationLevel =
  | 'public'
  | 'internal'
  | 'confidential'
  | 'restricted'
  | 'top_secret';

export type DocumentStatus =
  | 'active'
  | 'archived'
  | 'pending_review'
  | 'quarantined'
  | 'deleted';

export type RetentionAction =
  | 'retain'
  | 'archive'
  | 'delete'
  | 'review'
  | 'encrypt';

export type GovernancePolicyStatus =
  | 'active'
  | 'draft'
  | 'expired'
  | 'under_review';

export type ComplianceRegulation =
  | 'GDPR'
  | 'HIPAA'
  | 'SOX'
  | 'CCPA'
  | 'ISO27001'
  | 'NIST'
  | 'PCI_DSS'
  | 'FERPA';

export type RiskSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface ClassifiedDocument {
  id: string;
  name: string;
  classification: ClassificationLevel;
  status: DocumentStatus;
  owner: string;
  department: string;
  fileSize: string;
  mimeType: string;
  createdAt: string;
  lastAccessedAt: string;
  lastReviewedAt?: string;
  retentionExpiry: string;
  tags: string[];
  encryptionApplied: boolean;
  accessCount: number;
  riskScore: number;
  violations: number;
}

export interface DataRetentionPolicy {
  id: string;
  name: string;
  description: string;
  classification: ClassificationLevel;
  retentionDays: number;
  action: RetentionAction;
  regulations: ComplianceRegulation[];
  isEnabled: boolean;
  createdBy: string;
  createdAt: string;
  lastAppliedAt: string;
  affectedDocuments: number;
  lastRunResults?: {
    processed: number;
    retained: number;
    archived: number;
    deleted: number;
    errors: number;
  };
}

export interface GovernancePolicy {
  id: string;
  name: string;
  description: string;
  status: GovernancePolicyStatus;
  regulations: ComplianceRegulation[];
  classifications: ClassificationLevel[];
  requirements: string[];
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  lastAuditAt: string;
  complianceScore: number;
  violationsCount: number;
  owner: string;
}

export interface GovernanceMetrics {
  totalDocuments: number;
  classifiedDocuments: number;
  unclassifiedDocuments: number;
  overallComplianceScore: number;
  activePolicies: number;
  pendingReviews: number;
  retentionActionsPending: number;
  totalViolations: number;
  criticalViolations: number;
  encryptionCoverage: number;
  documentsByClassification: Record<ClassificationLevel, number>;
  documentsByDepartment: Record<string, number>;
  riskDistribution: Record<RiskSeverity, number>;
}

export interface GovernanceAlert {
  id: string;
  title: string;
  description: string;
  severity: RiskSeverity;
  documentId?: string;
  policyId?: string;
  classification?: ClassificationLevel;
  status: 'open' | 'investigating' | 'resolved' | 'dismissed';
  createdAt: string;
  resolvedAt?: string;
}

export interface GovernanceActivityEntry {
  id: string;
  action: string;
  actor: string;
  targetDocument?: string;
  targetPolicy?: string;
  details: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'error' | 'success';
}

export type GovernanceTab =
  | 'overview'
  | 'documents'
  | 'retention'
  | 'policies'
  | 'alerts'
  | 'activity';

export interface GovernanceFilterState {
  searchQuery: string;
  classificationFilter: ClassificationLevel | 'all';
  statusFilter: DocumentStatus | 'all';
  departmentFilter: string | 'all';
  dateRange: '7d' | '30d' | '90d' | 'all';
}
