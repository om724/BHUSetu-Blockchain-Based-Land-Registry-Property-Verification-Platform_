import React from 'react';
import { 
  Building2, ShieldCheck, Tag, ShoppingCart, 
  CheckSquare, Lock, ArrowRightLeft, FileCheck2, ChevronRight 
} from 'lucide-react';

export default function WorkflowStepsBar({ activeTab, currentRole, onStepClick }) {
  const steps = [
    {
      num: 1,
      title: '1. Register Land',
      role: 'owner',
      tab: 'seller',
      icon: <Building2 className="w-3.5 h-3.5 text-amber-400" />,
      desc: 'Seller registers land & 7/12 extract'
    },
    {
      num: 2,
      title: '2. Officer Verify',
      role: 'registrar',
      tab: 'registrar',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />,
      desc: 'Registrar verifies title on-chain'
    },
    {
      num: 3,
      title: '3. List For Sale',
      role: 'owner',
      tab: 'seller',
      icon: <Tag className="w-3.5 h-3.5 text-emerald-400" />,
      desc: 'Seller lists land on marketplace'
    },
    {
      num: 4,
      title: '4. Request Buy',
      role: 'citizen',
      tab: 'buyer',
      icon: <ShoppingCart className="w-3.5 h-3.5 text-teal-400" />,
      desc: 'Buyer submits purchase request'
    },
    {
      num: 5,
      title: '5. Seller Approve',
      role: 'owner',
      tab: 'seller',
      icon: <CheckSquare className="w-3.5 h-3.5 text-purple-400" />,
      desc: 'Seller approves buyer request'
    },
    {
      num: 6,
      title: '6. Escrow Payment',
      role: 'citizen',
      tab: 'buyer',
      icon: <Lock className="w-3.5 h-3.5 text-amber-400" />,
      desc: 'Buyer deposits funds into Escrow'
    },
    {
      num: 7,
      title: '7. Final Transfer',
      role: 'registrar',
      tab: 'registrar',
      icon: <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-400" />,
      desc: 'Registrar executes on-chain transfer'
    },
    {
      num: 8,
      title: '8. Certificate PDF',
      role: 'citizen',
      tab: 'passport',
      icon: <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />,
      desc: 'Download QR PDF Land Passport'
    }
  ];

  return (
    <div className="bg-slate-900/90 border-b border-slate-800 backdrop-blur-md py-3 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-thin">
        <div className="flex items-center space-x-1 min-w-max">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 mr-2 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            8-STEP WORKFLOW:
          </span>

          {steps.map((step, index) => {
            const isActive = activeTab === step.tab;
            return (
              <React.Fragment key={step.num}>
                <button
                  onClick={() => onStepClick(step.role, step.tab)}
                  className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all hover:scale-105 ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500/20 to-amber-500/5 border-amber-500/50 text-amber-300 shadow-md shadow-amber-500/10'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                  title={step.desc}
                >
                  {step.icon}
                  <span>{step.title}</span>
                </button>
                {index < steps.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-slate-600 flex-shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
