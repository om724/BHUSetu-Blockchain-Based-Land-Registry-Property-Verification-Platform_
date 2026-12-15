import React, { useState } from 'react';
import { Database, ShieldCheck, Search, ExternalLink, Lock } from 'lucide-react';

export default function PublicAuditLedger({ auditLogs = [] }) {
  const [filter, setFilter] = useState('');

  const filteredLogs = auditLogs.filter(l => 
    l.propertyIdStr.toLowerCase().includes(filter.toLowerCase()) ||
    l.event.toLowerCase().includes(filter.toLowerCase()) ||
    l.blockHash.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white flex items-center space-x-2">
            <Database className="w-5 h-5 text-amber-400" />
            <span>Public Transparency Audit Ledger</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Anonymized institutional event log — Zero PII exposed publicly
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search by Property ID or Block Hash..."
            className="w-full px-4 py-2 pl-9 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800 text-xs">
        <div className="grid grid-cols-5 bg-slate-900 p-3.5 font-bold text-slate-400 text-[11px] border-b border-slate-800">
          <div>Timestamp</div>
          <div>Event Action</div>
          <div>Property ID</div>
          <div>Actor Wallet</div>
          <div className="text-right">Block Hash Proof</div>
        </div>

        <div className="divide-y divide-slate-800/60">
          {filteredLogs.map(log => (
            <div key={log.id} className="grid grid-cols-5 p-3.5 items-center hover:bg-slate-900/60 transition-colors">
              <div className="font-mono text-slate-400 text-[11px]">{log.timestamp}</div>
              <div className="font-bold text-white flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>{log.event}</span>
              </div>
              <div className="font-mono text-amber-400 font-bold">{log.propertyIdStr}</div>
              <div className="font-mono text-slate-400">{log.actor}</div>
              <div className="font-mono text-slate-300 text-right text-[11px] truncate flex items-center justify-end space-x-1">
                <span>{log.blockHash}</span>
                <Lock className="w-3 h-3 text-emerald-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
