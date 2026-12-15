import React, { useState } from 'react';
import { Users, FileText, CheckCircle2, ShieldCheck, Plus, AlertCircle, ArrowRight } from 'lucide-react';

export default function SuccessionWorkflow({ properties = [], onCompleteSuccession }) {
  const [selectedProperty, setSelectedProperty] = useState(properties[0] || null);
  const [heirs, setHeirs] = useState([
    { name: 'Amit R. Sharma (Son)', relation: 'Son', share: 50, aadhar: 'XXXX-XXXX-4412' },
    { name: 'Pooja R. Sharma (Daughter)', relation: 'Daughter', share: 50, aadhar: 'XXXX-XXXX-8819' }
  ]);
  const [submitted, setSubmitted] = useState(false);

  const handleAddHeir = () => {
    setHeirs([...heirs, { name: '', relation: 'Legal Heir', share: 0, aadhar: '' }]);
  };

  const handleSubmitSuccession = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-white flex items-center space-x-2">
            <Users className="w-5 h-5 text-amber-400" />
            <span>Land Succession & Inheritance Management</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Multi-heir title mutation workflow governed by Hindu/Special Succession Acts with officer verification
          </p>
        </div>

        <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase">
          SUCCESSION PROTOCOL
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Form: Select Property & Upload Death Cert */}
        <div className="lg:col-span-1 glass-card p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Select Inherited Property</h3>
          
          <select
            value={selectedProperty?.propertyIdStr}
            onChange={(e) => {
              const found = properties.find(p => p.propertyIdStr === e.target.value);
              if (found) setSelectedProperty(found);
            }}
            className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono"
          >
            {properties.map(p => (
              <option key={p.id} value={p.propertyIdStr}>
                {p.propertyIdStr} ({p.currentOwnerName})
              </option>
            ))}
          </select>

          {selectedProperty && (
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1 text-xs">
              <div className="text-slate-400">Deceased Title Holder:</div>
              <div className="font-bold text-white text-sm">{selectedProperty.currentOwnerName}</div>
              <div className="text-[11px] text-amber-400 mt-1">Survey #{selectedProperty.physicalSurveyNumber}, {selectedProperty.village}</div>
            </div>
          )}

          <div className="space-y-2 pt-2 text-xs">
            <label className="text-slate-400 font-medium">Death Certificate / Legal Heir Deed</label>
            <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 text-center text-slate-400">
              <FileText className="w-8 h-8 text-amber-400 mx-auto mb-1" />
              <div className="font-bold text-white text-[11px]">Attach Municipal Death Certificate</div>
              <div className="text-[10px]">PDF format (Digitally Signed)</div>
            </div>
          </div>
        </div>

        {/* Right Form: Multi-Heir Allocation & Timeline */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-6">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
            <span>Verified Legal Heirs Share Allocation</span>
            <button
              onClick={handleAddHeir}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Heir</span>
            </button>
          </h3>

          {!submitted ? (
            <form onSubmit={handleSubmitSuccession} className="space-y-4 text-xs">
              <div className="space-y-3">
                {heirs.map((h, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    <div>
                      <label className="text-[10px] text-slate-400">Heir Full Name</label>
                      <input
                        type="text"
                        value={h.name}
                        onChange={(e) => {
                          const updated = [...heirs];
                          updated[i].name = e.target.value;
                          setHeirs(updated);
                        }}
                        className="w-full mt-0.5 p-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400">Relationship</label>
                      <input
                        type="text"
                        value={h.relation}
                        onChange={(e) => {
                          const updated = [...heirs];
                          updated[i].relation = e.target.value;
                          setHeirs(updated);
                        }}
                        className="w-full mt-0.5 p-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400">Title Share (%)</label>
                      <input
                        type="number"
                        value={h.share}
                        onChange={(e) => {
                          const updated = [...heirs];
                          updated[i].share = parseFloat(e.target.value);
                          setHeirs(updated);
                        }}
                        className="w-full mt-0.5 p-2 rounded-lg bg-slate-950 border border-slate-700 text-amber-400 font-bold"
                        required
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>
                  AI provides family tree mismatch verification. Legal title transfer requires mandatory Tehsildar approval.
                </span>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2"
                >
                  <span>Submit Succession Application</span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </button>
              </div>
            </form>
          ) : (
            <div className="p-6 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
              <div className="font-bold text-white text-base">Succession Application Submitted!</div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Application registered with Revenue Officer Tehsildar Haveli. Public notice period (30 days) initiated.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs"
              >
                File Another Application
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
