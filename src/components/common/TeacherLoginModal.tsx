/**
 * @file TeacherLoginModal.tsx
 * بوابة الدخول المحمية للمدرس:
 * - في أول تشغيل (بدون كلمة مرور محفوظة) تتيح للمدرس تعيين كلمة مرور قوية خاصة به تُحفظ بصيغة مجزأة (SHA-256 + Salt).
 * - بعد الإعداد تطلب كلمة المرور مع حماية من التخمين المتكرر (إيقاف مؤقت بعد 5 محاولات خاطئة).
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { Lock, X, ShieldCheck, Eye, EyeOff, KeyRound } from 'lucide-react';

export const TeacherLoginModal: React.FC = () => {
  const {
    teacherLoginModalOpen,
    hasTeacherPasscodeConfigured,
    closeTeacherLoginModal,
    authenticateTeacher,
    setupInitialTeacherPasscode,
    showToast,
  } = useApp();

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!teacherLoginModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (!hasTeacherPasscodeConfigured) {
        if (passcode.trim() !== confirmPasscode.trim()) {
          showToast('كلمتا المرور غير متطابقتين، يرجى التأكد وإعادة المحاولة', 'error');
          return;
        }
        const ok = await setupInitialTeacherPasscode(passcode);
        if (ok) {
          setPasscode('');
          setConfirmPasscode('');
        }
      } else {
        const ok = await authenticateTeacher(passcode);
        if (ok) {
          setPasscode('');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-subtle)] shadow-2xl overflow-hidden text-right">
        {/* رأس النافذة */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              {hasTeacherPasscodeConfigured ? (
                <Lock className="w-4 h-4" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-black text-[var(--text-primary)]">
                {hasTeacherPasscodeConfigured
                  ? `${siteConfig.security.adminPortalLabel} – ${siteConfig.teacher.name}`
                  : 'إعداد كلمة مرور لوحة الإدارة (لأول مرة)'}
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                {hasTeacherPasscodeConfigured
                  ? 'منطقة محمية خاصة بإدارة المنصة فقط'
                  : 'اختر كلمة مرور قوية (6 أحرف على الأقل) لحماية لوحة المدرس'}
              </p>
            </div>
          </div>

          <button
            onClick={closeTeacherLoginModal}
            className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* النموذج */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-2">
              {hasTeacherPasscodeConfigured
                ? 'أدخل كلمة المرور الخاصة بالمدرس:'
                : 'كلمة المرور الجديدة للوحة الإدارة:'}
            </label>
            <div className="relative">
              <input
                type={showPasscode ? 'text' : 'password'}
                required
                autoFocus
                minLength={hasTeacherPasscodeConfigured ? 1 : 6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center font-mono text-lg font-black tracking-widest text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
              />
              <button
                type="button"
                onClick={() => setShowPasscode(!showPasscode)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1"
              >
                {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!hasTeacherPasscodeConfigured && (
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-2">
                تأكيد كلمة المرور الجديدة:
              </label>
              <input
                type={showPasscode ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                className="w-full px-4 py-3 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center font-mono text-lg font-black tracking-widest text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm shadow-lg transition-transform active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
            style={{
              background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
            }}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {submitting
                ? 'جاري التحقق...'
                : hasTeacherPasscodeConfigured
                ? 'دخول لوحة التحكم'
                : 'حفظ كلمة المرور والدخول'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
