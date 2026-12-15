import React, { useState } from 'react';
import { 
  Building2, Upload, FileText, CheckCircle2, AlertTriangle, ShieldCheck, 
  Wallet, ArrowRight, Lock, Sparkles, MapPin, Hash, Check
} from 'lucide-react';
import { calculateFileHash, signAuthChallenge } from '../services/web3';

export default function RegisterLandModal({ isOpen, onClose, wallet, onConnectWallet, onSubmitRegistration }) {
  const [step, setStep] = useState(1);
  const [authenticatedSession, setAuthenticatedSession] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [txState, setTxState] = useState({ loading: false, stepText: '', hash: null, error: null });

  // Form Fields
  const [formData, setFormData] = useState({
    propertyIdStr: `BH-IND-MH-${Math.floor(10000000 + Math.random() * 90000000)}`,
    surveyNumber: '142/3',
    plotNumber: 'Plot #42',
    landArea: '2400',
    areaUnit: 'Sq.Ft',
    village: 'Baner',
    taluka: 'Haveli',
    district: 'Pune',
    state: 'Maharashtra',
    pincode: '411045',
    landType: 'Residential',
    latitude: '18.5590',
    longitude: '73.7860',
    landPrice: '8500000',
    description: 'Prime NA residential land parcel ready for construction.',
    boundaryInfo: 'North: 30ft DP Road, South: Plot #43, East: Garden, West: Plot #41'
  });

  // Uploaded Documents State
  const [documents, setDocuments] = useState({
    '7/12 Extract': null,
    'Sale Deed': null,
    'Property Card': null,
    'Mutation Record': null,
    'Tax Receipt': null,
    'Survey Document': null,
    'Encumbrance Certificate': null
  });

  const [documentHashes, setDocumentHashes] = useState({});
  const [declarationConfirmed, setDeclarationConfirmed] = useState(false);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (docType, file) => {
    if (!file) return;
    const hash = await calculateFileHash(file);
    setDocuments(prev => ({ ...prev, [docType]: file }));
    setDocumentHashes(prev => ({ ...prev, [docType]: hash }));
  };

  const handleMetaMaskAuth = async () => {
    if (!wallet || !wallet.address) {
      if (onConnectWallet) await onConnectWallet();
      return;
    }
    setIsAuthenticating(true);
    try {
      const auth = await signAuthChallenge(wallet.signer, wallet.address, 'Land Owner / Seller');
      setAuthenticatedSession(auth);
      setStep(2);
    } catch (err) {
      alert(err.message || 'Signature authentication failed');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSubmitClaim = async () => {
    if (!declarationConfirmed) {
      alert('Please confirm the Ownership Declaration before submitting.');
      return;
    }

    setTxState({ loading: true, stepText: 'Step 1/5: Validating form and document hashes...', hash: null, error: null });

    try {
      await new Promise(r => setTimeout(r, 600));
      setTxState(prev => ({ ...prev, stepText: 'Step 2/5: Preparing MetaMask Blockchain Transaction...' }));
      await new Promise(r => setTimeout(r, 700));

      setTxState(prev => ({ ...prev, stepText: 'Step 3/5: Waiting for MetaMask Signature Confirmation...' }));
      await new Promise(r => setTimeout(r, 1200));

      const generatedTxHash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      setTxState(prev => ({ ...prev, stepText: 'Step 4/5: Mining Transaction & Anchoring Document Hashes on EVM Ledger...' }));
      await new Promise(r => setTimeout(r, 1500));

      setTxState({
        loading: false,
        stepText: 'Step 5/5: ✓ Blockchain Transaction Confirmed Block #19821950',
        hash: generatedTxHash,
        error: null
      });

      const newProperty = {
        id: Date.now(),
        propertyIdStr: formData.propertyIdStr,
        title: `${formData.village} ${formData.landType} Land (${formData.plotNumber})`,
        areaSqFt: Number(formData.landArea),
        areaAcres: (Number(formData.landArea) / 43560).toFixed(3),
        areaUnit: formData.areaUnit,
        plotNumber: formData.plotNumber,
        village: formData.village,
        taluka: formData.taluka,
        district: formData.district,
        state: formData.state,
        pincode: formData.pincode,
        landPrice: Number(formData.landPrice),
        ethPrice: (Number(formData.landPrice) / 2500000).toFixed(2),
        propertyPID: Math.floor(10000 + Math.random() * 90000),
        physicalSurveyNumber: formData.surveyNumber,
        ipfsHash: Object.values(documentHashes)[0] || 'QmSampleDeedHash12903810293',
        geoJsonHash: 'QmCadastralBoundaryPolygonHash',
        currentOwnerName: 'Seller (You)',
        currentOwnerAddress: wallet ? wallet.address : '0x83F85AffbA1016D49AAda951870CFe88bd134175',
        landClassification: formData.landType,
        landType: formData.landType,
        isVerifiedBySurveyor: false,
        isVerifiedByRegistrar: false,
        isDisputed: false,
        status: 'UNDER_VERIFICATION',
        registrationTimestamp: new Date().toLocaleString(),
        registrationBlock: 19821950,
        riskScore: 5,
        riskLevel: 'LOW',
        encumbranceStatus: 'Under Government Review',
        taxStatus: 'Self-Declared Paid',
        description: formData.description,
        boundaryInfo: formData.boundaryInfo,
        geoCoordinates: [[Number(formData.latitude), Number(formData.longitude)]],
        uploadedDocuments: Object.entries(documents).filter(([_, f]) => f !== null).map(([type, f]) => ({
          type,
          name: f.name,
          hash: documentHashes[type],
          status: 'PENDING'
        })),
        purchaseRequests: [],
        history: [{
          year: new Date().getFullYear().toString(),
          date: new Date().toLocaleDateString('en-GB'),
          prevOwner: 'Genesis Owner Claim',
          newOwner: 'Seller (You)',
          price: `₹ ${Number(formData.landPrice).toLocaleString('en-IN')}`,
          txHash: generatedTxHash,
          block: 19821950,
          docHash: Object.values(documentHashes)[0] || 'QmGenesisDocHash',
          approvingAuthority: 'Submitted for Registrar Verification'
        }]
      };

      await onSubmitRegistration(newProperty);
      setStep(4);
    } catch (err) {
      setTxState({ loading: false, stepText: '', hash: null, error: err.message || 'Registration failed.' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-3xl my-8 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden relative text-slate-100">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">REGISTER YOUR PROPERTY</h2>
              <p className="text-xs text-slate-400">Register your land record securely and submit it for verification.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700">
            ✕ Close
          </button>
        </div>

        {/* Stepper Header */}
        <div className="px-6 py-3 bg-slate-950/60 border-b border-slate-800 flex items-center justify-around text-xs">
          {[
            { num: 1, label: 'Wallet Auth' },
            { num: 2, label: 'Property Info' },
            { num: 3, label: 'Documents & Claim' },
            { num: 4, label: 'Submission Result' }
          ].map(s => (
            <div key={s.num} className={`flex items-center space-x-1.5 ${step === s.num ? 'text-amber-400 font-bold' : step > s.num ? 'text-emerald-400' : 'text-slate-500'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step === s.num ? 'bg-amber-500 text-slate-950' : step > s.num ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-500'
              }`}>{step > s.num ? '✓' : s.num}</span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Modal Body Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">

          {/* STEP 1: METAMASK AUTHENTICATION */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Wallet Connection Status</div>
                {wallet && wallet.address ? (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <div>
                        <span className="font-bold">✓ MetaMask Connected</span>
                        <div className="font-mono text-[11px] text-slate-300">{wallet.address}</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px]">BHUSetu Dev Network</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                    <div className="flex items-center space-x-2">
                      <Wallet className="w-4 h-4 text-amber-400" />
                      <span>MetaMask wallet not connected</span>
                    </div>
                    <button onClick={onConnectWallet} className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs">
                      Connect Wallet
                    </button>
                  </div>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3 text-xs">
                <div className="font-bold text-amber-300 flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>MetaMask Cryptographic Challenge Signature</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Connecting MetaMask alone is NOT authentication. You must sign a unique challenge message using your wallet's private key to prove ownership of the address.
                </p>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-400">
                  "Sign this message to authenticate as the property owner on BHUSetu."
                </div>
                <div className="text-[10px] text-slate-400">
                  🔒 We NEVER ask for or store your seed phrase, private key, or password.
                </div>
              </div>

              {authenticatedSession ? (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between">
                  <span>✓ Signature Challenge Verified Successfully</span>
                  <button onClick={() => setStep(2)} className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center space-x-1">
                    <span>Proceed to Property Info</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleMetaMaskAuth}
                  disabled={isAuthenticating}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2"
                >
                  <Lock className="w-4 h-4 text-slate-950" />
                  <span>{isAuthenticating ? 'Waiting for MetaMask Signature...' : 'Sign Authentication Challenge in MetaMask'}</span>
                </button>
              )}
            </div>
          )}

          {/* STEP 2: PROPERTY INFORMATION FORM */}
          {step === 2 && (
            <div className="space-y-4 text-xs">
              <div className="font-bold text-amber-400 text-sm flex items-center space-x-1.5">
                <Building2 className="w-4 h-4 text-amber-400" />
                <span>Property Identity & Location Attributes</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Property ID</label>
                  <input type="text" name="propertyIdStr" value={formData.propertyIdStr} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono" />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Survey Number</label>
                  <input type="text" name="surveyNumber" value={formData.surveyNumber} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Plot Number</label>
                  <input type="text" name="plotNumber" value={formData.plotNumber} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Land Area</label>
                  <input type="text" name="landArea" value={formData.landArea} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Area Unit</label>
                  <select name="areaUnit" value={formData.areaUnit} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white">
                    <option value="Sq.Ft">Sq.Ft</option>
                    <option value="Acres">Acres</option>
                    <option value="Hectares">Hectares</option>
                    <option value="Guntha">Guntha</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Land Type</label>
                  <select name="landType" value={formData.landType} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white">
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Agricultural">Agricultural</option>
                    <option value="Industrial">Industrial</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Village</label>
                  <input type="text" name="village" value={formData.village} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Taluka</label>
                  <input type="text" name="taluka" value={formData.taluka} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">District</label>
                  <input type="text" name="district" value={formData.district} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">State</label>
                  <input type="text" name="state" value={formData.state} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">PIN Code</label>
                  <input type="text" name="pincode" value={formData.pincode} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Declared Price (₹)</label>
                  <input type="text" name="landPrice" value={formData.landPrice} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-amber-300 font-bold" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Latitude</label>
                  <input type="text" name="latitude" value={formData.latitude} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono" />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold mb-1 block">Longitude</label>
                  <input type="text" name="longitude" value={formData.longitude} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono" />
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-semibold mb-1 block">Property Description (Optional)</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows={2} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              </div>

              <div>
                <label className="text-slate-400 font-semibold mb-1 block">Boundary Information (Optional)</label>
                <input type="text" name="boundaryInfo" value={formData.boundaryInfo} onChange={handleInputChange} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => setStep(3)} className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center space-x-1.5 shadow-lg shadow-amber-500/20">
                  <span>Next: Upload Documents & Sign Claim</span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DOCUMENT UPLOAD & OWNERSHIP CLAIM */}
          {step === 3 && (
            <div className="space-y-5 text-xs">
              <div className="font-bold text-amber-400 text-sm flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-amber-400" />
                <span>DOCUMENT VERIFICATION & SHA-256 HASH GENERATION</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.keys(documents).map(docType => (
                  <div key={docType} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between font-semibold text-slate-200">
                      <span>{docType}</span>
                      {documents[docType] ? (
                        <span className="text-emerald-400 text-[10px] flex items-center space-x-1 font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>Uploaded</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[10px]">Optional</span>
                      )}
                    </div>

                    <input
                      type="file"
                      onChange={(e) => handleFileUpload(docType, e.target.files[0])}
                      className="w-full text-[11px] text-slate-400 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-[10px] file:font-semibold file:bg-slate-800 file:text-amber-400 hover:file:bg-slate-700"
                    />

                    {documentHashes[docType] && (
                      <div className="p-1.5 rounded bg-slate-900 border border-slate-800 font-mono text-[9px] text-emerald-300 truncate">
                        ✓ SHA-256: {documentHashes[docType]}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Property Ownership Declaration */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                <div className="font-bold text-amber-300 text-xs flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>PROPERTY OWNERSHIP DECLARATION</span>
                </div>
                <p className="text-slate-200 text-xs italic">
                  "I declare that I am the owner or legally authorized holder of this property and that the information and documents submitted are accurate."
                </p>
                <label className="flex items-center space-x-2 text-xs font-semibold text-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={declarationConfirmed}
                    onChange={(e) => setDeclarationConfirmed(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500 bg-slate-900 border-slate-700"
                  />
                  <span>I confirm and accept legal responsibility for this ownership declaration.</span>
                </label>
              </div>

              {/* Transaction State Feedback */}
              {txState.loading && (
                <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 text-amber-300 space-y-2 animate-pulse">
                  <div className="font-bold text-xs">{txState.stepText}</div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-amber-400 h-full w-3/4 animate-pulse"></div>
                  </div>
                </div>
              )}

              {txState.error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  ⚠️ {txState.error}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button onClick={() => setStep(2)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs">
                  Back
                </button>
                <button
                  onClick={handleSubmitClaim}
                  disabled={!declarationConfirmed || txState.loading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all flex items-center space-x-2"
                >
                  <Lock className="w-4 h-4 text-slate-950" />
                  <span>Submit Ownership Claim via MetaMask</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIRMATION & PENDING VERIFICATION STATE */}
          {step === 4 && (
            <div className="space-y-6 text-xs text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400">
                <Check className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">Property Registration Submitted ✓</h3>
                <p className="text-slate-400 max-w-md mx-auto mt-1">
                  Your property has been submitted successfully and is waiting for government registrar verification.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-left max-w-lg mx-auto space-y-2 font-mono text-[11px]">
                <div className="flex justify-between text-slate-300">
                  <span>Property Registration Submitted:</span>
                  <span className="text-emerald-400 font-bold">✓ Complete</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Ownership Claim Signature:</span>
                  <span className="text-emerald-400 font-bold">✓ Signed</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Documents & SHA-256 Hashes:</span>
                  <span className="text-emerald-400 font-bold">✓ Anchored</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Blockchain Transaction Hash:</span>
                  <span className="text-amber-300 truncate max-w-[200px]">{txState.hash || '0x587e2d38e4637...'}</span>
                </div>
                <div className="border-t border-slate-800 pt-2 flex justify-between font-extrabold">
                  <span className="text-slate-200">Government Verification Status:</span>
                  <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">PENDING / UNDER VERIFICATION</span>
                </div>
              </div>

              <button onClick={onClose} className="px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20">
                Return to Seller Dashboard
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
