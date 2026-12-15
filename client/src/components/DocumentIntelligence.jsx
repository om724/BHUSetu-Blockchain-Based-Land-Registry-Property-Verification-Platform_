import React, { useState } from 'react';
import { 
  FileSearch, UploadCloud, CheckCircle2, AlertTriangle, FileText, 
  ArrowRight, ShieldCheck, Hash, Cpu, Sparkles 
} from 'lucide-react';
import { analyzeLandDocument } from '../services/ocrEngine';

export default function DocumentIntelligence({ property, onAnchorDocument }) {
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setAnalyzing(true);

    // Call actual async OCR processing
    analyzeLandDocument(uploadedFile, property).then(res => {
      setResult(res);
      setAnalyzing(false);
    }).catch(err => {
      console.error(err);
      setAnalyzing(false);
    });
  };

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-8">
      
      {/* Module Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white flex items-center space-x-2">
            <FileSearch className="w-5 h-5 text-amber-400" />
            <span>Document Intelligence & OCR Verification Engine</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Automated field extraction, side-by-side mismatch detector, and cryptographic hash anchoring
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>OCR Parser Active</span>
          </span>
        </div>
      </div>

      {/* Upload Zone & Workflow Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* File Drag-and-Drop Area */}
        <div className="lg:col-span-1 glass-card p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Upload Property Document</h3>
          
          <label className="border-2 border-dashed border-slate-700 hover:border-amber-500/50 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-900/50 hover:bg-slate-900/80">
            <UploadCloud className="w-10 h-10 text-amber-400 mb-2 animate-bounce" />
            <span className="text-xs font-bold text-white">Click or Drag Document File</span>
            <span className="text-[10px] text-slate-400 mt-1">7/12 Extract, Sale Deed, Property Card (PDF/JPG)</span>
            <input type="file" onChange={handleFileUpload} className="hidden" accept=".pdf,.png,.jpg,.jpeg" />
          </label>

          {/* Quick Anomaly Test Buttons */}
          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Run Sample Test Upload:</div>
            <button
              onClick={() => handleFileUpload({ target: { files: [{ name: 'Maharashtra_712_Extract_Clean.pdf' }] } })}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs text-left font-medium flex items-center justify-between"
            >
              <span>📄 Clean 7/12 Extract Sample</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </button>
            <button
              onClick={() => handleFileUpload({ target: { files: [{ name: 'Deed_Anomaly_Mismatch_Test.pdf' }] } })}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs text-left font-medium flex items-center justify-between"
            >
              <span>⚠️ Deed Mismatch Anomaly Sample</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>
        </div>

        {/* OCR Result & Field Comparison View */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl space-y-6">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
            <span>OCR Field Extraction & Registry Cross-Check</span>
            {analyzing && <span className="text-amber-400 animate-pulse text-xs font-normal">Analyzing Document OCR...</span>}
          </h3>

          {result ? (
            <div className="space-y-6">
              
              {/* Document Overview */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white text-sm">{result.documentType}</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">Raw Text Extracted via LayoutLM OCR Model</div>
                </div>
                <div className="font-mono text-amber-400 text-xs bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/30">
                  Hash: {result.fields.documentHash.substring(0, 16)}...
                </div>
              </div>

              {/* Side-by-Side Field Comparison Table */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-300">Side-by-Side Field Matcher</div>
                
                <div className="rounded-xl border border-slate-800 overflow-hidden text-xs">
                  <div className="grid grid-cols-3 bg-slate-900 p-2.5 font-bold text-slate-400 text-[11px] border-b border-slate-800">
                    <div>Field Attribute</div>
                    <div>Extracted from Document</div>
                    <div>Official Registry Record</div>
                  </div>

                  {[
                    { field: 'Owner Name', docVal: result.fields.ownerName, regVal: property ? property.currentOwnerName : 'Rahul K. Sharma' },
                    { field: 'Survey Number', docVal: result.fields.surveyNumber, regVal: property ? property.physicalSurveyNumber.toString() : '142/3' },
                    { field: 'Land Area', docVal: `${result.fields.areaSqFt} sq.ft`, regVal: property ? `${property.areaSqFt} sq.ft` : '2400 sq.ft' },
                    { field: 'Village / Tehsil', docVal: result.fields.village, regVal: property ? property.village : 'Baner' },
                    { field: 'District', docVal: result.fields.district, regVal: property ? property.district : 'Pune' }
                  ].map((row, idx) => {
                    const isMismatch = row.docVal !== row.regVal;
                    return (
                      <div key={idx} className={`grid grid-cols-3 p-3 border-b border-slate-800/60 items-center ${isMismatch ? 'bg-red-500/10 text-red-300' : 'bg-slate-950/40 text-slate-200'}`}>
                        <div className="font-bold flex items-center space-x-1.5">
                          {isMismatch ? <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                          <span>{row.field}</span>
                        </div>
                        <div className="font-mono text-slate-300">{row.docVal}</div>
                        <div className="font-mono text-slate-300 flex items-center justify-between">
                          <span>{row.regVal}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isMismatch ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            {isMismatch ? '⚠ Mismatch' : '✓ Match'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Anchor Button */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => onAnchorDocument && onAnchorDocument(result)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2"
                >
                  <Hash className="w-4 h-4 text-slate-950" />
                  <span>Anchor Document Proof on Blockchain</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="py-16 text-center text-slate-500 text-xs">
              Upload a document on the left panel to execute automatic OCR field extraction and mismatch analysis.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
