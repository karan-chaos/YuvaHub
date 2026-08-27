// ═══════════════════════════════════════════════════════════════════
// Enterprise Security Operations Center (SOC) — Main Page
// ═══════════════════════════════════════════════════════════════════

import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert, Bug, Activity, Eye, AlertTriangle, Network,
  RefreshCw, Search, Filter, Zap, Clock, Shield, Target,
  Server, Settings, ChevronRight, X,
} from 'lucide-react';
import { ThreatIntelligenceCard } from '../../components/Enterprise/ThreatIntelligenceCard';
import { VulnerabilityScanResults } from '../../components/Enterprise/VulnerabilityScanResults';
import { SecurityIncidentTimeline } from '../../components/Enterprise/SecurityIncidentTimeline';
import { SecurityOpsCenterService } from '../../services/SecurityOpsCenterService';
import {
  SOCDashboardMetrics, ThreatIndicator, SecurityIncident,
  Vulnerability, SiemAlert, SecurityAsset, SOCWorkflow,
  SOCActivityLog, SOCTab, SOCFilterState,
  ThreatSeverity, ThreatCategory, AlertSource,
} from '../../types/securityOpsCenter';

const TABS: Array<{ id: SOCTab; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', icon: <Eye className="h-4 w-4" /> },
  { id: 'incidents', label: 'Incidents', icon: <AlertTriangle className="h-4 w-4" /> },
  { id: 'vulnerabilities', label: 'Vulnerabilities', icon: <Bug className="h-4 w-4" /> },
  { id: 'threat_intel', label: 'Threat Intel', icon: <Target className="h-4 w-4" /> },
  { id: 'siem_alerts', label: 'SIEM Alerts', icon: <Activity className="h-4 w-4" /> },
  { id: 'assets', label: 'Assets', icon: <Server className="h-4 w-4" /> },
  { id: 'workflows', label: 'Workflows', icon: <Settings className="h-4 w-4" /> },
  { id: 'activity', label: 'Activity', icon: <Network className="h-4 w-4" /> },
];

const SEV_COLORS: Record<ThreatSeverity, string> = {
  critical: 'bg-red-500', high: 'bg-orange-500', medium: 'bg-amber-500',
  low: 'bg-blue-500', info: 'bg-slate-400',
};

const SEV_TEXT: Record<ThreatSeverity, string> = {
  critical: 'text-red-600', high: 'text-orange-600', medium: 'text-amber-600',
  low: 'text-blue-600', info: 'text-slate-500',
};

const ALERT_STATUS_COLORS: Record<string, string> = {
  open: 'bg-red-100 text-red-700',
  acknowledged: 'bg-blue-100 text-blue-700',
  investigating: 'bg-amber-100 text-amber-700',
  resolved: 'bg-emerald-100 text-emerald-700',
  dismissed: 'bg-slate-100 text-slate-600',
};

const ASSET_STATUS_COLORS: Record<string, string> = {
  healthy: 'bg-emerald-100 text-emerald-700',
  at_risk: 'bg-amber-100 text-amber-700',
  compromised: 'bg-red-100 text-red-700',
  offline: 'bg-slate-100 text-slate-600',
};

const CRIT_COLORS: Record<string, string> = {
  mission_critical: 'bg-red-100 text-red-700',
  high: 'bg-orange-100 text-orange-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-slate-100 text-slate-600',
};

const ACTIVITY_TYPE_COLORS: Record<string, string> = {
  incident: 'bg-red-50 text-red-600',
  vulnerability: 'bg-orange-50 text-orange-600',
  alert: 'bg-amber-50 text-amber-600',
  asset: 'bg-blue-50 text-blue-600',
  workflow: 'bg-purple-50 text-purple-600',
  system: 'bg-emerald-50 text-emerald-600',
};

export const SecurityOperationsCenter: React.FC = () => {
  const [tab, setTab] = useState<SOCTab>('overview');
  const [metrics, setMetrics] = useState<SOCDashboardMetrics | null>(null);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [threatIndicators, setThreatIndicators] = useState<ThreatIndicator[]>([]);
  const [siemAlerts, setSiemAlerts] = useState<SiemAlert[]>([]);
  const [assets, setAssets] = useState<SecurityAsset[]>([]);
  const [workflows, setWorkflows] = useState<SOCWorkflow[]>([]);
  const [activity, setActivity] = useState<SOCActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [filters, setFilters] = useState<SOCFilterState>({
    searchQuery: '',
    severityFilter: 'all',
    statusFilter: 'all',
    categoryFilter: 'all',
    dateRange: '30d',
    sourceFilter: 'all',
  });
  const [showFilters, setShowFilters] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [m, inc, vul, ti, al, ast, wf, act] = await Promise.all([
        SecurityOpsCenterService.getMetrics(filters),
        SecurityOpsCenterService.getIncidents(filters),
        SecurityOpsCenterService.getVulnerabilities(filters),
        SecurityOpsCenterService.getThreatIndicators(filters),
        SecurityOpsCenterService.getSiemAlerts(filters),
        SecurityOpsCenterService.getAssets(filters),
        SecurityOpsCenterService.getWorkflows(),
        SecurityOpsCenterService.getActivityLog(filters),
      ]);
      setMetrics(m);
      setIncidents(inc);
      setVulnerabilities(vul);
      setThreatIndicators(ti);
      setSiemAlerts(al);
      setAssets(ast);
      setWorkflows(wf);
      setActivity(act);
    } catch (e) {
      setError('Failed to load SOC data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  const updateFilter = <K extends keyof SOCFilterState>(key: K, value: SOCFilterState[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      searchQuery: '', severityFilter: 'all', statusFilter: 'all',
      categoryFilter: 'all', dateRange: '30d', sourceFilter: 'all',
    });
  };

  const hasActiveFilters = filters.severityFilter !== 'all' || filters.statusFilter !== 'all' ||
    filters.categoryFilter !== 'all' || filters.sourceFilter !== 'all' || filters.searchQuery !== '';

  // ─── Overview Tab ─────────────────────────────────────────────
  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Open Incidents', value: metrics?.openIncidents ?? 0, icon: <AlertTriangle className="h-4 w-4" />, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Critical Vulns', value: metrics?.criticalVulnerabilities ?? 0, icon: <Bug className="h-4 w-4" />, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Threat Score', value: `${metrics?.threatScore ?? 0}/100`, icon: <Shield className="h-4 w-4" />, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'MTTD', value: `${metrics?.meanTimeToDetect ?? 0}m`, icon: <Clock className="h-4 w-4" />, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'SIEM Alerts (24h)', value: metrics?.siemAlertsLast24h ?? 0, icon: <Activity className="h-4 w-4" />, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'SLA Breaches', value: metrics?.slaBreaches ?? 0, icon: <Zap className="h-4 w-4" />, color: 'text-red-600', bg: 'bg-red-50' },
        ].map((m, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={`p-1.5 rounded-lg ${m.bg}`}>
                <span className={m.color}>{m.icon}</span>
              </div>
              <span className="text-[10px] font-medium text-slate-500">{m.label}</span>
            </div>
            <p className="text-xl font-bold text-slate-800">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Mean Time to Respond', value: `${metrics?.meanTimeToRespond ?? 0}m`, color: 'text-blue-600' },
          { label: 'Mean Time to Contain', value: `${metrics?.meanTimeToContain ?? 0}m`, color: 'text-amber-600' },
          { label: 'Patch Compliance', value: `${metrics?.patchComplianceRate ?? 0}%`, color: 'text-emerald-600' },
          { label: 'Automated Responses', value: metrics?.automatedResponsesLast30d ?? 0, color: 'text-purple-600' },
        ].map((m, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-100 p-3 text-center">
            <p className="text-xs text-slate-500 mb-1">{m.label}</p>
            <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Threat Intel + Recent SIEM */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ThreatIntelligenceCard indicators={threatIndicators} isLoading={isLoading} />
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-amber-50 rounded-lg">
              <Activity className="h-5 w-5 text-amber-600" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">Recent SIEM Alerts</h3>
          </div>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {siemAlerts.slice(0, 10).map(alert => (
              <div key={alert.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${SEV_COLORS[alert.severity]}`} />
                    <p className="text-xs font-medium text-slate-700 truncate">{alert.title}</p>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 ml-4">
                    {alert.ruleName} · {alert.source.toUpperCase()} · {new Date(alert.timestamp).toLocaleDateString()}
                  </p>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ml-2 ${ALERT_STATUS_COLORS[alert.status]}`}>
                  {alert.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Incidents + Asset Risk */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SecurityIncidentTimeline incidents={incidents} isLoading={isLoading} />
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Server className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">Asset Risk Overview</h3>
          </div>
          <div className="space-y-2">
            {assets.slice(0, 10).map(asset => (
              <div key={asset.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-700 truncate">{asset.name}</p>
                  <p className="text-[10px] text-slate-400">{asset.type.replace(/_/g, ' ')} · {asset.ip}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {asset.criticalVulnerabilities > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                      {asset.criticalVulnerabilities} critical
                    </span>
                  )}
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CRIT_COLORS[asset.criticality]}`}>
                    {asset.criticality.replace(/_/g, ' ').toUpperCase()}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${ASSET_STATUS_COLORS[asset.status]}`}>
                    {asset.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // ─── Incidents Tab ────────────────────────────────────────────
  const renderIncidents = () => (
    <div className="space-y-4">
      <SecurityIncidentTimeline incidents={incidents} isLoading={isLoading} />
    </div>
  );

  // ─── Vulnerabilities Tab ──────────────────────────────────────
  const renderVulnerabilities = () => (
    <VulnerabilityScanResults vulnerabilities={vulnerabilities} isLoading={isLoading} />
  );

  // ─── Threat Intel Tab ─────────────────────────────────────────
  const renderThreatIntel = () => (
    <div className="space-y-6">
      <ThreatIntelligenceCard indicators={threatIndicators} isLoading={isLoading} />
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">All Threat Indicators</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left py-2 px-3 font-semibold text-slate-500">Type</th>
                <th className="text-left py-2 px-3 font-semibold text-slate-500">Value</th>
                <th className="text-left py-2 px-3 font-semibold text-slate-500">Severity</th>
                <th className="text-left py-2 px-3 font-semibold text-slate-500">Confidence</th>
                <th className="text-left py-2 px-3 font-semibold text-slate-500">Source</th>
                <th className="text-left py-2 px-3 font-semibold text-slate-500">Tags</th>
                <th className="text-left py-2 px-3 font-semibold text-slate-500">Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {threatIndicators.slice(0, 30).map(ind => (
                <tr key={ind.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-2 px-3 font-medium text-slate-700 uppercase">{ind.type}</td>
                  <td className="py-2 px-3 font-mono text-slate-600 max-w-[200px] truncate">{ind.value}</td>
                  <td className="py-2 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold bg-${ind.severity === 'critical' ? 'red' : ind.severity === 'high' ? 'orange' : ind.severity === 'medium' ? 'amber' : 'blue'}-100 text-${ind.severity === 'critical' ? 'red' : ind.severity === 'high' ? 'orange' : ind.severity === 'medium' ? 'amber' : 'blue'}-700`}>
                      {ind.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-1">
                      <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${ind.confidence}%` }} />
                      </div>
                      <span className="text-slate-500">{ind.confidence}%</span>
                    </div>
                  </td>
                  <td className="py-2 px-3 text-slate-600">{ind.source}</td>
                  <td className="py-2 px-3">
                    <div className="flex gap-1 flex-wrap">
                      {ind.tags.slice(0, 2).map((tag, i) => (
                        <span key={i} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px]">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2 px-3 text-slate-400">{new Date(ind.lastSeen).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ─── SIEM Alerts Tab ──────────────────────────────────────────
  const renderSiemAlerts = () => (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800">SIEM Alert Feed</h3>
        <span className="text-xs text-slate-400">{siemAlerts.length} alerts</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Severity</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Alert</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Rule</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Source</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Status</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Source IP</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {siemAlerts.slice(0, 30).map(alert => (
              <tr key={alert.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="py-2 px-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${SEV_COLORS[alert.severity]}`} />
                </td>
                <td className="py-2 px-3 font-medium text-slate-700 max-w-[200px] truncate">{alert.title}</td>
                <td className="py-2 px-3 text-slate-500 font-mono">{alert.ruleName}</td>
                <td className="py-2 px-3 text-slate-600 uppercase">{alert.source.replace(/_/g, ' ')}</td>
                <td className="py-2 px-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${ALERT_STATUS_COLORS[alert.status]}`}>
                    {alert.status.toUpperCase()}
                  </span>
                </td>
                <td className="py-2 px-3 font-mono text-slate-500">{alert.sourceIp}</td>
                <td className="py-2 px-3 text-slate-400">{new Date(alert.timestamp).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ─── Assets Tab ───────────────────────────────────────────────
  const renderAssets = () => (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800">Monitored Assets</h3>
        <span className="text-xs text-slate-400">{assets.length} assets</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Asset</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Type</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">IP</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Criticality</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Open Vulns</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Patch %</th>
              <th className="text-left py-2 px-3 font-semibold text-slate-500">Status</th>
            </tr>
          </thead>
          <tbody>
            {assets.slice(0, 30).map(asset => (
              <tr key={asset.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="py-2 px-3 font-medium text-slate-700">{asset.name}</td>
                <td className="py-2 px-3 text-slate-500 capitalize">{asset.type.replace(/_/g, ' ')}</td>
                <td className="py-2 px-3 font-mono text-slate-500">{asset.ip}</td>
                <td className="py-2 px-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CRIT_COLORS[asset.criticality]}`}>
                    {asset.criticality.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </td>
                <td className="py-2 px-3">
                  <span className={asset.criticalVulnerabilities > 0 ? 'font-bold text-red-600' : 'text-slate-600'}>
                    {asset.openVulnerabilities}
                  </span>
                  {asset.criticalVulnerabilities > 0 && (
                    <span className="ml-1 text-[10px] text-red-500">({asset.criticalVulnerabilities} critical)</span>
                  )}
                </td>
                <td className="py-2 px-3">
                  <div className="flex items-center gap-1.5">
                    <div className="w-10 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${asset.patchCompliance >= 90 ? 'bg-emerald-500' : asset.patchCompliance >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${asset.patchCompliance}%` }}
                      />
                    </div>
                    <span className="text-slate-500">{asset.patchCompliance}%</span>
                  </div>
                </td>
                <td className="py-2 px-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${ASSET_STATUS_COLORS[asset.status]}`}>
                    {asset.status.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ─── Workflows Tab ────────────────────────────────────────────
  const renderWorkflows = () => (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800">Automated Response Workflows</h3>
        <span className="text-xs text-slate-400">{workflows.length} workflows</span>
      </div>
      <div className="space-y-3">
        {workflows.map(wf => (
          <div key={wf.id} className="border border-slate-100 rounded-xl p-4 hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${wf.isEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                <h4 className="text-sm font-semibold text-slate-800">{wf.name}</h4>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                wf.automationLevel === 'fully_automated' ? 'bg-emerald-100 text-emerald-700' :
                wf.automationLevel === 'semi_automated' ? 'bg-amber-100 text-amber-700' :
                'bg-slate-100 text-slate-600'
              }`}>
                {wf.automationLevel.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-600 mb-2">{wf.description}</p>
            <div className="flex items-center gap-4 text-[10px] text-slate-400">
              <span>Executions: <strong className="text-slate-600">{wf.executionCount}</strong></span>
              <span>Avg Response: <strong className="text-slate-600">{wf.avgResponseTimeSeconds}s</strong></span>
              <span>Success Rate: <strong className="text-slate-600">{wf.successRate}%</strong></span>
              <span>Last Run: <strong className="text-slate-600">{new Date(wf.lastExecuted).toLocaleDateString()}</strong></span>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {wf.steps.map((step, i) => (
                <React.Fragment key={i}>
                  <span className="px-2 py-0.5 bg-slate-50 text-slate-600 rounded text-[10px]">{step}</span>
                  {i < wf.steps.length - 1 && <ChevronRight className="h-3 w-3 text-slate-300 mt-0.5" />}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ─── Activity Tab ─────────────────────────────────────────────
  const renderActivity = () => (
    <div className="bg-white rounded-2xl border border-slate-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800">SOC Activity Log</h3>
        <span className="text-xs text-slate-400">{activity.length} entries</span>
      </div>
      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {activity.slice(0, 40).map(entry => (
          <div key={entry.id} className="flex items-center gap-3 bg-slate-50 rounded-lg px-3 py-2">
            <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${ACTIVITY_TYPE_COLORS[entry.type]}`}>
              {entry.type.toUpperCase()}
            </div>
            <div className={`w-2 h-2 rounded-full shrink-0 ${SEV_COLORS[entry.severity]}`} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-700 truncate">{entry.action}</p>
              <p className="text-[10px] text-slate-400">
                {entry.actor} · {entry.target} · {new Date(entry.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ─── Tab Router ───────────────────────────────────────────────
  const renderTab = () => {
    switch (tab) {
      case 'overview': return renderOverview();
      case 'incidents': return renderIncidents();
      case 'vulnerabilities': return renderVulnerabilities();
      case 'threat_intel': return renderThreatIntel();
      case 'siem_alerts': return renderSiemAlerts();
      case 'assets': return renderAssets();
      case 'workflows': return renderWorkflows();
      case 'activity': return renderActivity();
      default: return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl text-white shadow-lg shadow-red-500/20">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Security Operations Center</h1>
                <p className="text-xs text-slate-500">Real-time threat monitoring, incident response & vulnerability management</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  autoRefresh
                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                Auto-refresh {autoRefresh ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  hasActiveFilters
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Filter className="h-3.5 w-3.5" />
                Filters
                {hasActiveFilters && (
                  <span className="w-4 h-4 bg-purple-500 text-white rounded-full text-[10px] flex items-center justify-center">!</span>
                )}
              </button>
              <button
                onClick={load}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg text-xs font-medium transition-colors"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          {showFilters && (
            <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search alerts, incidents, indicators..."
                    value={filters.searchQuery}
                    onChange={e => updateFilter('searchQuery', e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400"
                  />
                </div>
                <select
                  value={filters.severityFilter}
                  onChange={e => updateFilter('severityFilter', e.target.value as ThreatSeverity | 'all')}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                  <option value="info">Info</option>
                </select>
                <select
                  value={filters.categoryFilter}
                  onChange={e => updateFilter('categoryFilter', e.target.value as ThreatCategory | 'all')}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  {['malware', 'phishing', 'ransomware', 'ddos', 'brute_force', 'data_exfiltration', 'insider_threat', 'supply_chain', 'zero_day', 'credential_stuffing'].map(c => (
                    <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
                  ))}
                </select>
                <select
                  value={filters.sourceFilter}
                  onChange={e => updateFilter('sourceFilter', e.target.value as AlertSource | 'all')}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
                >
                  <option value="all">All Sources</option>
                  {['siem', 'ids', 'edr', 'cloud_trail', 'email_gateway', 'threat_intel', 'user_report', 'honeypot'].map(s => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
                <select
                  value={filters.dateRange}
                  onChange={e => updateFilter('dateRange', e.target.value as SOCFilterState['dateRange'])}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
                >
                  <option value="24h">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                  <option value="all">All Time</option>
                </select>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1 px-3 py-2 text-xs text-red-600 hover:text-red-700 font-medium"
                  >
                    <X className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-1 mt-4 overflow-x-auto pb-1">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  tab === t.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={load} className="text-red-600 hover:text-red-800 font-medium text-xs">Retry</button>
          </div>
        )}
        {renderTab()}
      </div>
    </div>
  );
};
