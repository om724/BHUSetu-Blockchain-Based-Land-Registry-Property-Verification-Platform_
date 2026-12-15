import React from 'react';
import { Bell, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export default function NotificationsDrawer({ isOpen, onClose, notifications = [] }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 glass-panel p-6 shadow-2xl border-l border-slate-800 bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between">
      
      <div>
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-amber-400" />
            <h3 className="font-display text-base font-bold text-white">Fraud & Title Alert Center</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs overflow-y-auto max-h-[calc(100vh-160px)]">
          {notifications.map((n) => (
            <div 
              key={n.id} 
              className={`p-4 rounded-xl border space-y-1 ${
                n.type === 'ALERT' 
                  ? 'bg-red-500/10 border-red-500/30 text-red-300' 
                  : n.type === 'SUCCESS' 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-[11px] flex items-center space-x-1.5">
                  {n.type === 'ALERT' ? <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{n.title}</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">{n.time}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{n.message}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800 text-center text-[10px] text-slate-500">
        BHUSetu Real-Time Event Notifier Active
      </div>

    </div>
  );
}
