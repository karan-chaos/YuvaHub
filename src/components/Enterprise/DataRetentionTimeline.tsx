// ═══════════════════════════════════════════════════════════════════
// Data Retention Timeline — Retention policies and execution history
// ═══════════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  Clock, Archive, Trash2, ShieldCheck, AlertCircle, ChevronDown, ChevronUp,
  PlayCircle, PauseCircle, CheckCircle, History
} from 'lucide-react';
import { DataRetentionPolicy, ClassificationLevel } from '../../types/documentGovernance';

const ACTION_ICONS: Record<string, React.ReactNode> = {
  retain: <ShieldCheck className="h-4 w-4 text-emerald-500" />,
  archive: <Archive className="h-4 w-4 text-blue-500" />,
  delete: <Trash2 className="h-4 w-4 text-red-500" />,
  review: <Clock className="h-4 w-4 text-amber-500" />,
  encrypt: <ShieldCheck className="h-4 w-4 text-purple-500" />
};

const CLS_BADGE: Record<ClassificationLevel, string> = {
  public: 'bg-emerald-100 text-emerald-700',
  internal: 'bg-blue-100 text-blue-700',
  confidential: 'bg-amber-100 text-amber-700',
  restricted: 'bg-orange-100 text-orange-700',
  top_secret: 'bg-red-100 text-red-700'
};

interface Props {
  policies: DataRetentionPolicy[];
  isLoading: boolean;
}

export const DataRetentionTimeline: React.FC<Props> = ({ policies, isLoading }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showInactive, setShowInactive] = useState(false);

  const filteredPolicies = showInactive ? policies : policies.filter(p => p.isEnabled);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
            <div className="h-3 bg-slate-100 rounded w-full mb-1" />
            <div className="h-3 bg-slate-100 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50"><Clock className="h-5 w-5 text-blue-600" /></div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Data Retention Policies</h3>
              <p className="text-xs text-slate-500">{filteredPolicies.length} policies · {policies.filter(p => p.isEnabled).length} active</p>
            </div>
          </div>
          <button
            onClick={() => setShowInactive(!showInactive)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition ${showInactive ? 'bg-slate-100 text-slate-600' : 'bg-blue-50 text-blue-600'}`}
          >
            {showInactive ? 'Hide Inactive' : 'Show All'}
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-50 max-h-[700px] overflow-y-auto">
        {filteredPolicies.map((policy, idx) => {
          const isExpanded = expandedId === policy.id;
          const results = policy.lastRunResults;

          return (
            <div key={policy.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-start gap-4">
                {/* Timeline indicator */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    policy.isEnabled ? 'bg-blue-100' : 'bg-slate-100'
                  }`}>
                    {ACTION_ICONS[policy.action]}
                  </div>
                  {idx < filteredPolicies.length - 1 && (
                    <div className="w-px h-full min-h-[20px] bg-slate-200 mt-1" />
                  )}
                </div>

                {/* Policy content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h4 className="text-sm font-bold text-slate-800 truncate">{policy.name}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${CLS_BADGE[policy.classification]}`}>
                          {policy.classification.replace(/_/g, ' ')}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          policy.isEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {policy.isEnabled ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mb-2">{policy.description}</p>
                    </div>

                    <button
                      onClick={() => setExpandedId(isExpanded ? null : policy.id)}
                      className="p-1 rounded-lg hover:bg-slate-100 transition flex-shrink-0"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {policy.retentionDays} days
                    </span>
                    <span className="flex items-center gap-1">
                      <Archive className="h-3 w-3" /> {policy.affectedDocuments} docs
                    </span>
                    <span className="capitalize">{policy.action.replace(/_/g, ' ')}</span>
                  </div>

                  {/* Regulations badges */}
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    {policy.regulations.map(reg => (
                      <span key={reg} className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600">
                        {reg}
                      </span>
                    ))}
                  </div>

                  {/* Expanded details */}
                  {isExpanded && results && (
                    <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                      <div className="flex items-center gap-2 mb-2">
                        <History className="h-4 w-4 text-slate-500" />
                        <span className="text-xs font-bold text-slate-700">Last Execution Results</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {[
                          { label: 'Processed', value: results.processed, color: 'text-blue-600', bg: 'bg-blue-50' },
                          { label: 'Retained', value: results.retained, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                          { label: 'Archived', value: results.archived, color: 'text-blue-600', bg: 'bg-blue-50' },
                          { label: 'Deleted', value: results.deleted, color: 'text-red-600', bg: 'bg-red-50' },
                          { label: 'Errors', value: results.errors, color: 'text-amber-600', bg: 'bg-amber-50' }
                        ].map(r => (
                          <div key={r.label} className={`${r.bg} rounded-lg p-3 text-center`}>
                            <p className={`text-lg font-extrabold ${r.color}`}>{r.value}</p>
                            <p className="text-[10px] font-medium text-slate-500">{r.label}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-200">
                        <span>Created by {policy.createdBy}</span>
                        <span>Last run: {new Date(policy.lastAppliedAt).toLocaleDateString()}</span>
                        <span>Expires: {new Date(policy.retentionDays > 0 ? new Date(Date.now() + policy.retentionDays * 86400000).toISOString() : policy.lastAppliedAt).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {policy.isEnabled ? (
                          <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                            <PlayCircle className="h-3.5 w-3.5" /> Policy enabled — next run scheduled
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-medium text-slate-400">
                            <PauseCircle className="h-3.5 w-3.5" /> Policy paused
                          </span>
                        )}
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
  );
};

export default DataRetentionTimeline;
