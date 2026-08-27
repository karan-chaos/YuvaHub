// ═══════════════════════════════════════════════════════════════════
// Security Incident Timeline — SOC incident response timeline
// ═══════════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import {
  AlertTriangle, Clock, User, ChevronDown, ChevronUp,
  Shield, Eye, ExternalLink, Tag
} from 'lucide-react';
import {
  SecurityIncident, ThreatSeverity, IncidentStatus,
  IncidentPriority, ThreatCategory,
} from '../../types/securityOpsCenter';

const SEV_BADGE: Record<ThreatSeverity, string> = {
  critical: 'bg-red-100 text-red-700 border border-red-200',
  high: 'bg-orange-100 text-orange-700 border border-orange-200',
  medium: 'bg-amber-100 text-amber-700 border border-amber-200',
  low: 'bg-blue-100 text-blue-700 border border-blue-200',
  info: 'bg-slate-100 text-slate-600 border border-slate-200',
};

const STATUS_COLOR: Record<IncidentStatus, string> = {
  new: 'bg-red-50 text-red-700 border border-red-200',
  investigating: 'bg-amber-50 text-amber-700 border border-amber-200',
  contained: 'bg-blue-50 text-blue-700 border border-blue-200',
  eradicated: 'bg-purple-50 text-purple-700 border border-purple-200',
  recovered: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  closed: 'bg-slate-50 text-slate-600 border border-slate-200',
  escalated: 'bg-orange-50 text-orange-700 border border-orange-200',
};

const PRIORITY_COLOR: Record<IncidentPriority, string> = {
  P1: 'bg-red-600 text-white',
  P2: 'bg-orange-500 text-white',
  P3: 'bg-amber-400 text-slate-800',
  P4: 'bg-slate-200 text-slate-600',
};

const CATEGORY_ICON: Record<ThreatCategory, string> = {
  malware: '🦠',
  phishing: '🎣',
  ransomware: '🔒',
  ddos: '🌊',
  brute_force: '🔨',
  data_exfiltration: '📤',
  insider_threat: '🕵️',
  supply_chain: '🔗',
  zero_day: '💥',
  credential_stuffing: '🔑',
};

const TIMELINE_DOT_COLOR: Record<ThreatSeverity, string> = {
  critical: 'bg-red-500 ring-red-200',
  high: 'bg-orange-500 ring-orange-200',
  medium: 'bg-amber-500 ring-amber-200',
  low: 'bg-blue-500 ring-blue-200',
  info: 'bg-slate-400 ring-slate-200',
};

interface Props {
  incidents: SecurityIncident[];
  isLoading: boolean;
}

export const SecurityIncidentTimeline: React.FC<Props> = ({ incidents, isLoading }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse">
        <div className="h-5 bg-slate-200 rounded w-1/3 mb-4" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-xl mb-2" />
        ))}
      </div>
    );
  }

  const severityCount = {
    critical: incidents.filter(i => i.severity === 'critical').length,
    high: incidents.filter(i => i.severity === 'high').length,
    medium: incidents.filter(i => i.severity === 'medium').length,
    low: incidents.filter(i => i.severity === 'low').length,
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-50 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800">Security Incidents</h3>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">{severityCount.critical} Critical</span>
          <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-semibold">{severityCount.high} High</span>
        </div>
      </div>

      {/* Incident List */}
      <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
        {incidents.slice(0, 25).map(incident => (
          <div key={incident.id} className="border border-slate-100 rounded-xl overflow-hidden hover:border-slate-200 transition-colors">
            <button
              onClick={() => setExpandedId(expandedId === incident.id ? null : incident.id)}
              className="w-full px-4 py-3 hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span className="text-lg mt-0.5">{CATEGORY_ICON[incident.category]}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${SEV_BADGE[incident.severity]}`}>
                        {incident.severity.toUpperCase()}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${PRIORITY_COLOR[incident.priority]}`}>
                        {incident.priority}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${STATUS_COLOR[incident.status]}`}>
                        {incident.status.replace(/_/g, ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-800 truncate">{incident.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span>{incident.id}</span>
                      <span>·</span>
                      <span>{incident.assignee}</span>
                      <span>·</span>
                      <span>{new Date(incident.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="shrink-0 mt-1">
                  {expandedId === incident.id
                    ? <ChevronUp className="h-4 w-4 text-slate-400" />
                    : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </div>
              </div>
            </button>

            {expandedId === incident.id && (
              <div className="px-4 pb-4 border-t border-slate-100 pt-3 bg-slate-50/50">
                <p className="text-xs text-slate-600 mb-3">{incident.description}</p>

                {/* MITRE Tactics */}
                <div className="mb-3">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">MITRE ATT&CK Tactics</p>
                  <div className="flex flex-wrap gap-1">
                    {incident.mitreTactics.map((tactic, i) => (
                      <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full text-[10px] font-medium">
                        {tactic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Timeline */}
                <div className="mb-3">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Incident Timeline</p>
                  <div className="relative pl-5">
                    <div className="absolute left-[7px] top-1 bottom-1 w-px bg-slate-200" />
                    {incident.timeline.map((entry, i) => (
                      <div key={i} className="relative mb-3 last:mb-0">
                        <div className={`absolute -left-5 top-1 w-3 h-3 rounded-full ring-2 ${TIMELINE_DOT_COLOR[incident.severity]}`} />
                        <div className="text-xs">
                          <p className="font-medium text-slate-700">{entry.action}</p>
                          <p className="text-slate-400 mt-0.5">
                            {entry.actor} · {new Date(entry.timestamp).toLocaleString()}
                          </p>
                          <p className="text-slate-500 mt-0.5">{entry.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs border-t border-slate-200 pt-3">
                  <div>
                    <span className="text-slate-400">Reporter</span>
                    <p className="font-medium text-slate-700">{incident.reporter}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Detected At</span>
                    <p className="font-medium text-slate-700">{new Date(incident.detectedAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Affected Assets</span>
                    <p className="font-medium text-slate-700">{incident.affectedAssets.length} assets</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Related IOCs</span>
                    <p className="font-medium text-slate-700">{incident.indicators.length} indicators</p>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mt-3">
                  {incident.tags.map((tag, i) => (
                    <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px]">
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
