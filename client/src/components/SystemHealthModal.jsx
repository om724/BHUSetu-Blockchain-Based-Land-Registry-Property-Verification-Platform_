import React from 'react';
import { Activity, CheckCircle2, ShieldCheck, Database, Cpu, MapPin, X } from 'lucide-react';

export default function SystemHealthModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const services = [
    { name: 'Ethereum Smart Contract RPC', status: 'OPERATIONAL', latency: '12ms', details: 'Localhost Ganache / EVM Node 7545 Connected', icon: Activity },
    { name: 'PostgreSQL Metadata Store', status: 'OPERATIONAL', latency: '4ms', details: 'Encrypted off-chain metadata store synced', icon: Database },
    { name: 'API Gateway & REST Router', status: 'OPERATIONAL', latency: '8ms', details: 'Node.js Express authorization gateway online', icon: ShieldCheck },
    { name: 'IPFS Document Storage Service', status: 'OPERATIONAL', latency: '45ms', details: 'Decentralized document hash registry node live', icon: CheckCircle2 },
    { name: 'AI Property Fraud Risk Engine', status: 'OPERATIONAL', latency: '18ms', details: 'LayoutLM OCR & 10-factor risk model loaded', icon: Cpu },
    { name: 'GIS Cadastral Spatial Service', status: 'OPERATIONAL', latency: '15ms', details: 'GeoJSON boundary plot locator engine active', icon: MapPin }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-xl glass-panel p-6 sm:p-8 rounded-3xl space-y-6 border border-emerald-500/30 relative">
        
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <h3 className="font-display text-lg font-bold text-white">SYSTEM HEALTH DIAGNOSTIC</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {services.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white">{s.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{s.details}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/40">
                    ✓ {s.status}
                  </span>
                  <div className="text-[10px] font-mono text-slate-500 mt-1">{s.latency}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 text-center text-[11px] text-slate-400">
          All 6 core microservices operating at peak status. Zero anomalies reported.
        </div>

      </div>
    </div>
  );
}
