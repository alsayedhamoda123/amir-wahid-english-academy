/**
 * @file Toast.tsx
 * إشعار عائم للإجراءات والعمليات
 */

import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast } = useApp();

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 max-w-sm w-full animate-bounce-short">
      <div
        className={`flex items-center gap-3 p-4 rounded-xl shadow-2xl border text-sm ${
          toast.type === 'success'
            ? 'bg-emerald-950/90 text-emerald-100 border-emerald-800'
            : toast.type === 'error'
            ? 'bg-rose-950/90 text-rose-100 border-rose-800'
            : 'bg-slate-900/95 text-slate-100 border-slate-700'
        }`}
      >
        {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
        {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
        {toast.type === 'info' && <Info className="w-5 h-5 text-sky-400 shrink-0" />}
        <p className="font-medium leading-snug">{toast.message}</p>
      </div>
    </div>
  );
};
