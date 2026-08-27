// ═══════════════════════════════════════════════════════════════════
// Document Classification Card — Overview metrics for document governance
// ═══════════════════════════════════════════════════════════════════

import React from 'react';
import { Shield, FileText, AlertTriangle, Lock, Eye, TrendingUp } from 'lucide-react';
import { GovernanceMetrics, ClassificationLevel } from '../../types/documentGovernance';

const CLS_COLORS: Record<ClassificationLevel, { bg: string; text: string; border: string }> = {
  public: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  internal: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  confidential: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  restricted: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  top_secret: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' }
};

const CLS_LABELS: Record<ClassificationLevel, string> = {
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
  top_secret: 'Top Secret'
};

interface Props {
  metrics: GovernanceMetrics | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export const DocumentClassificationCard: React.FC<Props> = ({ metrics, isLoading, onRefresh }) => {
  if (isLoading || !metrics) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-2/3 mb-3" />
            <div className="h-8 bg-slate-200 rounded w-1/2 mb-2" />
            <div className="h-3 bg-slate-100 rounded w-full" />
          </div>
        ))}
      </div>
    );
  }

  const topCards = [
    {
      label: 'Total Documents', value: metrics.totalDocuments,
      icon: <FileText className="h-5 w-5" />, color: 'bg-blue-50 text-blue-600',
      sub: `${metrics.classifiedDocuments} classified`
    },
    {
      label: 'Compliance Score', value: `${metrics.overallComplianceScore}%`,
      icon: <Shield className="h-5 w-5" />, color: 'bg-emerald-50 text-emerald-600',
      sub: `${metrics.activePolicies} active policies`
    },
    {
      label: 'Open Violations', value: metrics.totalViolations,
      icon: <AlertTriangle className="h-5 w-5" />, color: 'bg-red-50 text-red-600',
      sub: `${metrics.criticalViolations} critical`
    },
    {
      label: 'Encryption Coverage', value: `${metrics.encryptionCoverage}%`,
      icon: <Lock className="h-5 w-5" />, color: 'bg-purple-50 text-purple-600',
      sub: `${metrics.pendingReviews} pending reviews`
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topCards.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{card.label}</span>
              <div className={`p-2 rounded-xl ${card.color}`}>{card.icon}</div>
            </div>
            <p className="text-3xl font-extrabold text-slate-900 mb-1">{card.value}</p>
            <p className="text-xs text-slate-500">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Classification Distribution */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50"><Eye className="h-5 w-5 text-indigo-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Classification Distribution</h3>
              <p className="text-xs text-slate-500">Documents by sensitivity level</p>
            </div>
          </div>
          <button onClick={onRefresh} className="text-xs font-medium text-indigo-600 hover:text-indigo-800">Refresh</button>
        </div>

        <div className="space-y-3">
          {(Object.keys(metrics.documentsByClassification) as ClassificationLevel[]).map(cls => {
            const count = metrics.documentsByClassification[cls] || 0;
            const pct = metrics.totalDocuments > 0 ? ((count / metrics.totalDocuments) * 100).toFixed(1) : '0';
            const colors = CLS_COLORS[cls];
            return (
              <div key={cls} className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${colors.bg} ${colors.text} ${colors.border} w-28 text-center`}>
                  {CLS_LABELS[cls]}
                </span>
                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      cls === 'top_secret' ? 'bg-red-500' :
                      cls === 'restricted' ? 'bg-orange-500' :
                      cls === 'confidential' ? 'bg-amber-500' :
                      cls === 'internal' ? 'bg-blue-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-slate-700 w-12 text-right">{count}</span>
                <span className="text-xs text-slate-400 w-10 text-right">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Risk Distribution */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-xl bg-red-50"><TrendingUp className="h-5 w-5 text-red-600" /></div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Risk Score Distribution</h3>
            <p className="text-xs text-slate-500">Documents grouped by risk severity</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { key: 'critical' as const, label: 'Critical', color: 'bg-red-500', light: 'bg-red-50', text: 'text-red-700', threshold: '≥80' },
            { key: 'high' as const, label: 'High', color: 'bg-orange-500', light: 'bg-orange-50', text: 'text-orange-700', threshold: '60-79' },
            { key: 'medium' as const, label: 'Medium', color: 'bg-amber-500', light: 'bg-amber-50', text: 'text-amber-700', threshold: '30-59' },
            { key: 'low' as const, label: 'Low', color: 'bg-emerald-500', light: 'bg-emerald-50', text: 'text-emerald-700', threshold: '<30' }
          ].map(r => (
            <div key={r.key} className={`${r.light} rounded-xl p-4 text-center`}>
              <div className={`w-3 h-3 rounded-full ${r.color} mx-auto mb-2`} />
              <p className="text-2xl font-extrabold text-slate-900">{metrics.riskDistribution[r.key]}</p>
              <p className={`text-xs font-bold ${r.text}`}>{r.label}</p>
              <p className="text-[10px] text-slate-400 mt-1">Score {r.threshold}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DocumentClassificationCard;
