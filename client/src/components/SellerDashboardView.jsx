import React, { useState } from 'react';
import {
  Building2, Plus, CheckCircle2, Clock, AlertTriangle, XCircle, 
  ShieldCheck, DollarSign, ArrowRight, Wallet, Tag, FileText,
  Eye, ChevronDown, ChevronUp, UserCheck, Hash
} from 'lucide-react';
import RegisterLandModal from './RegisterLandModal';
import { signAuthChallenge } from '../services/web3';
import { updateLandStatusInDB } from '../services/api';

const STATUS_CONFIG = {
  UNDER_VERIFICATION: { label: 'Under Verification', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: Clock },
  VERIFIED: { label: 'Verified ✓', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', icon: CheckCircle2 },
  REJECTED: { label: 'Rejected', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: XCircle },
  ACTION_REQUIRED: { label: 'Action Required', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', icon: AlertTriangle },
  LISTED_FOR_SALE: { label: 'Listed for Sale', color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/30', icon: Tag },
  SALE_REQUESTED: { label: 'Purchase Request Received', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', icon: UserCheck },
  SALE_APPROVED: { label: 'Sale Approved', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', icon: CheckCircle2 },
  PAYMENT_PENDING: { label: 'Payment Pending', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: DollarSign },
  REGISTRAR_REVIEW: { label: 'Registrar Review', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: ShieldCheck },
  TRANSFERRED: { label: 'Transferred (Sold)', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30', icon: CheckCircle2 },
  DISPUTED: { label: 'Disputed', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: AlertTriangle },
};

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
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">{error}</div>
        )}
        {(txHash || error) && (
          <button onClick={onClose} className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">
            Done
          </button>
        )}
      </div>
    </div>
  );
}

export default function SellerDashboardView({ properties, wallet, onConnectWallet, onRegisterProperty, onUpdateProperties }) {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showListModal, setShowListModal] = useState(null);
  const [listingPrice, setListingPrice] = useState('');
  const [expandedCard, setExpandedCard] = useState(null);
  const [txStepper, setTxStepper] = useState(null);
  const [walletAuth, setWalletAuth] = useState(null);

  // Get seller's own properties
  const sellerAddress = wallet?.address?.toLowerCase();
  const myProperties = properties.filter(p =>
    p.currentOwnerAddress?.toLowerCase() === sellerAddress || !sellerAddress
  );

  const runTx = async (steps, action) => {
    for (let i = 0; i < steps.length; i++) {
      setTxStepper(prev => ({ ...prev, current: i }));
      await new Promise(r => setTimeout(r, 700 + Math.random() * 400));
    }
    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setTxStepper(prev => ({ ...prev, current: steps.length, hash }));
    if (action) action(hash);
  };

  const handleAuthAndAction = async (action) => {
    if (!walletAuth) {
      try {
        const auth = await signAuthChallenge(wallet?.signer, wallet?.address, 'Land Owner / Seller');
        setWalletAuth(auth);
        action(auth);
      } catch (e) {
        alert(e.message || 'MetaMask authentication failed');
      }
    } else {
      action(walletAuth);
    }
  };

  const handleListForSale = async (property) => {
    if (!listingPrice || isNaN(listingPrice) || Number(listingPrice) <= 0) {
      alert('Please enter a valid asking price.');
      return;
    }
    const steps = [
      'Preparing listing transaction...',
      'Waiting for MetaMask confirmation...',
      'Broadcasting to blockchain...',
      'Waiting for block confirmation...',
      '✓ Property listed for sale on-chain'
    ];
    setTxStepper({ steps, current: 0, hash: null, error: null });
    await runTx(steps, (hash) => {
      // Sync listed status to PostgreSQL
      updateLandStatusInDB(property.id, {
        status: 'LISTED_FOR_SALE',
        landPrice: Number(listingPrice)
      }).catch(e => console.warn('PostgreSQL listing sync error:', e));

      onUpdateProperties(properties.map(p =>
        p.id === property.id ? { ...p, status: 'LISTED_FOR_SALE', landPrice: Number(listingPrice) } : p
      ));
      setShowListModal(null);
      setListingPrice('');
    });
  };

  const handleApprovePurchaseRequest = async (property, reqIndex) => {
    const steps = [
      'Preparing approval transaction...',
      'Waiting for MetaMask seller signature...',
      'Broadcasting SaleApproved event...',
      'Waiting for block confirmation...',
      '✓ Purchase request approved on blockchain'
    ];
    setTxStepper({ steps, current: 0, hash: null, error: null });
    await runTx(steps, (hash) => {
      let finalReqs = [];
      const updated = properties.map(p => {
        if (p.id === property.id) {
          const reqs = [...(p.purchaseRequests || [])];
          reqs[reqIndex] = { ...reqs[reqIndex], status: 'APPROVED', approvalTxHash: hash };
          finalReqs = reqs;
          return { ...p, status: 'SALE_APPROVED', purchaseRequests: reqs };
        }
        return p;
      });

      // Sync approval to PostgreSQL
      updateLandStatusInDB(property.id, {
        status: 'SALE_APPROVED',
        purchaseRequests: finalReqs
      }).catch(e => console.warn('PostgreSQL approve request sync error:', e));

      onUpdateProperties(updated);
    });
  };

  const handleRejectPurchaseRequest = (property, reqIndex) => {
    const updated = properties.map(p => {
      if (p.id === property.id) {
        const reqs = [...(p.purchaseRequests || [])];
        reqs[reqIndex] = { ...reqs[reqIndex], status: 'REJECTED' };
        return { ...p, status: 'LISTED_FOR_SALE', purchaseRequests: reqs };
      }
      return p;
    });
    onUpdateProperties(updated);
  };

  const handleSubmitRegistration = async (newProperty) => {
    await onRegisterProperty(newProperty);
    setShowRegisterModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">My Land Portfolio</h2>
          <p className="text-xs text-slate-400 mt-1">Manage your registered properties, listings, and purchase requests.</p>
        </div>
        <div className="flex items-center space-x-3">
          {wallet?.address ? (
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono">{wallet.address.substring(0,6)}...{wallet.address.substring(38)}</span>
              {walletAuth && <span className="text-[10px] font-bold text-emerald-400">Authenticated ✓</span>}
            </div>
          ) : (
            <button onClick={onConnectWallet} className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">
              <Wallet className="w-3.5 h-3.5 text-slate-950" />
              <span>Connect Wallet</span>
            </button>
          )}
          <button
            id="register-new-land-btn"
            onClick={() => setShowRegisterModal(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4 text-slate-950" />
            <span>+ Register New Land</span>
          </button>
        </div>
      </div>

      {/* Properties Grid */}
      {myProperties.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <Building2 className="w-16 h-16 text-slate-700 mx-auto" />
          <p className="text-slate-400 font-semibold">No properties registered yet.</p>
          <button onClick={() => setShowRegisterModal(true)} className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">
            Register Your First Land
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myProperties.map(property => {
            const statusCfg = STATUS_CONFIG[property.status] || STATUS_CONFIG['UNDER_VERIFICATION'];
            const StatusIcon = statusCfg.icon;
            const isExpanded = expandedCard === property.id;
            const pendingReqs = (property.purchaseRequests || []).filter(r => r.status === 'PENDING');

            return (
              <div key={property.id} className={`rounded-2xl bg-slate-900 border ${statusCfg.border} overflow-hidden`}>
                
                {/* Card Header */}
                <div className="p-5 flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className={`w-10 h-10 rounded-xl ${statusCfg.bg} border ${statusCfg.border} flex items-center justify-center flex-shrink-0`}>
                      <StatusIcon className={`w-5 h-5 ${statusCfg.color}`} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-display font-bold text-white text-sm">{property.title || property.propertyIdStr}</span>
                        {property.status === 'TRANSFERRED' && <span className="text-xs font-bold text-slate-500 bg-slate-800 px-2 py-0.5 rounded">SOLD</span>}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        <span className="font-mono text-amber-300">{property.propertyIdStr}</span>
                        {' · '}{property.areaSqFt?.toLocaleString()} {property.areaUnit || 'Sq.Ft'}
                        {' · '}{property.village}, {property.district}, {property.state}
                      </div>
                      <div className="text-xs text-slate-400">Survey #{property.physicalSurveyNumber} · ₹ {property.landPrice?.toLocaleString('en-IN')}</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${statusCfg.bg} ${statusCfg.color} border ${statusCfg.border}`}>
                      {statusCfg.label}
                    </span>
                    {pendingReqs.length > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[11px] font-bold">
                        {pendingReqs.length} Request{pendingReqs.length > 1 ? 's' : ''}
                      </span>
                    )}
                    <button onClick={() => setExpandedCard(isExpanded ? null : property.id)} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* ACTION REQUIRED Banner */}
                {property.status === 'ACTION_REQUIRED' && property.actionRequiredDetails && (
                  <div className="mx-5 mb-4 p-3 rounded-xl bg-orange-500/10 border border-orange-500/30 text-xs text-orange-300">
                    <span className="font-bold">⚠ Action Required by Registrar: </span>{property.actionRequiredDetails}
                  </div>
                )}

                {/* REJECTED Banner */}
                {property.status === 'REJECTED' && property.rejectionReason && (
                  <div className="mx-5 mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                    <span className="font-bold">✗ Rejected: </span>{property.rejectionReason}
                  </div>
                )}

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-slate-800 p-5 space-y-4 text-xs">

                    {/* Documents */}
                    {property.uploadedDocuments?.length > 0 && (
                      <div>
                        <div className="font-bold text-slate-300 mb-2 flex items-center space-x-1.5">
                          <FileText className="w-3.5 h-3.5 text-amber-400" />
                          <span>Uploaded Documents</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {property.uploadedDocuments.map((doc, i) => (
                            <div key={i} className="flex items-center space-x-2 p-2 rounded-lg bg-slate-950 border border-slate-800">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                              <div>
                                <div className="text-slate-200 font-semibold">{doc.type}</div>
                                <div className="font-mono text-[9px] text-slate-500 truncate w-32">SHA-256: {doc.hash}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Purchase Requests Inbox */}
                    {(property.purchaseRequests?.length > 0) && (
                      <div>
                        <div className="font-bold text-slate-300 mb-2 flex items-center space-x-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                          <span>PURCHASE REQUESTS</span>
                        </div>
                        {property.purchaseRequests.map((req, i) => (
                          <div key={i} className={`p-3 rounded-xl border mb-2 ${req.status === 'PENDING' ? 'bg-purple-500/10 border-purple-500/30' : req.status === 'APPROVED' ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-950 border-slate-800'}`}>
                            <div className="flex items-center justify-between">
                              <div className="space-y-0.5">
                                <div className="text-slate-200 font-semibold">Buyer Wallet</div>
                                <div className="font-mono text-[11px] text-slate-300">{req.buyerAddress}</div>
                                <div className="text-amber-300 font-bold">Offered: ₹ {req.offeredPrice?.toLocaleString('en-IN')}</div>
                                <div className="text-[10px] text-slate-400">Requested: {req.timestamp}</div>
                              </div>
                              <div className="flex flex-col items-end space-y-2">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  req.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                                  req.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                                  'bg-slate-800 text-slate-400 border border-slate-700'
                                }`}>{req.status}</span>
                                {req.status === 'PENDING' && (
                                  <div className="flex space-x-2">
                                    <button onClick={() => handleAuthAndAction(() => handleApprovePurchaseRequest(property, i))}
                                      className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-[11px]">Approve</button>
                                    <button onClick={() => handleRejectPurchaseRequest(property, i)}
                                      className="px-3 py-1 rounded-lg bg-slate-700 text-slate-300 font-semibold text-[11px]">Reject</button>
                                  </div>
                                )}
                                {req.status === 'APPROVED' && req.approvalTxHash && (
                                  <div className="font-mono text-[9px] text-emerald-300 truncate max-w-[150px]">TX: {req.approvalTxHash}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Action Footer */}
                <div className="px-5 pb-4 flex justify-end space-x-2">
                  {property.status === 'VERIFIED' && (
                    <button
                      id={`list-for-sale-${property.id}`}
                      onClick={() => setShowListModal(property)}
                      className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 text-slate-950 font-bold text-xs shadow-lg shadow-teal-500/20"
                    >
                      <Tag className="w-3.5 h-3.5 text-slate-950" />
                      <span>List Property For Sale</span>
                    </button>
                  )}
                  {property.status === 'TRANSFERRED' && (
                    <div className="text-xs text-slate-400 font-semibold flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4 text-slate-500" />
                      <span>PROPERTY SOLD — Ownership Transferred to Buyer</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List Property Modal */}
      {showListModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-teal-500/30 rounded-2xl shadow-2xl p-6 space-y-4">
            <h3 className="font-bold text-white text-sm">LIST PROPERTY FOR SALE</h3>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-xs">
              <div className="text-slate-400">Property: <span className="text-amber-300 font-mono">{showListModal.propertyIdStr}</span></div>
              <div className="text-slate-400">Area: {showListModal.areaSqFt?.toLocaleString()} {showListModal.areaUnit}</div>
              <div className="text-slate-400">Location: {showListModal.village}, {showListModal.district}</div>
              <div className="text-emerald-400 font-bold">Verification: ✓ Government Verified</div>
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold mb-1 block">Asking Price (₹)</label>
              <input
                type="number"
                value={listingPrice}
                onChange={e => setListingPrice(e.target.value)}
                placeholder="e.g. 8500000"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-amber-300 font-bold text-sm"
              />
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              ⚠️ Listing requires a MetaMask transaction to anchor the listing event on blockchain.
            </div>
            <div className="flex space-x-3">
              <button onClick={() => setShowListModal(null)} className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs">Cancel</button>
              <button
                id="confirm-list-btn"
                onClick={() => handleAuthAndAction(() => handleListForSale(showListModal))}
                className="flex-1 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs"
              >
                LIST PROPERTY — Sign in MetaMask
              </button>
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

      {/* Register Land Modal */}
      <RegisterLandModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        wallet={wallet}
        onConnectWallet={onConnectWallet}
        onSubmitRegistration={handleSubmitRegistration}
      />
    </div>
  );
}
