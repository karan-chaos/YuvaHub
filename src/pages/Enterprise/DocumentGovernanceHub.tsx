// ═══════════════════════════════════════════════════════════════════
// Enterprise Document Classification & Data Governance Hub — Main Page
// ═══════════════════════════════════════════════════════════════════

import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield, FileText, Clock, AlertTriangle, Activity, Eye, RefreshCw, X,
  Search, Filter, Lock, ChevronRight, User, Building2
} from 'lucide-react';
import { DocumentClassificationCard } from '../../components/Enterprise/DocumentClassificationCard';
import { DataRetentionTimeline } from '../../components/Enterprise/DataRetentionTimeline';
import { GovernancePolicyEditor } from '../../components/Enterprise/GovernancePolicyEditor';
import { DocumentGovernanceService } from '../../services/DocumentGovernanceService';
import {
  GovernanceMetrics, ClassifiedDocument, DataRetentionPolicy,
  GovernancePolicy, GovernanceAlert, GovernanceActivityEntry,
  GovernanceTab, GovernanceFilterState, ClassificationLevel, DocumentStatus
} from '../../types/documentGovernance';

const TABS: Array<{ id: GovernanceTab; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', icon: <Eye className="h-4 w-4" /> },
  { id: 'documents', label: 'Documents', icon: <FileText className="h-4 w-4" /> },
  { id: 'retention', label: 'Retention', icon: <Clock className="h-4 w-4" /> },
  { id: 'policies', label: 'Policies', icon: <Shield className="h-4 w-4" /> },
  { id: 'alerts', label: 'Alerts', icon: <AlertTriangle className="h-4 w-4" /> },
  { id: 'activity', label: 'Activity', icon: <Activity className="h-4 w-4" /> }
];

const CLS_COLORS: Record<ClassificationLevel, string> = {
  public: 'bg-emerald-100 text-emerald-700',
  internal: 'bg-blue-100 text-blue-700',
  confidential: 'bg-amber-100 text-amber-700',
  restricted: 'bg-orange-100 text-orange-700',
  top_secret: 'bg-red-100 text-red-700'
};

const SEV_COLORS: Record<string, string> = {
  critical: 'bg-red-500', high: 'bg-orange-500', medium: 'bg-amber-500', low: 'bg-blue-500'
};

const STATUS_COLORS: Record<DocumentStatus, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  archived: 'bg-slate-100 text-slate-600',
  pending_review: 'bg-amber-100 text-amber-700',
  quarantined: 'bg-red-100 text-red-700',
  deleted: 'bg-slate-100 text-slate-400'
};

export const DocumentGovernanceHub: React.FC = () => {
  const [tab, setTab] = useState<GovernanceTab>('overview');
  const [metrics, setMetrics] = useState<GovernanceMetrics | null>(null);
  const [documents, setDocuments] = useState<ClassifiedDocument[]>([]);
  const [retentionPolicies, setRetentionPolicies] = useState<DataRetentionPolicy[]>([]);
  const [policies, setPolicies] = useState<GovernancePolicy[]>([]);
  const [alerts, setAlerts] = useState<GovernanceAlert[]>([]);
  const [activity, setActivity] = useState<GovernanceActivityEntry[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [docPage, setDocPage] = useState(1);
  const docsPerPage = 10;

  const [filters, setFilters] = useState<GovernanceFilterState>({
    searchQuery: '',
    classificationFilter: 'all',
    statusFilter: 'all',
    departmentFilter: 'all',
    dateRange: '30d'
  });

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [m, d, rp, p, al, act, depts] = await Promise.all([
        DocumentGovernanceService.getMetrics(),
        DocumentGovernanceService.getDocuments(filters),
        DocumentGovernanceService.getRetentionPolicies(),
        DocumentGovernanceService.getPolicies(),
        DocumentGovernanceService.getAlerts(),
        DocumentGovernanceService.getActivity(),
        DocumentGovernanceService.getDepartments()
      ]);
      setMetrics(m);
      setDocuments(d);
      setRetentionPolicies(rp);
      setPolicies(p);
      setAlerts(al);
      setActivity(act);
      setDepartments(depts);
    } catch {
      setError('Failed to load governance data.');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    if (!autoRefresh) return;
    const i = setInterval(load, 30000);
    return () => clearInterval(i);
  }, [autoRefresh, load]);

  const openAlerts = alerts.filter(a => a.status === 'open' || a.status === 'investigating');
  const paginatedDocs = documents.slice((docPage - 1) * docsPerPage, docPage * docsPerPage);
  const totalDocPages = Math.ceil(documents.length / docsPerPage);

  const renderTab = () => {
    switch (tab) {
      case 'overview':
        return (
          <div className="space-y-8">
            <DocumentClassificationCard metrics={metrics} isLoading={isLoading} onRefresh={load} />
            {openAlerts.length > 0 && (
              <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl border border-red-200 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-red-100 rounded-xl"><AlertTriangle className="h-5 w-5 text-red-600" /></div>
                  <div>
                    <h3 className="text-sm font-bold text-red-800">Governance Alerts ({openAlerts.length})</h3>
                    <p className="text-xs text-red-600">Requires immediate attention</p>
                  </div>
                  <button onClick={() => setTab('alerts')} className="ml-auto px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 transition">View All</button>
                </div>
                <div className="space-y-2">
                  {openAlerts.slice(0, 3).map(a => (
                    <div key={a.id} className="flex items-center gap-3 px-4 py-2.5 bg-white/80 rounded-xl border border-red-100">
                      <div className={`w-2 h-2 rounded-full ${SEV_COLORS[a.severity]}`} />
                      <span className="text-sm font-medium text-slate-800 truncate flex-1">{a.title}</span>
                      {a.classification && <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${CLS_COLORS[a.classification]}`}>{a.classification.replace(/_/g, ' ')}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DataRetentionTimeline policies={retentionPolicies.slice(0, 4)} isLoading={isLoading} />
              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-purple-50"><Activity className="h-5 w-5 text-purple-600" /></div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">Recent Activity</h3>
                      <p className="text-xs text-slate-500">Latest governance events</p>
                    </div>
                  </div>
                </div>
                <div className="divide-y divide-slate-50 max-h-[400px] overflow-y-auto">
                  {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="px-6 py-3 animate-pulse"><div className="h-4 bg-slate-200 rounded w-full" /></div>
                  )) : activity.slice(0, 6).map(entry => (
                    <div key={entry.id} className="px-6 py-3 hover:bg-slate-50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          entry.severity === 'success' ? 'bg-emerald-500' :
                          entry.severity === 'warning' ? 'bg-amber-500' :
                          entry.severity === 'error' ? 'bg-red-500' : 'bg-blue-500'
                        }`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-800 truncate">{entry.action}</p>
                          <p className="text-xs text-slate-500 truncate">{entry.details}</p>
                          <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1"><User className="h-3 w-3" />{entry.actor}</span>
                            <span>{new Date(entry.timestamp).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'documents':
        return (
          <div className="space-y-4">
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-100 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search documents..."
                    value={filters.searchQuery}
                    onChange={e => setFilters(f => ({ ...f, searchQuery: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none"
                  />
                </div>
                <select
                  value={filters.classificationFilter}
                  onChange={e => setFilters(f => ({ ...f, classificationFilter: e.target.value as ClassificationLevel | 'all' }))}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-200 outline-none"
                >
                  <option value="all">All Classifications</option>
                  {(['public', 'internal', 'confidential', 'restricted', 'top_secret'] as ClassificationLevel[]).map(c => (
                    <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
                  ))}
                </select>
                <select
                  value={filters.statusFilter}
                  onChange={e => setFilters(f => ({ ...f, statusFilter: e.target.value as DocumentStatus | 'all' }))}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-200 outline-none"
                >
                  <option value="all">All Statuses</option>
                  {(['active', 'archived', 'pending_review', 'quarantined', 'deleted'] as DocumentStatus[]).map(s => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
                <select
                  value={filters.departmentFilter}
                  onChange={e => setFilters(f => ({ ...f, departmentFilter: e.target.value }))}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-200 outline-none"
                >
                  <option value="all">All Departments</option>
                  {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <button
                  onClick={() => setFilters({ searchQuery: '', classificationFilter: 'all', statusFilter: 'all', departmentFilter: 'all', dateRange: '30d' })}
                  className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {/* Document table */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Document</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Classification</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Owner</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Dept</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Risk</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Encrypted</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Accessed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {isLoading ? Array.from({ length: 8 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-6 py-3"><div className="h-4 bg-slate-200 rounded w-48" /></td>
                        <td className="px-4 py-3"><div className="h-5 bg-slate-200 rounded w-20" /></td>
                        <td className="px-4 py-3"><div className="h-5 bg-slate-200 rounded w-16" /></td>
                        <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-24" /></td>
                        <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-20" /></td>
                        <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-10" /></td>
                        <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-8" /></td>
                        <td className="px-4 py-3"><div className="h-4 bg-slate-200 rounded w-16" /></td>
                      </tr>
                    )) : paginatedDocs.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-12 text-center text-sm text-slate-400">No documents match the current filters.</td>
                      </tr>
                    ) : paginatedDocs.map(doc => (
                      <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <FileText className="h-4 w-4 text-slate-400 flex-shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-800 truncate max-w-[200px]">{doc.name}</p>
                              <p className="text-[11px] text-slate-400">{doc.fileSize} · {doc.mimeType.split('/').pop()}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${CLS_COLORS[doc.classification]}`}>
                            {doc.classification.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize ${STATUS_COLORS[doc.status]}`}>
                            {doc.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">{doc.owner.split('@')[0]}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{doc.department}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-bold ${
                            doc.riskScore >= 80 ? 'text-red-600' :
                            doc.riskScore >= 60 ? 'text-orange-600' :
                            doc.riskScore >= 30 ? 'text-amber-600' : 'text-emerald-600'
                          }`}>{doc.riskScore}</span>
                        </td>
                        <td className="px-4 py-3">
                          {doc.encryptionApplied ? (
                            <Lock className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Lock className="h-4 w-4 text-slate-300" />
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">{new Date(doc.lastAccessedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalDocPages > 1 && (
                <div className="flex items-center justify-between px-6 py-3 border-t border-slate-100 bg-slate-50">
                  <span className="text-xs text-slate-500">
                    Showing {((docPage - 1) * docsPerPage) + 1}–{Math.min(docPage * docsPerPage, documents.length)} of {documents.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setDocPage(p => Math.max(1, p - 1))}
                      disabled={docPage === 1}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 transition"
                    >Prev</button>
                    <span className="text-xs font-bold text-slate-600">{docPage}/{totalDocPages}</span>
                    <button
                      onClick={() => setDocPage(p => Math.min(totalDocPages, p + 1))}
                      disabled={docPage === totalDocPages}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 transition"
                    >Next</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'retention':
        return <DataRetentionTimeline policies={retentionPolicies} isLoading={isLoading} />;

      case 'policies':
        return <GovernancePolicyEditor policies={policies} isLoading={isLoading} />;

      case 'alerts':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-orange-50"><AlertTriangle className="h-5 w-5 text-orange-600" /></div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Governance Alerts</h3>
                  <p className="text-xs text-slate-500">{alerts.length} total · {openAlerts.length} open</p>
                </div>
              </div>
            </div>
            <div className="divide-y divide-slate-50 max-h-[700px] overflow-y-auto">
              {isLoading ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="px-6 py-4 animate-pulse"><div className="h-4 bg-slate-200 rounded w-full" /></div>
              )) : alerts.map(a => (
                <div key={a.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${SEV_COLORS[a.severity]}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h4 className="text-sm font-bold text-slate-800">{a.title}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          a.status === 'open' ? 'bg-red-100 text-red-700' :
                          a.status === 'investigating' ? 'bg-amber-100 text-amber-700' :
                          a.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}>{a.status}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${SEV_COLORS[a.severity]} text-white`}>{a.severity}</span>
                        {a.classification && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${CLS_COLORS[a.classification]}`}>
                            {a.classification.replace(/_/g, ' ')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{a.description}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                        {a.documentId && <span>Doc: {a.documentId.slice(0, 12)}</span>}
                        {a.policyId && <span>Policy: {a.policyId.slice(0, 12)}</span>}
                        <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                        {a.resolvedAt && <span>Resolved: {new Date(a.resolvedAt).toLocaleDateString()}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'activity':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-50"><Activity className="h-5 w-5 text-purple-600" /></div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Governance Activity Log</h3>
                  <p className="text-xs text-slate-500">{activity.length} recorded events</p>
                </div>
              </div>
            </div>
            <div className="divide-y divide-slate-50 max-h-[700px] overflow-y-auto">
              {isLoading ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="px-6 py-4 animate-pulse"><div className="h-4 bg-slate-200 rounded w-full" /></div>
              )) : activity.map(entry => (
                <div key={entry.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                      entry.severity === 'success' ? 'bg-emerald-500' :
                      entry.severity === 'warning' ? 'bg-amber-500' :
                      entry.severity === 'error' ? 'bg-red-500' : 'bg-blue-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-bold text-slate-800">{entry.action}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          entry.severity === 'success' ? 'bg-emerald-100 text-emerald-700' :
                          entry.severity === 'warning' ? 'bg-amber-100 text-amber-700' :
                          entry.severity === 'error' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                        }`}>{entry.severity}</span>
                      </div>
                      <p className="text-xs text-slate-500">{entry.details}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><User className="h-3 w-3" />{entry.actor}</span>
                        {entry.targetDocument && <span>Doc: {entry.targetDocument}</span>}
                        {entry.targetPolicy && <span>Policy: {entry.targetPolicy}</span>}
                        <span>{new Date(entry.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 font-sans">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-100 rounded-full flex items-center gap-1">
                  <Shield className="h-3 w-3" /> Enterprise
                </span>
                <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 rounded-full flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Governance Active
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Document Classification & Data Governance Hub</h1>
              <p className="text-slate-500 mt-1">Classify, protect, and govern enterprise documents across all sensitivity levels.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                  autoRefresh ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'}`} />
                Auto-refresh {autoRefresh ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={load}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-all font-medium text-sm shadow-sm disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </header>

        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="p-1 rounded hover:bg-red-100"><X className="h-4 w-4" /></button>
          </div>
        )}

        {/* Tab bar */}
        <div className="mb-6">
          <div className="flex items-center gap-1 bg-white rounded-xl border border-slate-200 p-1 overflow-x-auto">
            {TABS.map(t => {
              const active = tab === t.id;
              const badge = t.id === 'alerts' && openAlerts.length > 0 ? openAlerts.length : undefined;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                    active ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  {t.icon}{t.label}
                  {badge && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white min-w-[20px] text-center">{badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <main>{renderTab()}</main>

        <footer className="mt-12 pt-6 border-t border-slate-200 text-center text-xs text-slate-400">
          <p>Document Classification & Data Governance Hub · Powered by YuvaHub Enterprise</p>
        </footer>
      </div>
    </div>
  );
};

export default DocumentGovernanceHub;
