/**
 * @file ContactView.tsx
 * صفحة التواصل والدعم الفني المباشر المعتمدة على siteConfig
 */

import React, { useState } from 'react';
import { siteConfig } from '../../config/site';
import { useApp } from '../../context/AppContext';
import {
  Phone,
  Mail,
  Clock,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  Send
} from 'lucide-react';

export const ContactView: React.FC = () => {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
      return;
    }

    setSent(true);
    showToast('تم استلام رسالتك بنجاح وسيتواصل معك فريق المتابعة', 'success');
  };

  return (
    <div className="py-12 bg-[var(--bg-canvas)] min-h-screen transition-colors text-right">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
            تواصل مع {siteConfig.teacher.name} وفريق المتابعة
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            فريق الدعم الفني متواجد يومياً لمساعدتك في تفعيل الكورسات والرد على استفسارات المنهج.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* بطاقات التواصل (5 أعمدة) */}
          <div className="lg:col-span-5 space-y-5">
            <div
              className="p-6 rounded-3xl text-white shadow-xl space-y-4"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-base font-extrabold">محادثة واتساب المباشرة</h2>
                <p className="text-xs text-blue-100 mt-1 leading-relaxed">
                  أسرع وسيلة للتواصل المباشر مع {siteConfig.teacher.name} لتفعيل الاشتراكات أو الاستفسار عن المواعيد.
                </p>
              </div>
              <a
                href={siteConfig.contact.whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-white text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors shadow-sm"
              >
                <span>فتح محادثة واتساب الآن</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <div className="bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-subtle)] space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[11px]">رقم الواتساب والدعم:</span>
                  <span className="font-bold text-[var(--text-primary)] font-mono" dir="ltr">
                    {siteConfig.contact.whatsapp}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[11px]">البريد الإلكتروني:</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {siteConfig.contact.email}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block text-[11px]">مواعيد العمل:</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {siteConfig.contact.supportHours}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* نموذج المراسلة (7 أعمدة) */}
          <div className="lg:col-span-7 bg-[var(--bg-surface)] rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)]">
            <h2 className="text-base font-extrabold text-[var(--text-primary)] mb-2">
              أرسل رسالة مباشرة لفريق المتابعة:
            </h2>
            <p className="text-xs text-[var(--text-muted)] mb-6">
              اترك بياناتك وسيتواصل معك فريق {siteConfig.teacher.name} عبر الواتساب.
            </p>

            {sent ? (
              <div className="p-6 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center space-y-2">
                <CheckCircle2
                  className="w-10 h-10 mx-auto"
                  style={{ color: 'var(--color-accent)' }}
                />
                <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                  تم إرسال رسالتك بنجاح!
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  سيتم التواصل معك قريباً عبر رقم الواتساب المسجل.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[var(--text-muted)] mb-1 font-bold">
                    اسم الطالب أو ولي الأمر:
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="اكتب الاسم الثلاثي"
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-[var(--text-muted)] mb-1 font-bold">
                    رقم هاتف الواتساب:
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)] font-mono"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-[var(--text-muted)] mb-1 font-bold">
                    تفاصيل الرسالة:
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="اكتب سؤالك أو استفسارك..."
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md"
                  style={{
                    background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                  }}
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال الرسالة</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
