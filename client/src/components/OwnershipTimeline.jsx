import React, { useState } from 'react';
import { History, ShieldCheck, ExternalLink, CheckCircle2, FileText, ArrowDown, Lock } from 'lucide-react';

export default function OwnershipTimeline({ history = [], onVerifyOnBlockchain }) {
  const [selectedTx, setSelectedTx] = useState(null);

  return (
    <div className="glass-card p-6 rounded-2xl space-y-6">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <History className="w-4 h-4 text-amber-400" />
            <span>Immutable Blockchain Title History</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Chronological record of all historical title mutations and transfers</p>
        </div>

        <button
          onClick={() => onVerifyOnBlockchain && onVerifyOnBlockchain(history[history.length - 1])}
          className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold flex items-center space-x-1.5 transition-all"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Verify Record on Blockchain</span>
        </button>
      </div>

      {/* Visual Timeline Stepper */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
        {history.map((event, idx) => (
          <div key={idx} className="relative group">
            {/* Timeline Circle Node */}
            <div className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
              idx === history.length - 1 
                ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-md shadow-amber-500/30' 
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}>
              <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
            </div>

            {/* Event Card */}
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-amber-500/30 transition-all space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 font-bold text-xs">
                    {event.year}
                  </span>
                  <span className="text-xs font-semibold text-slate-200">{event.date}</span>
                </div>
                <span className="text-xs font-bold text-emerald-400">{event.price}</span>
              </div>

              {/* Owner Transfer Stepper */}
              <div className="text-xs text-slate-300 flex items-center space-x-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                <span className="text-slate-400">{event.prevOwner}</span>
                <span className="text-amber-400 font-bold">→</span>
                <span className="font-bold text-white">{event.newOwner}</span>
              </div>

              {/* Technical Block Proof Metadata */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] pt-1 font-mono text-slate-400">
                <div>
                  <span className="text-slate-500">Approving Officer:</span>
                  <div className="text-slate-300 font-sans truncate">{event.approvingAuthority}</div>
                </div>
                <div>
                  <span className="text-slate-500">Block #:</span>
                  <div className="text-amber-300">{event.block}</div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-slate-500">TX Hash:</span>
                  <div className="text-slate-300 truncate">{event.txHash}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
