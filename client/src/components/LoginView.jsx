import React from 'react';
import { ShieldCheck, User, Building2, ShoppingCart, Landmark, ArrowRight, Wallet, CheckCircle2 } from 'lucide-react';

export default function LoginView({ onLogin, wallet, onConnectWallet }) {
  const roles = [
    {
      id: 'citizen',
      title: 'Citizen Portal',
      description: 'View land records, file disputes, and access digital passports.',
      icon: <User className="w-8 h-8 text-blue-400" />,
      tab: 'home',
      color: 'from-blue-500/20 to-blue-500/5',
      borderColor: 'border-blue-500/30',
      hoverColor: 'hover:border-blue-400'
    },
    {
      id: 'buyer',
      title: 'Buyer Marketplace',
      description: 'Browse verified lands, make purchase requests, and track acquisitions.',
      icon: <ShoppingCart className="w-8 h-8 text-emerald-400" />,
      tab: 'buyer',
      color: 'from-emerald-500/20 to-emerald-500/5',
      borderColor: 'border-emerald-500/30',
      hoverColor: 'hover:border-emerald-400'
    },
    {
      id: 'seller',
      title: 'Land Owner (Seller)',
      description: 'Register properties, manage your portfolio, and approve sales.',
      icon: <Building2 className="w-8 h-8 text-amber-400" />,
      tab: 'seller',
      color: 'from-amber-500/20 to-amber-500/5',
      borderColor: 'border-amber-500/30',
      hoverColor: 'hover:border-amber-400'
    },
    {
      id: 'registrar',
      title: 'Sub-Registrar',
      description: 'Verify land records, approve transfers, and ensure compliance.',
      icon: <ShieldCheck className="w-8 h-8 text-purple-400" />,
      tab: 'registrar',
      color: 'from-purple-500/20 to-purple-500/5',
      borderColor: 'border-purple-500/30',
      hoverColor: 'hover:border-purple-400'
    },
    {
      id: 'admin',
      title: 'Govt. Command Center',
      description: 'System-wide analytics, fraud monitoring, and public audit ledger.',
      icon: <Landmark className="w-8 h-8 text-rose-400" />,
      tab: 'command',
      color: 'from-rose-500/20 to-rose-500/5',
      borderColor: 'border-rose-500/30',
      hoverColor: 'hover:border-rose-400'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-100 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-600/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="z-10 w-full max-w-5xl space-y-12">
        <div className="text-center space-y-4">
          <div className="flex justify-center items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              BHUSetu
            </h1>
          </div>
          <h2 className="text-3xl font-bold text-white">Select Your Role</h2>
          <p className="text-slate-400 max-w-xl mx-auto text-lg">
            Choose how you want to interact with the blockchain land registration system today.
          </p>
        </div>

        {/* MetaMask Connect Section */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-6 shadow-xl backdrop-blur-sm max-w-2xl w-full">
            <div className="flex-1">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-amber-500" />
                Web3 Wallet Status
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                {wallet ? 'Wallet connected securely to the blockchain.' : 'Connect your MetaMask wallet for authenticated transactions.'}
              </p>
            </div>
            <div>
              {wallet ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  {wallet.address.substring(0, 6)}...{wallet.address.substring(wallet.address.length - 4)}
                </div>
              ) : (
                <button
                  onClick={onConnectWallet}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold rounded-xl transition-colors flex items-center gap-2"
                >
                  <Wallet className="w-4 h-4" />
                  Connect Wallet
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Roles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => onLogin(role.id, role.tab)}
              className={`text-left group relative bg-gradient-to-b ${role.color} border ${role.borderColor} ${role.hoverColor} p-6 rounded-2xl backdrop-blur-md transition-all hover:scale-[1.02] hover:shadow-2xl overflow-hidden`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-[100px] -z-10 transition-transform group-hover:scale-110"></div>
              <div className="mb-4 bg-slate-950/50 w-16 h-16 rounded-xl flex items-center justify-center shadow-inner border border-white/5">
                {role.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{role.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                {role.description}
              </p>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                Enter Portal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
