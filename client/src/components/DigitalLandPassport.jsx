import React from 'react';
import { 
  Building, ShieldCheck, MapPin, Award, CheckCircle2, AlertTriangle, 
  ExternalLink, Copy, Calendar, User, FileText, Download, QrCode, Lock
} from 'lucide-react';
import OwnershipTimeline from './OwnershipTimeline';
import FraudRiskPanel from './FraudRiskPanel';

export default function DigitalLandPassport({ 
  property, 
  onVerifyOnBlockchain, 
  onGenerateCertificate, 
  onInitiatePurchase,
  userRole,
  disputes = [],
  documents = []
}) {
  if (!property) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center text-slate-400">
        Select a property from search or GIS map to view its Digital Land Passport.
      </div>
    );
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert(`Copied to clipboard: ${text}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-6">
      
      {/* Passport Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden border border-amber-500/30">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-amber-500/10 to-emerald-500/0 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold">
                PROPERTY PASSPORT
              </span>
              <span className="text-xs text-slate-400 font-mono">
                ID: {property.propertyIdStr}
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-2">
              {property.title}
            </h2>
            <p className="text-xs text-slate-400 mt-1 flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Survey #{property.physicalSurveyNumber}, Village {property.village}, {property.district}, {property.state} - {property.pincode}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onGenerateCertificate(property)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center space-x-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Digital Certificate</span>
            </button>
            <button
              onClick={() => onInitiatePurchase(property)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-1.5"
            >
              <Building className="w-3.5 h-3.5 text-slate-950" />
              <span>Initiate Purchase Request</span>
            </button>
          </div>
        </div>

        {/* Quick Attribute Badges Bar */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-slate-400 text-[11px]">Land Area</div>
            <div className="font-bold text-white text-sm mt-0.5">{property.areaSqFt} sq.ft ({property.areaAcres} Acres)</div>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-slate-400 text-[11px]">Land Classification</div>
            <div className="font-bold text-emerald-400 text-sm mt-0.5">{property.landClassification}</div>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-slate-400 text-[11px]">Estimated Valuation</div>
            <div className="font-bold text-amber-400 text-sm mt-0.5">₹ {property.landPrice.toLocaleString('en-IN')} ({property.ethPrice} ETH)</div>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-slate-400 text-[11px]">Encumbrance Status</div>
            <div className={`font-bold text-xs mt-0.5 ${property.isDisputed ? 'text-red-400' : 'text-emerald-400'}`}>
              {property.encumbranceStatus}
            </div>
          </div>
        </div>
      </div>

      {/* Main Passport Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Passport Details & Verified Records */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Current Ownership & Legal Title */}
          <div className="glass-card p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
              <User className="w-4 h-4 text-amber-400" />
              <span>Current Verified Title Holder</span>
            </h3>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-base font-bold text-white">{property.currentOwnerName}</div>
                <div className="text-xs font-mono text-slate-400 mt-0.5 flex items-center space-x-1">
                  <span>Address: {property.currentOwnerAddress}</span>
                  <button onClick={() => copyToClipboard(property.currentOwnerAddress)}>
                    <Copy className="w-3 h-3 text-slate-400 hover:text-amber-400" />
                  </button>
                </div>
              </div>
              <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Title Confirmed</span>
              </div>
            </div>

            {/* Cryptographic Hashes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-slate-400 text-[11px]">Document IPFS Hash</div>
                <div className="font-mono text-amber-300 truncate mt-1 flex items-center justify-between">
                  <span>{property.ipfsHash}</span>
                  <button onClick={() => copyToClipboard(property.ipfsHash)}>
                    <Copy className="w-3.5 h-3.5 text-slate-400 hover:text-amber-400" />
                  </button>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-slate-400 text-[11px]">GIS Cadastral Hash</div>
                <div className="font-mono text-amber-300 truncate mt-1 flex items-center justify-between">
                  <span>{property.geoJsonHash}</span>
                  <button onClick={() => copyToClipboard(property.geoJsonHash)}>
                    <Copy className="w-3.5 h-3.5 text-slate-400 hover:text-amber-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Institutional Verification Signatures */}
          <div className="glass-card p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Government Verification Officers</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">District Survey Officer</span>
                  {property.isVerifiedBySurveyor ? (
                    <span className="text-emerald-400 font-bold flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  ) : (
                    <span className="text-amber-400 font-bold">Pending</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  Spatial plot boundary verified using satellite DGPS survey coordinates against cadastral village maps.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">Government Sub-Registrar</span>
                  {property.isVerifiedByRegistrar ? (
                    <span className="text-emerald-400 font-bold flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  ) : (
                    <span className="text-amber-400 font-bold">Pending</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  Legal title deed, encumbrance registry clearance, and stamp duty payments verified.
                </p>
              </div>
            </div>
          </div>

          {/* Historical Ownership Transfer Timeline */}
          <OwnershipTimeline 
            history={property.history} 
            onVerifyOnBlockchain={onVerifyOnBlockchain} 
          />

        </div>

        {/* Right Column: AI Fraud Risk Panel & QR Verifier */}
        <div className="space-y-8">
          
          {/* AI Property Fraud Risk Engine Panel */}
          <FraudRiskPanel 
            property={property} 
            disputes={disputes} 
            documents={documents} 
          />

          {/* QR Instant Verification Box */}
          <div className="glass-card p-6 rounded-2xl text-center space-y-4">
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-300 flex items-center justify-center space-x-1.5">
              <QrCode className="w-4 h-4 text-amber-400" />
              <span>Public QR Verification</span>
            </h4>
            
            <div className="w-32 h-32 mx-auto p-2 rounded-xl bg-white flex items-center justify-center shadow-lg">
              <div className="w-full h-full bg-slate-900 rounded-lg flex flex-col items-center justify-center text-white text-[10px] font-mono p-1">
                <QrCode className="w-16 h-16 text-amber-400" />
                <span className="mt-1 text-[8px] text-slate-400">{property.propertyIdStr}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Scan this QR code with any mobile camera to independently verify ownership proofs on the public audit ledger.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
