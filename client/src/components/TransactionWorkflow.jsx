import React, { useState } from 'react';
import { 
  Building, CheckCircle2, Lock, ShieldCheck, ArrowRight, Wallet, 
  FileCheck, AlertCircle, Clock, Check 
} from 'lucide-react';

export default function TransactionWorkflow({ property, userRole, onCompleteTransaction }) {
  const [step, setStep] = useState(1);
  const [escrowFunded, setEscrowFunded] = useState(false);
  const [registrarApproved, setRegistrarApproved] = useState(false);

  if (!property) return null;

  const handleDepositEscrow = () => {
    setEscrowFunded(true);
    setStep(3);
  };

  const handleRegistrarApprove = () => {
    setRegistrarApproved(true);
    setStep(4);
    if (onCompleteTransaction) onCompleteTransaction(property);
  };

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6">
      
      {/* Workflow Header */}
      <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-bold text-white flex items-center space-x-2">
            <Building className="w-5 h-5 text-amber-400" />
            <span>Digital Land Purchase & Escrow Workflow</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Property ID: <span className="font-mono text-amber-300">{property.propertyIdStr}</span> — Valuation: ₹ {property.landPrice.toLocaleString('en-IN')} ({property.ethPrice} ETH DEMO)
          </p>
        </div>

        <div className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase">
          DEMO ESCROW
        </div>
      </div>

      {/* Progress Stepper Bar */}
      <div className="glass-card p-6 rounded-2xl space-y-6">
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          {[
            { num: 1, label: 'Buyer Request', done: step >= 1 },
            { num: 2, label: 'Seller Approval', done: step >= 2 },
            { num: 3, label: 'Demo Escrow Deposit', done: step >= 3 },
            { num: 4, label: 'Registrar & Contract Execution', done: step >= 4 }
          ].map((item) => (
            <div key={item.num} className="space-y-1.5">
              <div className={`w-8 h-8 mx-auto rounded-full font-bold flex items-center justify-center text-xs transition-all ${
                item.done 
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30' 
                  : 'bg-slate-800 text-slate-500 border border-slate-700'
              }`}>
                {item.done ? <Check className="w-4 h-4" /> : item.num}
              </div>
              <div className={`font-semibold ${item.done ? 'text-white' : 'text-slate-500'}`}>{item.label}</div>
            </div>
          ))}
        </div>

        {/* Step Interactive Actions */}
        <div className="p-6 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
          
          {step === 1 && (
            <div className="space-y-4 text-xs">
              <div className="font-bold text-white text-sm">Step 1: Initiate Land Purchase Request</div>
              <p className="text-slate-400">
                Buyer identity verified via Aadhaar/PAN hash assertion. Submitting request to property seller ({property.currentOwnerName}).
              </p>
              <button
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2"
              >
                <span>Submit Purchase Request</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 text-xs">
              <div className="font-bold text-white text-sm">Step 2: Seller Approval & Escrow Funding</div>
              <p className="text-slate-400">
                Seller approval received. Deposit demo purchase tokens into smart contract escrow.
              </p>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px]">
                ⚠️ NOTICE: Tokens are DEMO TEST TOKENS on local Ganache testnet. Not real cryptocurrency.
              </div>
              <button
                onClick={handleDepositEscrow}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-2"
              >
                <Wallet className="w-4 h-4 text-slate-950" />
                <span>Deposit {property.ethPrice} ETH (Demo Escrow)</span>
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 text-xs">
              <div className="font-bold text-white text-sm">Step 3: Sub-Registrar Review & Final Execution</div>
              <p className="text-slate-400">
                Escrow funded on-chain. Sub-Registrar reviews document OCR checks and title clearance to execute contract mutation.
              </p>
              <button
                onClick={handleRegistrarApprove}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4 text-slate-950" />
                <span>Approve & Execute Smart Contract Transfer</span>
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3 text-xs text-center py-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
              <div className="font-bold text-white text-base">Ownership Transfer Completed On-Chain!</div>
              <p className="text-slate-400 max-w-md mx-auto">
                Title mutation recorded in LandRegistry smart contract. Block hash anchored and Digital Property Certificate generated.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
