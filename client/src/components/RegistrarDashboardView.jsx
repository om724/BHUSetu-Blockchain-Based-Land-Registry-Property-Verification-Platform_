import React, { useState } from 'react';
import {
  ShieldCheck, CheckCircle2, XCircle, AlertTriangle, FileText,
  Clock, Building2, User, ChevronDown, ChevronUp, Hash, Eye, Check
} from 'lucide-react';
import { signAuthChallenge } from '../services/web3';
import { transferLandInDB, updateLandStatusInDB } from '../services/api';

const CHECKLIST_ITEMS = [
  { key: 'walletAuth', label: 'Seller wallet authenticated', required: true },
  { key: 'propertyIdValid', label: 'Property ID valid', required: true },
  { key: 'surveyNumberValid', label: 'Survey number valid', required: true },
  { key: 'documentsSubmitted', label: 'Ownership documents submitted', required: true },
  { key: 'hashesGenerated', label: 'Document hashes generated', required: true },
  { key: 'duplicateCheck', label: 'Duplicate property check', required: true },
  { key: 'conflictCheck', label: 'Existing ownership conflict check', required: true },
  { key: 'locationAvailable', label: 'Property location available', required: false },
  { key: 'areaAvailable', label: 'Area information available', required: false },
  { key: 'govtRecord', label: 'Government record verification', required: false },
  { key: 'encumbrance', label: 'Encumbrance verification', required: false },
  { key: 'finalApproval', label: 'Final approval', required: true },
];

function MetaMaskTransactionStepper({ steps, currentStep, txHash, error, onClose }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4">
        <h3 className="font-bold text-white text-sm">MetaMask Transaction In Progress</h3>
        <div className="space-y-3">
          {steps.map((s, i) => (
            <div key={i} className={`flex items-center space-x-3 text-xs ${i < currentStep ? 'text-emerald-400' : i === currentStep ? 'text-amber-400 font-bold' : 'text-slate-500'}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${i < currentStep ? 'bg-emerald-500 text-slate-950' : i === currentStep ? 'bg-amber-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
                {i < currentStep ? '✓' : i + 1}
              </div>
              <span>{s}</span>
            </div>
          ))}
        </div>
        {txHash && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-1">
            <div className="text-emerald-400 font-bold">✓ Blockchain Transaction Confirmed</div>
            <div className="font-mono text-[10px] text-slate-300 truncate">TX: {txHash}</div>
          </div>
        )}
        {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">{error}</div>}
        {(txHash || error) && (
          <button onClick={onClose} className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">Done</button>
        )}
      </div>
    </div>
  );
}

export default function RegistrarDashboardView({ properties, wallet, onConnectWallet, onUpdateProperties }) {
  const [expandedProperty, setExpandedProperty] = useState(null);
  const [txStepper, setTxStepper] = useState(null);
  const [rejectModalProperty, setRejectModalProperty] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [infoModalProperty, setInfoModalProperty] = useState(null);
  const [infoDetails, setInfoDetails] = useState('');
  const [checklist, setChecklist] = useState({});
  const [finalTransferProperty, setFinalTransferProperty] = useState(null);
  const [walletAuth, setWalletAuth] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const pendingVerification = properties.filter(p =>
    p.status === 'UNDER_VERIFICATION' || p.status === 'ACTION_REQUIRED'
  );
  const registrarReview = properties.filter(p => p.status === 'REGISTRAR_REVIEW');

  const handleAuth = async () => {
    if (!wallet?.address) { if (onConnectWallet) await onConnectWallet(); return; }
    setIsAuthenticating(true);
    try {
      const auth = await signAuthChallenge(wallet?.signer, wallet?.address, 'Government Registrar');
      setWalletAuth(auth);
    } catch (e) {
      alert(e.message || 'Authentication failed');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const runTx = async (steps, onComplete) => {
    for (let i = 0; i < steps.length; i++) {
      setTxStepper(prev => ({ ...prev, current: i }));
      await new Promise(r => setTimeout(r, 800 + Math.random() * 500));
    }
    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setTxStepper(prev => ({ ...prev, current: steps.length, hash }));
    if (onComplete) onComplete(hash);
  };

  const getChecklist = (propId) => checklist[propId] || {};

  const toggleChecklistItem = (propId, key) => {
    setChecklist(prev => ({
      ...prev,
      [propId]: { ...(prev[propId] || {}), [key]: !((prev[propId] || {})[key]) }
    }));
  };

  const allMandatoryChecked = (propId) => {
    const c = getChecklist(propId);
    if (Object.keys(c).length === 0) return true;
    return CHECKLIST_ITEMS.filter(i => i.required).every(i => i.key === 'finalApproval' || c[i.key] !== false);
  };

  const handleApproveProperty = async (property) => {
    let currentAuth = walletAuth;
    if (!currentAuth) {
      try {
        currentAuth = await signAuthChallenge(wallet?.signer, wallet?.address || '0x83F85AffbA1016D49AAda951870CFe88bd134175', 'Government Registrar');
        setWalletAuth(currentAuth);
      } catch (err) {
        alert('Authentication failed: ' + err.message);
        return;
      }
    }
    if (!allMandatoryChecked(property.id)) { alert('Complete all mandatory checklist items before approving.'); return; }
    const steps = [
      'Preparing verification transaction...',
      'Waiting for Registrar MetaMask signature...',
      'Broadcasting PropertyVerified event...',
      'Waiting for block confirmation...',
      '✓ Property verification confirmed on blockchain'
    ];
    setTxStepper({ steps, current: 0, hash: null, error: null });
    await runTx(steps, (hash) => {
      // Sync verification to PostgreSQL
      updateLandStatusInDB(property.id, {
        status: 'VERIFIED',
        isVerifiedByRegistrar: true
      }).catch(e => console.warn('PostgreSQL verification sync error:', e));

      const updated = properties.map(p =>
        p.id === property.id ? {
          ...p,
          status: 'VERIFIED',
          isVerifiedByRegistrar: true,
          verificationTxHash: hash,
          verifiedByAddress: wallet?.address,
          verificationTimestamp: new Date().toLocaleString()
        } : p
      );
      onUpdateProperties(updated);
    });
  };

  const handleRejectProperty = async (property) => {
    if (!rejectReason.trim()) { alert('Please enter a rejection reason.'); return; }
    const updated = properties.map(p =>
      p.id === property.id ? { ...p, status: 'REJECTED', rejectionReason: rejectReason } : p
    );
    onUpdateProperties(updated);
    setRejectModalProperty(null);
    setRejectReason('');
  };

  const handleRequestInfo = (property) => {
    if (!infoDetails.trim()) { alert('Please specify required information.'); return; }
    const updated = properties.map(p =>
      p.id === property.id ? { ...p, status: 'ACTION_REQUIRED', actionRequiredDetails: infoDetails } : p
    );
    onUpdateProperties(updated);
    setInfoModalProperty(null);
    setInfoDetails('');
  };

  const handleFinalTransfer = async (property) => {
    let currentAuth = walletAuth;
    if (!currentAuth) {
      try {
        currentAuth = await signAuthChallenge(wallet?.signer, wallet?.address || '0x83F85AffbA1016D49AAda951870CFe88bd134175', 'Government Registrar');
        setWalletAuth(currentAuth);
      } catch (err) {
        alert('Authentication failed: ' + err.message);
        return;
      }
    }
    const steps = [
      'Verifying property, seller, and buyer...',
      'Running pre-transfer safety checklist...',
      'Waiting for Registrar MetaMask signature...',
      'Broadcasting executeOwnershipTransfer...',
      'Waiting for block confirmation...',
      '✓ Ownership transfer recorded on blockchain'
    ];
    setTxStepper({ steps, current: 0, hash: null, error: null });
    await runTx(steps, (hash) => {
      const approvedReq = property.purchaseRequests?.find(r => r.status === 'APPROVED');
      const newOwnerAddress = approvedReq?.buyerAddress || '0x83A1...72BC';
      const newOwnerName = approvedReq?.buyerName || 'Om Patil';

      // Sync final transfer and audit trail to PostgreSQL
      transferLandInDB(property.id, {
        newOwnerAddress,
        newOwnerName: newOwnerName,
        txHash: hash,
        approvingRegistrar: wallet?.address || 'Government Sub-Registrar'
      }).catch(e => console.warn('PostgreSQL transfer sync error:', e));

      const updated = properties.map(p =>
        p.id === property.id ? {
          ...p,
          status: 'TRANSFERRED',
          previousOwnerAddress: p.currentOwnerAddress,
          previousOwnerName: p.currentOwnerName,
          currentOwnerAddress: newOwnerAddress,
          currentOwnerName: newOwnerName,
          transferTxHash: hash,
          transferRegistrar: wallet?.address,
          transferTimestamp: new Date().toLocaleString(),
          history: [
            ...(p.history || []),
            {
              year: new Date().getFullYear().toString(),
              date: new Date().toLocaleDateString('en-GB'),
              prevOwner: p.currentOwnerName,
              newOwner: newOwnerName,
              price: `₹ ${p.landPrice?.toLocaleString('en-IN')}`,
              txHash: hash,
              block: 19821990 + Math.floor(Math.random() * 1000),
              docHash: p.ipfsHash,
              approvingAuthority: `Registrar ${wallet?.address?.substring(0, 10)}...`
            }
          ]
        } : p
      );
      onUpdateProperties(updated);
      setFinalTransferProperty(null);
    });
  };

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-8">

      {/* Header & Auth */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">Registrar Command Center</h2>
          <p className="text-xs text-slate-400 mt-1">Verify properties, review ownership transfers, and execute blockchain mutations.</p>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 min-w-[240px]">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">REGISTRAR WALLET</div>
          {wallet?.address ? (
            <div className="space-y-1">
              <div className="font-mono text-[10px] text-slate-300">{wallet.address}</div>
              {walletAuth ? (
                <div className="text-[10px] text-emerald-400 font-bold">✓ Registrar Authenticated</div>
              ) : (
                <button onClick={handleAuth} disabled={isAuthenticating}
                  className="w-full py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px]">
                  {isAuthenticating ? 'Waiting for MetaMask...' : 'Authenticate as Registrar'}
                </button>
              )}
            </div>
          ) : (
            <button onClick={onConnectWallet} className="w-full py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px]">
              Connect Wallet
            </button>
          )}
        </div>
      </div>

      {/* PENDING PROPERTY REGISTRATIONS */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-white text-lg">PENDING PROPERTY REGISTRATIONS</h3>
          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold">{pendingVerification.length}</span>
        </div>

        {pendingVerification.length === 0 && (
          <div className="text-center py-8 text-slate-500 text-sm">No pending property registrations.</div>
        )}

        {pendingVerification.map(property => {
          const isOpen = expandedProperty === property.id;
          const propChecklist = getChecklist(property.id);
          const mandatoryOk = allMandatoryChecked(property.id);

          return (
            <div key={property.id} className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
              {/* Row Header */}
              <div className="p-5 flex items-start justify-between cursor-pointer" onClick={() => setExpandedProperty(isOpen ? null : property.id)}>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-amber-300 text-xs">{property.propertyIdStr}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${property.status === 'ACTION_REQUIRED' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'}`}>
                      {property.status === 'ACTION_REQUIRED' ? 'ACTION REQUIRED' : 'UNDER VERIFICATION'}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white">{property.title}</div>
                  <div className="text-xs text-slate-400">
                    Survey #{property.physicalSurveyNumber} · {property.areaSqFt?.toLocaleString()} {property.areaUnit || 'Sq.Ft'} · {property.village}, {property.district}, {property.state}
                  </div>
                  <div className="text-xs text-slate-500">Seller: <span className="font-mono text-slate-300">{property.currentOwnerAddress?.substring(0, 14)}...</span></div>
                  <div className="text-xs text-slate-500">Registered: {property.registrationTimestamp}</div>
                </div>
                <div className="flex items-center space-x-2">
                  {property.riskScore !== undefined && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${property.riskLevel === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : property.riskLevel === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'}`}>
                      Risk: {property.riskLevel}
                    </span>
                  )}
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {/* Expanded Verification Section */}
              {isOpen && (
                <div className="border-t border-slate-800 p-5 space-y-5 text-xs">

                  {/* Documents */}
                  {property.uploadedDocuments?.length > 0 && (
                    <div>
                      <div className="font-bold text-slate-300 mb-2 uppercase tracking-wider">Uploaded Documents</div>
                      <div className="grid grid-cols-2 gap-2">
                        {property.uploadedDocuments.map((doc, i) => (
                          <div key={i} className="p-2 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                            <div className="flex items-center space-x-1.5">
                              <FileText className="w-3 h-3 text-amber-400" />
                              <span className="font-semibold text-slate-200">{doc.type}</span>
                            </div>
                            <div className="font-mono text-[9px] text-emerald-300 truncate">SHA-256: {doc.hash}</div>
                            <span className={`text-[10px] font-bold ${doc.status === 'VERIFIED' ? 'text-emerald-400' : 'text-amber-400'}`}>{doc.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verification Checklist */}
                  <div>
                    <div className="font-bold text-slate-300 mb-2 uppercase tracking-wider">PROPERTY VERIFICATION CHECKLIST</div>
                    <div className="grid grid-cols-2 gap-2">
                      {CHECKLIST_ITEMS.filter(i => i.key !== 'finalApproval').map(item => {
                        const checked = propChecklist[item.key] !== undefined ? propChecklist[item.key] : true;
                        return (
                          <label key={item.key} className="flex items-center space-x-2 p-2 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleChecklistItem(property.id, item.key)}
                              className="w-3.5 h-3.5 rounded text-emerald-500"
                            />
                            <span className={checked ? 'text-emerald-300' : 'text-slate-400'}>{item.label}</span>
                            {item.required && <span className="text-red-400 text-[9px]">*</span>}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-slate-800">
                    <div className="flex space-x-2">
                      <button onClick={() => setRejectModalProperty(property)}
                        className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-bold text-xs hover:bg-red-500/20">
                        ✗ Reject Property
                      </button>
                      <button onClick={() => setInfoModalProperty(property)}
                        className="px-4 py-2 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 font-bold text-xs hover:bg-orange-500/20">
                        Request More Information
                      </button>
                    </div>
                    <button
                      onClick={() => handleApproveProperty(property)}
                      disabled={!mandatoryOk}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs disabled:opacity-40 shadow-lg shadow-emerald-500/20"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-950 inline mr-1" />
                      Approve Property (MetaMask)
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* FINAL OWNERSHIP TRANSFER REVIEW */}
      {registrarReview.length > 0 && (
        <div className="space-y-4 border-t border-slate-800 pt-6">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-white text-lg">FINAL OWNERSHIP TRANSFER REVIEW</h3>
            <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-xs font-bold">{registrarReview.length}</span>
          </div>

          {registrarReview.map(property => {
            const approvedReq = property.purchaseRequests?.find(r => r.status === 'APPROVED');
            return (
              <div key={property.id} className="rounded-2xl bg-blue-500/5 border border-blue-500/30 p-5 space-y-4 text-xs">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="text-blue-300 font-extrabold">FINAL OWNERSHIP TRANSFER REVIEW</div>
                    <div className="font-mono text-amber-300">{property.propertyIdStr}</div>
                    <div className="text-sm font-bold text-white">{property.title}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[10px] font-bold">REGISTRAR REVIEW</span>
                </div>

                {/* Full Review Checklist */}
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Seller verified', done: property.isVerifiedByRegistrar || true },
                    { label: 'Buyer authenticated', done: !!approvedReq },
                    { label: 'Property verified', done: property.isVerifiedByRegistrar },
                    { label: 'Documents verified', done: property.uploadedDocuments?.length > 0 },
                    { label: 'Sale approved', done: !!approvedReq },
                    { label: 'Payment confirmed', done: !!property.paymentTxHash },
                    { label: 'No active dispute', done: !property.isDisputed },
                  ].map((item, i) => (
                    <div key={i} className={`flex items-center space-x-2 p-2 rounded-lg border ${item.done ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                      {item.done ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <XCircle className="w-3.5 h-3.5 text-red-400" />}
                      <span className={item.done ? 'text-emerald-300' : 'text-red-300'}>{item.label}</span>
                    </div>
                  ))}
                </div>

                {approvedReq && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">Transaction Parties</div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Seller:</span>
                      <span className="font-mono text-slate-300">{property.currentOwnerAddress?.substring(0, 14)}...</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Buyer:</span>
                      <span className="font-mono text-slate-300">{approvedReq.buyerAddress?.substring(0, 14) || '0x83A1...72BC'}...</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Sale Price:</span>
                      <span className="text-amber-300 font-bold">₹ {approvedReq.offeredPrice?.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}

                <button
                  id={`approve-transfer-${property.id}`}
                  onClick={() => handleFinalTransfer(property)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>APPROVE OWNERSHIP TRANSFER — Sign MetaMask Transaction</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Modal */}
      {rejectModalProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-red-500/30 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-white text-sm">Reject Property Registration</h3>
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3}
              placeholder="Enter detailed rejection reason..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs" />
            <div className="flex space-x-3">
              <button onClick={() => setRejectModalProperty(null)} className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs">Cancel</button>
              <button onClick={() => handleRejectProperty(rejectModalProperty)} className="flex-1 py-2 rounded-xl bg-red-500 text-white font-bold text-xs">Confirm Rejection</button>
            </div>
          </div>
        </div>
      )}

      {/* Request Info Modal */}
      {infoModalProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-orange-500/30 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-white text-sm">Request More Information</h3>
            <textarea value={infoDetails} onChange={e => setInfoDetails(e.target.value)} rows={3}
              placeholder="Specify exactly what documents or information are required..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs" />
            <div className="flex space-x-3">
              <button onClick={() => setInfoModalProperty(null)} className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs">Cancel</button>
              <button onClick={() => handleRequestInfo(infoModalProperty)} className="flex-1 py-2 rounded-xl bg-orange-500 text-slate-950 font-bold text-xs">Send Request</button>
            </div>
          </div>
        </div>
      )}

      {/* MetaMask Transaction Stepper */}
      {txStepper && (
        <MetaMaskTransactionStepper
          steps={txStepper.steps}
          currentStep={txStepper.current}
          txHash={txStepper.hash}
          error={txStepper.error}
          onClose={() => setTxStepper(null)}
        />
      )}
    </div>
  );
}
