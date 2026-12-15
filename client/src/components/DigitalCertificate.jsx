import React from 'react';
import { Award, ShieldCheck, Download, Printer, QrCode, CheckCircle2, Lock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function DigitalCertificate({ property, onClose }) {
  if (!property) return null;

  const handlePrint = () => {
    window.print();
  };

  const verifyUrl = `http://localhost:5173/?verify=${property.propertyIdStr}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      
      <div className="w-full max-w-3xl glass-panel p-8 rounded-3xl border-2 border-amber-500/40 relative shadow-2xl bg-slate-950 text-slate-100" id="certificate-print-zone">
        
        {/* Certificate Watermark Background */}
        <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
          <Award className="w-96 h-96 text-amber-400" />
        </div>

        {/* Certificate Outer Border Styling */}
        <div className="border-4 border-double border-amber-500/30 p-6 rounded-2xl relative z-10 space-y-6">
          
          {/* Top Header */}
          <div className="flex items-center justify-between border-b border-amber-500/30 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center">
                <Award className="w-7 h-7 text-amber-400" />
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold text-white tracking-wider uppercase">
                  BHUSetu Digital Property Certificate
                </h1>
                <p className="text-[11px] text-amber-400 font-semibold">
                  Unified Cryptographic Land Record Assertion — Government of Maharashtra Prototype
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono text-xs font-bold text-amber-400">{property.propertyIdStr}</div>
              <div className="text-[10px] text-slate-400">Issued: {property.registrationTimestamp}</div>
            </div>
          </div>

          {/* Certificate Body Paragraph */}
          <div className="text-center py-4 space-y-2">
            <p className="text-xs text-slate-300 font-serif italic">
              This is to officially certify that the property detailed below has been cryptographically anchored on the immutable EVM blockchain ledger with verified title mutation rights.
            </p>
          </div>

          {/* Property Attributes Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-900/90 p-4 rounded-xl border border-slate-800">
            <div>
              <span className="text-slate-400 text-[11px]">Certified Owner:</span>
              <div className="font-bold text-white text-sm">{property.currentOwnerName}</div>
            </div>
            <div>
              <span className="text-slate-400 text-[11px]">Survey Plot #:</span>
              <div className="font-bold text-amber-400 text-sm">{property.physicalSurveyNumber}</div>
            </div>
            <div>
              <span className="text-slate-400 text-[11px]">Land Area:</span>
              <div className="font-semibold text-slate-200">{property.areaSqFt} sq.ft ({property.areaAcres} Acres)</div>
            </div>
            <div>
              <span className="text-slate-400 text-[11px]">Location:</span>
              <div className="font-semibold text-slate-200">{property.village}, {property.district}, {property.state}</div>
            </div>
            <div className="col-span-2">
              <span className="text-slate-400 text-[11px]">IPFS Document Hash:</span>
              <div className="font-mono text-amber-300 text-[11px] truncate">{property.ipfsHash}</div>
            </div>
          </div>

          {/* Verification Stamps & QR Code */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            
            <div className="flex items-center space-x-4">
              <div className="p-2 rounded-xl bg-white shadow-lg">
                <QRCodeSVG value={verifyUrl} size={84} />
              </div>
              <div className="text-left text-[10px] text-slate-400 space-y-0.5">
                <div className="font-bold text-slate-200">Instant QR Verification</div>
                <div>Scan code to inspect proof</div>
                <div className="text-emerald-400 font-bold flex items-center space-x-1 mt-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>On-Chain Verified</span>
                </div>
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="w-24 border-b border-slate-600 ml-auto"></div>
              <div className="text-xs font-bold text-white">Authorized Sub-Registrar</div>
              <div className="text-[10px] text-slate-400">Haveli Tehsil Revenue Authority</div>
            </div>

          </div>

          {/* Certificate Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800/80 no-print">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Print Certificate</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all"
            >
              Close
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
