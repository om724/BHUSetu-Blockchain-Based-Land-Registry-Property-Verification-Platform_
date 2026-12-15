import React from 'react';
import { Cpu, CheckCircle2, AlertTriangle, ShieldAlert, Info, HelpCircle } from 'lucide-react';
import { calculatePropertyRisk } from '../services/fraudEngine';

export default function FraudRiskPanel({ property, disputes = [], documents = [] }) {
  if (!property) return null;

  const assessment = calculatePropertyRisk(property, documents, disputes);

  return (
    <div className="glass-card p-6 rounded-2xl space-y-6">
      
      {/* Header & Risk Score Meter */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-amber-400" />
            <span>AI Property Fraud Risk Engine</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Decision-support risk assessment module</p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-400">Score:</span>
          <div className={`px-3 py-1 rounded-xl text-xs font-extrabold flex items-center space-x-1.5 ${
            assessment.category === 'HIGH' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
            assessment.category === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
            'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
          }`}>
            <span>{assessment.score} / 100</span>
            <span>({assessment.category})</span>
          </div>
        </div>
      </div>

      {/* Transparent Explanation Banner */}
      <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start space-x-2">
        <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white">Assessment Rationale: </span>
          <span>{assessment.summary}</span>
        </div>
      </div>

      {/* Itemized Risk Factors Breakdown */}
      <div className="space-y-2.5">
        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Evaluation Factors</h4>
        
        {assessment.factors.map((factor, idx) => (
          <div 
            key={idx} 
            className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-colors ${
              factor.risk 
                ? 'bg-amber-500/5 border-amber-500/30 text-amber-300' 
                : 'bg-slate-900/60 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              {factor.risk ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              )}
              <div>
                <div className="font-bold text-white">{factor.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{factor.text}</div>
              </div>
            </div>

            {factor.impact !== 0 && (
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                +{factor.impact}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Legal Authority Disclaimer */}
      <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[10px] text-slate-500 flex items-center space-x-2">
        <HelpCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span>
          AI risk scores act as decision support for government officers. Final legal authority remains with authorized revenue officers.
        </span>
      </div>

    </div>
  );
}
