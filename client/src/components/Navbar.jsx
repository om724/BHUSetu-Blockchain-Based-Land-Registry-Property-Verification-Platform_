import React, { useState } from 'react';
import { 
  Building2, ShieldCheck, UserCheck, Globe, Activity, Wallet, 
  ChevronDown, Sun, Moon, Bell, CheckCircle2, Lock
} from 'lucide-react';
import { ROLES } from '../services/demoData';

export default function Navbar({ 
  currentRole, 
  onRoleChange, 
  currentLang, 
  onLangChange, 
  darkMode, 
  onToggleDarkMode, 
  wallet, 
  onConnectWallet,
  onOpenHealth,
  notificationsCount,
  onToggleNotifications,
  activeTab,
  onTabChange
}) {
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const activeRoleObj = ROLES.find(r => r.id === currentRole) || ROLES[0];

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo & Tagline */}
        <div className="flex items-center space-x-4 cursor-pointer" onClick={() => onTabChange('home')}>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-emerald-600 to-teal-500 p-0.5 shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Building2 className="w-7 h-7 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-display text-2xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
                BHUSetu
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                PROTOTYPE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Blockchain & AI Enabled Unified Land Registry
            </p>
          </div>
        </div>

        {/* Primary Navigation Tabs */}
        <nav className="hidden lg:flex items-center space-x-1 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => onTabChange('home')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'home' ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Portal Home
          </button>
          <button
            onClick={() => onTabChange('passport')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'passport' ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Land Passport
          </button>
          <button
            onClick={() => onTabChange('gis')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'gis' ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            GIS Cadastral Map
          </button>
          <button
            onClick={() => onTabChange('docintel')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'docintel' ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Document OCR
          </button>
          <button
            onClick={() => onTabChange('disputes')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'disputes' ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Dispute Center
          </button>
          <button
            onClick={() => onTabChange('succession')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'succession' ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Succession Manager
          </button>
          <button
            onClick={() => onTabChange('command')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'command' ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20' : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Gov Command
          </button>
          <div className="w-px h-4 bg-slate-700" />
          <button
            id="nav-seller-tab"
            onClick={() => onTabChange('seller')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'seller' ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' : 'text-emerald-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            My Land
          </button>
          <button
            id="nav-buyer-tab"
            onClick={() => onTabChange('buyer')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'buyer' ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20' : 'text-teal-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Marketplace
          </button>
          <button
            id="nav-registrar-tab"
            onClick={() => onTabChange('registrar')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'registrar' ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20' : 'text-blue-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Registrar
          </button>
        </nav>

        {/* Right Header Actions */}
        <div className="flex items-center space-x-3">
          
          {/* Multi-Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700/60 hover:border-amber-500/50 transition-all text-xs font-medium text-slate-200"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-slate-400">Role:</span>
              <span className="font-bold text-amber-400">{activeRoleObj.badge}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {roleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl shadow-black/80 py-2 z-50">
                <div className="px-3 py-1.5 border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Select Active System Role
                </div>
                {ROLES.map(role => (
                  <button
                    key={role.id}
                    onClick={() => {
                      onRoleChange(role.id);
                      const tabMap = {
                        citizen: 'buyer',
                        owner: 'seller',
                        registrar: 'registrar',
                        surveyor: 'registrar',
                        verifier: 'registrar',
                        auditor: 'command',
                        admin: 'command'
                      };
                      if (tabMap[role.id]) {
                        onTabChange(tabMap[role.id]);
                      }
                      setRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 hover:bg-slate-800/80 flex items-center justify-between text-xs transition-colors ${
                      currentRole === role.id ? 'bg-amber-500/10 text-amber-400 font-semibold' : 'text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-medium">{role.name}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[170px]">{role.description}</div>
                    </div>
                    {currentRole === role.id && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs flex items-center space-x-1"
            >
              <Globe className="w-4 h-4 text-slate-400" />
              <span className="font-semibold text-slate-200">{currentLang.toUpperCase()}</span>
            </button>
            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-32 rounded-xl bg-slate-900 border border-slate-800 shadow-xl py-1 z-50">
                <button
                  onClick={() => { onLangChange('en'); setLangDropdownOpen(false); }}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                >
                  English (EN)
                </button>
                <button
                  onClick={() => { onLangChange('hi'); setLangDropdownOpen(false); }}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                >
                  Hindi (हिंदी)
                </button>
                <button
                  onClick={() => { onLangChange('mr'); setLangDropdownOpen(false); }}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                >
                  Marathi (मराठी)
                </button>
              </div>
            )}
          </div>

          {/* Notifications Button */}
          <button
            onClick={onToggleNotifications}
            className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-amber-400 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {notificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-crimson-600 text-white text-[9px] font-extrabold flex items-center justify-center bg-red-600">
                {notificationsCount}
              </span>
            )}
          </button>

          {/* System Health Status Button */}
          <button
            onClick={onOpenHealth}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-400 transition-colors flex items-center space-x-1 text-xs"
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline font-medium text-emerald-400">Health</span>
          </button>

          {/* Web3 Wallet Button */}
          <button
            onClick={onConnectWallet}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all"
          >
            <Wallet className="w-4 h-4 text-slate-950" />
            <span>{wallet ? `${wallet.address.substring(0, 6)}...${wallet.address.substring(38)}` : 'Connect Wallet'}</span>
          </button>

        </div>
      </div>
    </header>
  );
}
