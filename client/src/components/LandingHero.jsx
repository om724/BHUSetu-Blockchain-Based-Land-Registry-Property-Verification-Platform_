import React, { useState } from 'react';
import { 
  Search, ShieldCheck, FileCheck2, Cpu, CheckCircle, ArrowRight, 
  MapPin, Sparkles, Scale, Database, ChevronRight, AlertCircle, FileText
} from 'lucide-react';

export default function LandingHero({ onSearchProperty, onSelectProperty, properties, onTabChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    const found = properties.find(p => 
      p.propertyIdStr.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      p.physicalSurveyNumber.toString().includes(searchQuery.trim()) ||
      p.village.toLowerCase().includes(searchQuery.toLowerCase().trim())
    );

    if (found) {
      onSelectProperty(found);
      onTabChange('passport');
      setSearchError('');
    } else {
      setSearchError(`No verified record found matching "${searchQuery}". Try "BH-IND-MH-00001284" or "142/3".`);
    }
  };

  return (
    <div className="relative overflow-hidden py-12 lg:py-20">
      
      {/* Background Decorative Glow Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-amber-500/10 via-emerald-500/10 to-teal-500/0 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Research & Prototype Disclaimer Notice */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 text-amber-400 text-xs font-semibold shadow-lg shadow-amber-500/5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Research & Prototype — Not an Official Government Service</span>
          </div>
        </div>

        {/* Hero Title & Subheading */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
            India's Land Records, <br />
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 bg-clip-text text-transparent">
              Reimagined.
            </span>
          </h1>
          <p className="text-lg sm:text-2xl font-medium text-slate-300 max-w-2xl mx-auto">
            Secure ownership. Transparent transactions. Verifiable records.
          </p>
          <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            Eliminating land fraud across India with cryptographic proof anchoring, AI document verification, interactive GIS cadastral boundaries, and multi-role institutional workflow.
          </p>
        </div>

        {/* Quick Public Verification Search Bar */}
        <div className="mt-10 max-w-2xl mx-auto">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Property ID (e.g. BH-IND-MH-00001284) or Survey # (142/3)..."
                className="w-full px-5 py-4 pl-12 pr-36 rounded-2xl bg-slate-900/90 border-2 border-slate-700/80 focus:border-amber-500 text-white placeholder-slate-500 text-sm focus:outline-none shadow-2xl transition-all"
              />
              <Search className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
            </div>
            <button
              type="submit"
              className="absolute right-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-1.5"
            >
              <span>Verify Property</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Demo Pre-fill Pills */}
          <div className="flex items-center justify-center space-x-2 mt-3 text-xs text-slate-400">
            <span>Try sample search:</span>
            <button
              type="button"
              onClick={() => { setSearchQuery('BH-IND-MH-00001284'); }}
              className="px-2.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono text-[11px]"
            >
              BH-IND-MH-00001284
            </button>
            <button
              type="button"
              onClick={() => { setSearchQuery('89/1-B'); }}
              className="px-2.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono text-[11px]"
            >
              89/1-B (Disputed)
            </button>
          </div>

          {searchError && (
            <div className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{searchError}</span>
            </div>
          )}
        </div>

        {/* Visual Workflow Stepper Section */}
        <div className="mt-20">
          <div className="text-center mb-8">
            <h3 className="text-xs uppercase font-extrabold tracking-widest text-amber-400">
              Institutional Digital Workflow
            </h3>
            <p className="text-xl font-bold text-white mt-1">End-to-End Property Mutation & Verification Chain</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
            {[
              { step: '1', title: 'Citizen', desc: 'Property Request', icon: 'User' },
              { step: '2', title: 'Property Check', desc: 'GIS & Boundaries', icon: 'MapPin' },
              { step: '3', title: 'Document OCR', desc: 'AI Extraction', icon: 'FileText' },
              { step: '4', title: 'Gov Approval', desc: 'Registrar Review', icon: 'ShieldCheck' },
              { step: '5', title: 'Smart Contract', desc: 'EVM Execution', icon: 'Cpu' },
              { step: '6', title: 'Escrow State', desc: 'Secure Transfer', icon: 'Lock' },
              { step: '7', title: 'Land Passport', desc: 'Immutable Record', icon: 'CheckCircle2' }
            ].map((item, idx) => (
              <div key={idx} className="glass-card p-4 rounded-xl text-center flex flex-col items-center justify-between relative group">
                <div className="w-8 h-8 rounded-full bg-slate-800 text-amber-400 font-bold text-xs flex items-center justify-center border border-slate-700 mb-2 group-hover:border-amber-500 group-hover:bg-amber-500/10">
                  {item.step}
                </div>
                <div className="font-bold text-slate-200 text-xs">{item.title}</div>
                <div className="text-[10px] text-slate-400 mt-1">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Core Pillars Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-card p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Database className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-sm">Immutable Blockchain Ledger</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every property transaction, title mutation, and document hash is anchored on an EVM smart contract for tamper-evident auditability.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <Cpu className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-sm">AI Fraud Risk Engine</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Multi-factor risk scoring assesses document mismatches, frequent transfers, and boundary discrepancies as a decision support layer.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20">
              <MapPin className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-sm">Interactive GIS Cadastral Map</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Leaflet GeoJSON cadastral plot boundary map enables instant spatial lookup by survey plot number, village, and district.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-sm">Digital Land Passport</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Unified digital property identity (`BH-IND-MH-00001284`) combining title history, encumbrances, QR verification, and PDF certificates.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
