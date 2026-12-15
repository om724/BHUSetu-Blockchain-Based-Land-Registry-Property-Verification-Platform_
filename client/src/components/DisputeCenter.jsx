import React, { useState } from 'react';
import { 
  Scale, AlertTriangle, CheckCircle2, Clock, FileText, Plus, 
  UserCheck, ChevronRight, ShieldAlert 
} from 'lucide-react';

export default function DisputeCenter({ disputes = [], onFileDispute }) {
  const [selectedDispute, setSelectedDispute] = useState(disputes[0] || null);
  const [showFileModal, setShowFileModal] = useState(false);
  const [newDispute, setNewDispute] = useState({
    propertyIdStr: 'BH-IND-MH-00001284',
    disputeType: 'Boundary Overlap Claim',
    description: ''
  });

  const handleSubmitDispute = (e) => {
    e.preventDefault();
    if (!newDispute.description.trim()) return;

    const created = {
      disputeId: `DISP-2026-000${Math.floor(100 + Math.random() * 900)}`,
      propertyIdStr: newDispute.propertyIdStr,
      propertyId: 1,
      petitionerName: 'Current Active User',
      petitionerAddress: '0x83F85AffbA1016D49AAda951870CFe88bd134175',
      disputeType: newDispute.disputeType,
      description: newDispute.description,
      status: 'Filed',
      statusStep: 1,
      filedDate: new Date().toISOString().split('T')[0],
      assignedOfficer: 'District Survey Officer',
      documentsSubmitted: ['Claimant Affidavit', 'Survey Plot Excerpt'],
      timeline: [
        { step: 'Dispute Filed', date: 'Today', actor: 'Petitioner', note: 'Formal boundary claim registered' }
      ]
    };

    if (onFileDispute) onFileDispute(created);
    setSelectedDispute(created);
    setShowFileModal(false);
    alert(`Dispute ${created.disputeId} submitted successfully!`);
  };

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white flex items-center space-x-2">
            <Scale className="w-5 h-5 text-amber-400" />
            <span>Land Dispute Resolution Center</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Transparent case timeline tracking and on-chain dispute audit logs
          </p>
        </div>

        <button
          onClick={() => setShowFileModal(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4 text-slate-950" />
          <span>File New Dispute Case</span>
        </button>
      </div>

      {/* Disputes Master-Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left List of Dispute Cases */}
        <div className="glass-card p-4 rounded-2xl space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2">Active Dispute Cases</div>
          
          {disputes.map((d) => (
            <div
              key={d.disputeId}
              onClick={() => setSelectedDispute(d)}
              className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2 ${
                selectedDispute?.disputeId === d.disputeId 
                  ? 'bg-amber-500/10 border-amber-500/50 text-white' 
                  : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-amber-400">{d.disputeId}</span>
                <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/30 text-[10px] font-bold">
                  {d.status}
                </span>
              </div>
              <div className="font-semibold text-xs text-white truncate">{d.disputeType}</div>
              <div className="text-[11px] text-slate-400 truncate">Prop: {d.propertyIdStr}</div>
            </div>
          ))}
        </div>

        {/* Right Detail Case Inspector */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-6">
          {selectedDispute ? (
            <div className="space-y-6 text-xs">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <div className="font-mono text-amber-400 text-xs font-bold">{selectedDispute.disputeId}</div>
                  <h3 className="font-bold text-white text-base mt-0.5">{selectedDispute.disputeType}</h3>
                  <div className="text-slate-400 text-[11px] mt-0.5">Property ID: {selectedDispute.propertyIdStr} — Filed {selectedDispute.filedDate}</div>
                </div>

                <div className="text-right">
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 font-bold">
                    {selectedDispute.status}
                  </span>
                </div>
              </div>

              {/* Case Summary & Description */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="font-bold text-slate-300">Case Description:</div>
                <p className="text-slate-400 leading-relaxed">{selectedDispute.description}</p>
              </div>

              {/* Status Timeline Stepper */}
              <div className="space-y-3">
                <div className="font-bold text-slate-300">Transparent Dispute Progress Timeline</div>
                
                <div className="grid grid-cols-5 gap-2 text-center text-[11px]">
                  {['Filed', 'Documents', 'Review', 'Hearing', 'Decision'].map((st, i) => (
                    <div key={i} className={`p-2 rounded-xl border ${
                      i < selectedDispute.statusStep 
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 font-bold' 
                        : 'bg-slate-900 border-slate-800 text-slate-500'
                    }`}>
                      {st}
                    </div>
                  ))}
                </div>
              </div>

              {/* Officer Timeline Event Log */}
              <div className="space-y-3 pt-2">
                <div className="font-bold text-slate-300">Officer Audit Notes</div>
                <div className="space-y-2">
                  {selectedDispute.timeline.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-start justify-between">
                      <div>
                        <div className="font-bold text-white">{item.step}</div>
                        <div className="text-slate-400 text-[11px] mt-0.5">{item.note}</div>
                      </div>
                      <div className="text-right text-[10px] text-slate-500 font-mono">
                        <div>{item.date}</div>
                        <div>{item.actor}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="py-20 text-center text-slate-500 text-xs">
              Select a dispute case from the list on the left to inspect its case timeline.
            </div>
          )}
        </div>

      </div>

      {/* File Dispute Modal */}
      {showFileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg glass-panel p-6 rounded-2xl space-y-4 border border-amber-500/30">
            <h3 className="font-bold text-white text-base">File New Property Dispute Case</h3>
            
            <form onSubmit={handleSubmitDispute} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-medium">Target Property ID</label>
                <input
                  type="text"
                  value={newDispute.propertyIdStr}
                  onChange={(e) => setNewDispute({ ...newDispute, propertyIdStr: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 font-medium">Dispute Category</label>
                <select
                  value={newDispute.disputeType}
                  onChange={(e) => setNewDispute({ ...newDispute, disputeType: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                >
                  <option value="Boundary Overlap Claim">Boundary Overlap & Encroachment Claim</option>
                  <option value="Ownership Title Dispute">Ownership Title Dispute</option>
                  <option value="Document Hash Mismatch">Document Hash Mismatch</option>
                  <option value="Inheritance Multi-Heir Claim">Inheritance Multi-Heir Claim</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 font-medium">Detailed Case Explanation</label>
                <textarea
                  rows={4}
                  value={newDispute.description}
                  onChange={(e) => setNewDispute({ ...newDispute, description: e.target.value })}
                  placeholder="Describe the claim boundaries, survey plot details, or legal grounds..."
                  className="w-full mt-1 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFileModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold"
                >
                  Submit Dispute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
