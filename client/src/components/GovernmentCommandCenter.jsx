import React from 'react';
import { 
  Building2, ShieldCheck, AlertTriangle, Activity, Users, Database, 
  TrendingUp, RefreshCw, CheckCircle2, Clock, MapPin, ArrowUpRight 
} from 'lucide-react';

export default function GovernmentCommandCenter({ 
  properties = [], 
  disputes = [], 
  auditLogs = [], 
  onLoadDemoData,
  onSelectProperty,
  onTabChange 
}) {
  const verifiedCount = properties.filter(p => p.isVerifiedByRegistrar && p.isVerifiedBySurveyor).length;
  const highRiskCount = properties.filter(p => p.riskScore >= 60 || p.isDisputed).length;

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-8">
      
      {/* Executive Command Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-amber-500/30">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-amber-400 uppercase tracking-widest">
            <Activity className="w-4 h-4" />
            <span>State Land Revenue Governance Portal</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Government Registrar Command Center
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time cadastral analytics, institutional title verification & fraud anomaly heatmaps
          </p>
        </div>

        <button
          onClick={onLoadDemoData}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4 text-slate-950" />
          <span>Load Realistic Demo Data</span>
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="glass-card p-5 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Total Properties</span>
            <Building2 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-white">{properties.length}</div>
          <div className="text-[11px] text-emerald-400 flex items-center space-x-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>100% EVM Anchored</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Verified Titles</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-400">{verifiedCount}</div>
          <div className="text-[11px] text-slate-400">Multi-officer sign-off complete</div>
        </div>

        <div className="glass-card p-5 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Active Disputes</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-amber-400">{disputes.length}</div>
          <div className="text-[11px] text-slate-400">Under Tehsil officer review</div>
        </div>

        <div className="glass-card p-5 rounded-2xl space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>High-Risk Flagged</span>
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-red-400">{highRiskCount}</div>
          <div className="text-[11px] text-red-400">Mandatory investigation queue</div>
        </div>
      </div>

      {/* Main Command Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Pending Verification Officer Queue */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
            <span>Officer Verification Queue</span>
            <span className="text-xs text-amber-400 font-bold">{properties.length} Properties</span>
          </h3>

          <div className="rounded-xl border border-slate-800 overflow-hidden text-xs">
            <div className="grid grid-cols-4 bg-slate-900 p-3 font-bold text-slate-400 text-[11px] border-b border-slate-800">
              <div>Property ID / Title</div>
              <div>Location</div>
              <div>Risk Score</div>
              <div className="text-right">Action</div>
            </div>

            {properties.map(p => (
              <div key={p.id} className="grid grid-cols-4 p-3 border-b border-slate-800/60 items-center hover:bg-slate-900/60 transition-colors">
                <div>
                  <div className="font-mono text-amber-400 font-bold text-[11px]">{p.propertyIdStr}</div>
                  <div className="font-semibold text-white truncate max-w-[160px]">{p.title}</div>
                </div>
                <div className="text-slate-300 truncate">{p.village}, {p.district}</div>
                <div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    p.riskScore >= 60 ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {p.riskScore}/100 ({p.riskLevel})
                  </span>
                </div>
                <div className="text-right">
                  <button
                    onClick={() => {
                      onSelectProperty(p);
                      onTabChange('passport');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold text-[11px]"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real-time System Audit Feed */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
            <span>Real-Time Audit Ledger</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          </h3>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {auditLogs.map(log => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1 text-xs">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="font-mono">{log.timestamp}</span>
                  <span className="font-mono text-amber-400">{log.propertyIdStr}</span>
                </div>
                <div className="font-bold text-white text-[11px]">{log.event}</div>
                <div className="text-[10px] font-mono text-slate-500 truncate">Tx: {log.blockHash}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
