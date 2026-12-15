import React, { useState } from 'react';
import {
  Building2, Search, CheckCircle2, ShieldCheck, AlertTriangle, Wallet,
  ArrowRight, MapPin, FileText, Star, Tag, ChevronRight, Hash,
  Eye, DollarSign, Clock
} from 'lucide-react';
import { signAuthChallenge } from '../services/web3';
import { requestPurchaseInDB, updateLandStatusInDB } from '../services/api';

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
          <button onClick={onClose} className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">Done</button>
        )}
      </div>
    </div>
  );
}

export default function BuyerMarketplaceView({ properties, wallet, onConnectWallet, onUpdateProperties, onSelectProperty, onTabChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedForPurchase, setSelectedForPurchase] = useState(null);
  const [txStepper, setTxStepper] = useState(null);
  const [walletAuth, setWalletAuth] = useState(null);
  const [purchasedProperties, setPurchasedProperties] = useState([]);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [buyerFullName, setBuyerFullName] = useState('Om Patil');

  const buyerAddress = wallet?.address;

  // Show only listed or verified properties (for purchase), plus buyer's acquired properties
  const listedProperties = properties.filter(p =>
    (p.status === 'LISTED_FOR_SALE' || p.isVerifiedByRegistrar) &&
    !p.isDisputed &&
    p.status !== 'TRANSFERRED'
  );

  const myAcquiredProperties = properties.filter(p =>
    p.status === 'TRANSFERRED' &&
    p.currentOwnerAddress?.toLowerCase() === buyerAddress?.toLowerCase()
  );

  const filteredListed = listedProperties.filter(p => {
    const q = searchQuery.toLowerCase();
    const matchesQuery = !q || p.propertyIdStr?.toLowerCase().includes(q) || p.village?.toLowerCase().includes(q) || p.district?.toLowerCase().includes(q) || p.state?.toLowerCase().includes(q);
    const matchesType = filterType === 'all' || p.landType?.toLowerCase() === filterType.toLowerCase();
    return matchesQuery && matchesType;
  });

  const handleAuthenticate = async () => {
    if (!wallet?.address) {
      if (onConnectWallet) await onConnectWallet();
      return;
    }
    setIsAuthenticating(true);
    try {
      const auth = await signAuthChallenge(wallet.signer, wallet.address, 'Citizen / Buyer');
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

  const handleRequestPurchase = async (property) => {
    if (!walletAuth) {
      alert('Please authenticate with MetaMask first.');
      return;
    }
    const finalBuyerName = buyerFullName.trim() || 'Om Patil';

    const steps = [
      'Preparing purchase request...',
      'Waiting for MetaMask buyer signature...',
      'Broadcasting SaleRequested event...',
      'Waiting for block confirmation...',
      '✓ Purchase request recorded on blockchain'
    ];
    setTxStepper({ steps, current: 0, hash: null, error: null });
    await runTx(steps, async (hash) => {
      try {
        // Sync purchase request to PostgreSQL
        await requestPurchaseInDB(property.id, {
          buyerAddress: buyerAddress || '0xBuyerAddress',
          buyerName: finalBuyerName,
          offeredPrice: property.landPrice
        });
      } catch (err) {
        console.warn('PostgreSQL request error:', err.message);
        alert(err.message);
      }

      const newReq = {
        buyerAddress: buyerAddress,
        buyerName: finalBuyerName,
        offeredPrice: property.landPrice,
        status: 'PENDING',
        timestamp: new Date().toLocaleString(),
        txHash: hash
      };
      const updated = properties.map(p =>
        p.id === property.id
          ? { ...p, status: 'SALE_REQUESTED', purchaseRequests: [...(p.purchaseRequests || []), newReq] }
          : p
      );
      onUpdateProperties(updated);
      setSelectedForPurchase(null);
    });
  };

  const handleDemoPayment = async (property) => {
    const steps = [
      'Preparing demo escrow deposit...',
      'Waiting for MetaMask buyer signature...',
      'Broadcasting escrow transaction...',
      'Waiting for block confirmation...',
      '✓ Demo payment confirmed — entering Registrar Review'
    ];
    setTxStepper({ steps, current: 0, hash: null, error: null });
    await runTx(steps, (hash) => {
      // Sync escrow status to PostgreSQL
      updateLandStatusInDB(property.id, {
        status: 'REGISTRAR_REVIEW'
      }).catch(e => console.warn('PostgreSQL escrow status sync error:', e));

      const updated = properties.map(p =>
        p.id === property.id ? { ...p, status: 'REGISTRAR_REVIEW', paymentTxHash: hash } : p
      );
      onUpdateProperties(updated);
    });
  };

  const getStatusBadge = (p) => {
    if (p.status === 'LISTED_FOR_SALE') return { label: 'Listed for Sale', color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/30' };
    if (p.isVerifiedByRegistrar && !p.isDisputed) return { label: 'Verified', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' };
    return { label: 'Available', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30' };
  };

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-white">Verified Properties Marketplace</h2>
          <p className="text-xs text-slate-400 mt-1">Browse government-verified land listings. All properties have blockchain-anchored ownership records.</p>
        </div>

        {/* Buyer Wallet Auth Card */}
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 min-w-[240px]">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">BUYER WALLET</div>
          {wallet?.address ? (
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-bold">Connected</span>
              </div>
              <div className="font-mono text-[10px] text-slate-300">{wallet.address}</div>
              {walletAuth ? (
                <div className="text-[10px] text-emerald-400 font-bold">✓ Authenticated</div>
              ) : (
                <button
                  onClick={handleAuthenticate}
                  disabled={isAuthenticating}
                  className="w-full py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px]"
                >
                  {isAuthenticating ? 'Waiting for MetaMask...' : 'Authenticate with MetaMask'}
                </button>
              )}
            </div>
          ) : (
            <button onClick={onConnectWallet} className="w-full py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px] flex items-center justify-center space-x-1">
              <Wallet className="w-3 h-3 text-slate-950" />
              <span>Connect Wallet</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center space-x-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by Property ID, Village, District, State..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:border-amber-500/50 outline-none"
          />
        </div>
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300"
        >
          <option value="all">All Types</option>
          <option value="residential">Residential</option>
          <option value="commercial">Commercial</option>
          <option value="agricultural">Agricultural</option>
          <option value="industrial">Industrial</option>
        </select>
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredListed.map(property => {
          const statusBadge = getStatusBadge(property);
          const isListed = property.status === 'LISTED_FOR_SALE';

          return (
            <div key={property.id} className="rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/30 transition-all overflow-hidden group">
              
              {/* Card Body */}
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-mono text-amber-300">{property.propertyIdStr}</div>
                    <div className="font-bold text-white text-sm mt-0.5 leading-tight">{property.title || `${property.village} Land Plot`}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadge.bg} ${statusBadge.color} border ${statusBadge.border} flex-shrink-0`}>
                    {statusBadge.label}
                  </span>
                </div>

                <div className="text-xs text-slate-400 flex items-center space-x-1.5">
                  <MapPin className="w-3 h-3 text-slate-500 flex-shrink-0" />
                  <span>{property.village}, {property.district}, {property.state} — {property.pincode}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="text-slate-400">Area</div>
                    <div className="font-bold text-white">{property.areaSqFt?.toLocaleString()} {property.areaUnit || 'Sq.Ft'}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="text-slate-400">Type</div>
                    <div className="font-bold text-white">{property.landType || property.landClassification}</div>
                  </div>
                </div>

                {/* Verification Badges */}
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  {property.isVerifiedByRegistrar && (
                    <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      <span>Government Verified</span>
                    </span>
                  )}
                  {property.isVerifiedBySurveyor && (
                    <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      <span>Survey Verified</span>
                    </span>
                  )}
                  {property.uploadedDocuments?.length > 0 && (
                    <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      <span>Docs Verified</span>
                    </span>
                  )}
                </div>

                {/* Price */}
                {isListed && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                    <div className="text-[10px] text-slate-400">Asking Price</div>
                    <div className="font-bold text-amber-300 text-lg">₹ {property.landPrice?.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-slate-500">{property.ethPrice} ETH (Demo)</div>
                  </div>
                )}

                {/* Survey Number */}
                <div className="text-[10px] text-slate-500">Survey No: {property.physicalSurveyNumber} · Blockchain Record: ✓</div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-5 pb-5 flex space-x-2">
                <button
                  id={`view-passport-${property.id}`}
                  onClick={() => { onSelectProperty(property); onTabChange('passport'); }}
                  className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs flex items-center justify-center space-x-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Passport</span>
                </button>
                {isListed && (
                  <button
                    id={`request-purchase-${property.id}`}
                    onClick={() => setSelectedForPurchase(property)}
                    className="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center space-x-1"
                  >
                    <span>Request to Purchase</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {filteredListed.length === 0 && (
          <div className="col-span-3 text-center py-16 space-y-4">
            <Building2 className="w-16 h-16 text-slate-700 mx-auto" />
            <p className="text-slate-400 font-semibold">No verified properties found matching your search.</p>
          </div>
        )}
      </div>

      {/* My Acquired Properties */}
      {myAcquiredProperties.length > 0 && (
        <div className="space-y-4 border-t border-slate-800 pt-6">
          <h3 className="font-display font-bold text-xl text-white">My Acquired Properties</h3>
          {myAcquiredProperties.map(property => (
            <div key={property.id} className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <div className="text-emerald-300 font-extrabold text-sm">NEW PROPERTY ACQUIRED ✓</div>
                  <div className="text-xs text-slate-300 font-mono">{property.propertyIdStr}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div><span className="text-slate-400">Property ID:</span> <span className="text-white font-mono">{property.propertyIdStr}</span></div>
                <div><span className="text-slate-400">Area:</span> <span className="text-white">{property.areaSqFt?.toLocaleString()} {property.areaUnit}</span></div>
                <div><span className="text-slate-400">Location:</span> <span className="text-white">{property.village}, {property.district}</span></div>
                <div><span className="text-slate-400">Ownership:</span> <span className="text-emerald-400 font-bold">You are the blockchain-recorded owner</span></div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[10px] text-slate-400">
                Blockchain TX: {property.history?.[property.history.length - 1]?.txHash || 'N/A'}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Purchase Request Confirmation Modal */}
      {selectedForPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl p-6 space-y-4">
            <h3 className="font-bold text-white text-sm">PURCHASE REQUEST</h3>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Property:</span>
                <span className="font-mono text-amber-300">{selectedForPurchase.propertyIdStr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Price:</span>
                <span className="text-white font-bold">₹ {selectedForPurchase.landPrice?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Buyer Wallet:</span>
                <span className="font-mono text-slate-300">{buyerAddress ? `${buyerAddress.substring(0,6)}...${buyerAddress.substring(38)}` : 'Not Connected'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Buyer Authentication:</span>
                <span className={walletAuth ? 'text-emerald-400 font-bold' : 'text-red-400'}>
                  {walletAuth ? '✓ Verified' : '✗ Not Authenticated'}
                </span>
              </div>
            </div>

            {/* Buyer Full Name Input */}
            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-semibold block">
                Buyer Full Name (नवीन खरेदीदाराचे संपूर्ण नाव) *
              </label>
              <input
                type="text"
                id="buyer-full-name-input"
                value={buyerFullName}
                onChange={(e) => setBuyerFullName(e.target.value)}
                placeholder="e.g. Om Patil"
                className="w-full bg-slate-950 border border-amber-500/50 focus:border-amber-400 rounded-xl px-3 py-2 text-amber-300 font-bold text-sm focus:outline-none shadow-inner"
              />
              <p className="text-[10px] text-slate-400">
                हे नाव Digital Land Certificate, Passport आणि Database मधील 'Certified Owner' म्हणून दिसेल.
              </p>
            </div>

            {!walletAuth && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                Please authenticate with MetaMask before submitting a purchase request.
              </div>
            )}

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              ⚠️ TEST NETWORK / DEMO TRANSACTION — No real funds are involved.
            </div>

            <div className="flex space-x-3">
              <button onClick={() => setSelectedForPurchase(null)} className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs">Cancel</button>
              <button
                id="submit-purchase-request-btn"
                onClick={() => handleRequestPurchase(selectedForPurchase)}
                disabled={!walletAuth}
                className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs disabled:opacity-50"
              >
                Submit Purchase Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sale Approved — Demo Payment Prompt */}
      {properties.filter(p => p.status === 'SALE_APPROVED' && p.purchaseRequests?.some(r => r.buyerAddress?.toLowerCase() === buyerAddress?.toLowerCase() && r.status === 'APPROVED')).map(property => (
        <div key={`payment-${property.id}`} className="p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 space-y-3">
          <div className="text-cyan-300 font-extrabold text-sm">Seller has accepted your purchase request!</div>
          <div className="text-xs text-slate-400">Property: <span className="text-white font-mono">{property.propertyIdStr}</span></div>
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
            ⚠️ TEST NETWORK — DEMO TRANSACTION — NOT REAL CRYPTOCURRENCY
          </div>
          <button
            id={`pay-demo-escrow-${property.id}`}
            onClick={() => handleDemoPayment(property)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-bold text-xs shadow-lg"
          >
            Pay Demo Escrow Amount — {property.ethPrice} ETH (Demo)
          </button>
        </div>
      ))}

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
