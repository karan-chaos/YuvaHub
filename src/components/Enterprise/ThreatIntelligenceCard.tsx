// ═══════════════════════════════════════════════════════════════════
// Threat Intelligence Card — SOC overview metrics for threat intel
// ═══════════════════════════════════════════════════════════════════

import React from 'react';
import {
  ShieldAlert, Bug, Globe, Link2, Mail, AlertTriangle,
  TrendingUp, Clock, Target
} from 'lucide-react';
import { ThreatIndicator, ThreatSeverity } from '../../types/securityOpsCenter';

const SEV_BADGE: Record<ThreatSeverity, string> = {
  critical: 'bg-red-100 text-red-700 border border-red-200',
  high: 'bg-orange-100 text-orange-700 border border-orange-200',
  medium: 'bg-amber-100 text-amber-700 border border-amber-200',
  low: 'bg-blue-100 text-blue-700 border border-blue-200',
  info: 'bg-slate-100 text-slate-600 border border-slate-200',
};

const TYPE_ICONS: Record<ThreatIndicator['type'], React.ReactNode> = {
  ip: <Globe className="h-4 w-4" />,
  domain: <Link2 className="h-4 w-4" />,
  hash: <Bug className="h-4 w-4" />,
  url: <Link2 className="h-4 w-4" />,
  email: <Mail className="h-4 w-4" />,
};

interface ThreatOverviewProps {
  indicators: ThreatIndicator[];
  isLoading: boolean;
}

export const ThreatIntelligenceCard: React.FC<ThreatOverviewProps> = ({ indicators, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse">
        <div className="h-5 bg-slate-200 rounded w-1/3 mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 bg-slate-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const byType = {
    ip: indicators.filter(i => i.type === 'ip').length,
    domain: indicators.filter(i => i.type === 'domain').length,
    hash: indicators.filter(i => i.type === 'hash').length,
    url: indicators.filter(i => i.type === 'url').length,
    email: indicators.filter(i => i.type === 'email').length,
  };

  const bySeverity = {
    critical: indicators.filter(i => i.severity === 'critical').length,
    high: indicators.filter(i => i.severity === 'high').length,
    medium: indicators.filter(i => i.severity === 'medium').length,
    low: indicators.filter(i => i.severity === 'low').length,
    info: indicators.filter(i => i.severity === 'info').length,
  };

  const avgConfidence = indicators.length > 0
    ? Math.round(indicators.reduce((sum, i) => sum + i.confidence, 0) / indicators.length)
    : 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-50 rounded-lg">
            <ShieldAlert className="h-5 w-5 text-purple-600" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800">Threat Intelligence Overview</h3>
        </div>
        <span className="text-xs text-slate-400">{indicators.length} active indicators</span>
      </div>

      {/* Severity Distribution */}
      <div className="grid grid-cols-5 gap-2 mb-4">
        {(['critical', 'high', 'medium', 'low', 'info'] as ThreatSeverity[]).map(sev => (
          <div key={sev} className="text-center p-2 rounded-lg bg-slate-50">
            <p className="text-lg font-bold text-slate-800">{bySeverity[sev]}</p>
            <p className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full inline-block ${SEV_BADGE[sev]}`}>
              {sev.toUpperCase()}
            </p>
          </div>
        ))}
      </div>

      {/* Type Distribution */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        {(Object.entries(byType) as [ThreatIndicator['type'], number][]).map(([type, count]) => (
          <div key={type} className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full text-xs font-medium text-slate-600">
            {TYPE_ICONS[type]}
            <span className="capitalize">{type.replace('_', ' ')}</span>
            <span className="text-slate-400 ml-1">{count}</span>
          </div>
        ))}
      </div>

      {/* Confidence & Freshness */}
      <div className="flex items-center gap-6 text-xs text-slate-500 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-1.5">
          <Target className="h-3.5 w-3.5 text-purple-500" />
          <span>Avg Confidence: <strong className="text-slate-700">{avgConfidence}%</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-blue-500" />
          <span>Last 24h: <strong className="text-slate-700">{indicators.filter(i => {
            const d = new Date(i.lastSeen);
            return Date.now() - d.getTime() < 86400000;
          }).length} updated</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
          <span>High-Confidence: <strong className="text-slate-700">{indicators.filter(i => i.confidence >= 80).length}</strong></span>
        </div>
      </div>

      {/* Top Indicators Table */}
      <div className="mt-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Top Indicators by Confidence</p>
        <div className="space-y-1.5">
          {indicators
            .sort((a, b) => b.confidence - a.confidence)
            .slice(0, 5)
            .map(ind => (
              <div key={ind.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  {TYPE_ICONS[ind.type]}
                  <code className="font-mono text-slate-700 truncate max-w-[200px]">{ind.value}</code>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${SEV_BADGE[ind.severity]}`}>
                    {ind.severity.toUpperCase()}
                  </span>
                  <span className="text-slate-400 font-medium w-8 text-right">{ind.confidence}%</span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
