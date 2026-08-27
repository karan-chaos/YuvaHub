// ═══════════════════════════════════════════════════════════════════
// Governance Policy Editor — Policy management and compliance view
// ═══════════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  FileText, Shield, CheckCircle, AlertTriangle, Clock, Edit3, Eye,
  ChevronDown, ChevronUp, Users, BarChart3
} from 'lucide-react';
import { GovernancePolicy, ClassificationLevel, GovernancePolicyStatus } from '../../types/documentGovernance';

const STATUS_CONFIG: Record<GovernancePolicyStatus, { label: string; bg: string; text: string; icon: React.ReactNode }> = {
  active: { label: 'Active', bg: 'bg-emerald-100', text: 'text-emerald-700', icon: <CheckCircle className="h-3 w-3" /> },
  draft: { label: 'Draft', bg: 'bg-slate-100', text: 'text-slate-600', icon: <Edit3 className="h-3 w-3" /> },
  expired: { label: 'Expired', bg: 'bg-red-100', text: 'text-red-700', icon: <AlertTriangle className="h-3 w-3" /> },
  under_review: { label: 'Under Review', bg: 'bg-amber-100', text: 'text-amber-700', icon: <Clock className="h-3 w-3" /> }
};

const CLS_BADGE: Record<ClassificationLevel, string> = {
  public: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  internal: 'bg-blue-50 text-blue-600 border-blue-200',
  confidential: 'bg-amber-50 text-amber-600 border-amber-200',
  restricted: 'bg-orange-50 text-orange-600 border-orange-200',
  top_secret: 'bg-red-50 text-red-600 border-red-200'
};

interface Props {
  policies: GovernancePolicy[];
  isLoading: boolean;
}

export const GovernancePolicyEditor: React.FC<Props> = ({ policies, isLoading }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<GovernancePolicyStatus | 'all'>('all');

  const filteredPolicies = statusFilter === 'all'
    ? policies
    : policies.filter(p => p.status === statusFilter);

  const statusCounts = policies.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse border border-slate-100 rounded-xl p-4">
            <div className="h-4 bg-slate-200 rounded w-2/3 mb-3" />
            <div className="h-3 bg-slate-100 rounded w-full mb-2" />
            <div className="h-3 bg-slate-100 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(Object.keys(STATUS_CONFIG) as GovernancePolicyStatus[]).map(status => {
          const cfg = STATUS_CONFIG[status];
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
              className={`rounded-xl p-4 text-left transition-all border ${
                statusFilter === status
                  ? 'ring-2 ring-indigo-400 border-indigo-200 bg-white shadow-md'
                  : 'border-slate-100 bg-white hover:shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className={`p-1 rounded-md ${cfg.bg} ${cfg.text}`}>{cfg.icon}</span>
                <span className="text-xs font-bold text-slate-600">{cfg.label}</span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">{statusCounts[status] || 0}</p>
            </button>
          );
        })}
      </div>

      {/* Policy list */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50"><FileText className="h-5 w-5 text-indigo-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Governance Policies</h3>
              <p className="text-xs text-slate-500">{filteredPolicies.length} policies {statusFilter !== 'all' ? `(filtered: ${STATUS_CONFIG[statusFilter].label})` : ''}</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-50 max-h-[800px] overflow-y-auto">
          {filteredPolicies.map(policy => {
            const isExpanded = expandedId === policy.id;
            const statusCfg = STATUS_CONFIG[policy.status];
            const complianceColor = policy.complianceScore >= 90 ? 'text-emerald-600' :
                                    policy.complianceScore >= 75 ? 'text-amber-600' : 'text-red-600';
            const complianceBg = policy.complianceScore >= 90 ? 'bg-emerald-50' :
                                 policy.complianceScore >= 75 ? 'bg-amber-50' : 'bg-red-50';

            return (
              <div key={policy.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-indigo-50 flex-shrink-0 mt-0.5">
                    <Shield className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-800 truncate">{policy.name}</h4>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${statusCfg.bg} ${statusCfg.text}`}>
                            {statusCfg.icon} {statusCfg.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-2 line-clamp-1">{policy.description}</p>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className={`px-3 py-1.5 rounded-xl ${complianceBg} text-center`}>
                          <p className={`text-sm font-extrabold ${complianceColor}`}>{policy.complianceScore}%</p>
                          <p className="text-[9px] font-medium text-slate-400">Compliance</p>
                        </div>
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : policy.id)}
                          className="p-1 rounded-lg hover:bg-slate-100 transition"
                        >
                          {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                        </button>
                      </div>
                    </div>

                    {/* Quick info row */}
                    <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {policy.owner}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Audit: {new Date(policy.lastAuditAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> {policy.violationsCount} violations</span>
                    </div>

                    {/* Regulations & Classifications */}
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      {policy.regulations.map(reg => (
                        <span key={reg} className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                          {reg}
                        </span>
                      ))}
                      <span className="text-slate-300 mx-1">·</span>
                      {policy.classifications.map(cls => (
                        <span key={cls} className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${CLS_BADGE[cls]}`}>
                          {cls.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
                        <div>
                          <h5 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                            <Eye className="h-3.5 w-3.5" /> Requirements
                          </h5>
                          <ul className="space-y-1.5">
                            {policy.requirements.map((req, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                                <CheckCircle className="h-3.5 w-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                                {req}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="bg-white rounded-lg p-3 border border-slate-100">
                            <p className="text-lg font-extrabold text-slate-900">{policy.complianceScore}%</p>
                            <p className="text-[10px] font-medium text-slate-400">Score</p>
                          </div>
                          <div className="bg-white rounded-lg p-3 border border-slate-100">
                            <p className="text-lg font-extrabold text-slate-900">{policy.violationsCount}</p>
                            <p className="text-[10px] font-medium text-slate-400">Violations</p>
                          </div>
                          <div className="bg-white rounded-lg p-3 border border-slate-100">
                            <p className="text-lg font-extrabold text-slate-900">{policy.classifications.length}</p>
                            <p className="text-[10px] font-medium text-slate-400">Classifications</p>
                          </div>
                          <div className="bg-white rounded-lg p-3 border border-slate-100">
                            <p className="text-lg font-extrabold text-slate-900">{policy.regulations.length}</p>
                            <p className="text-[10px] font-medium text-slate-400">Regulations</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-200">
                          <span>Created: {new Date(policy.createdAt).toLocaleDateString()}</span>
                          <span>Expires: {new Date(policy.expiresAt).toLocaleDateString()}</span>
                          <span>By: {policy.createdBy}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GovernancePolicyEditor;
