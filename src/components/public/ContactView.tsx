/**
 * @file ContactView.tsx
 * صفحة التواصل والدعم الفني المباشر الموحدة بمتغيرات Ustaz Design System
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
  Send,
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
    <div className="relative overflow-hidden py-8 sm:py-12 pb-24 lg:pb-16 min-h-screen text-right">
      <div
        aria-hidden="true"
        className="ambient-orb-b absolute -top-20 right-[8%] w-64 h-64 rounded-full blur-[110px] opacity-20 pointer-events-none"
        style={{ background: 'var(--th-primary)' }}
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <h1 className="hero-headline text-2xl sm:text-4xl font-extrabold text-[var(--th-text)] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2">
            <span>تواصل مع</span>
            <span className="hero-name-highlight">{siteConfig.teacher.shortName}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--th-text-muted)] leading-relaxed">
            فريق الدعم الفني متواجد يومياً لمساعدتك في تفعيل الكورسات والرد على استفسارات المنهج.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* بطاقات التواصل */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <div
              className="relative overflow-hidden p-6 space-y-4"
              style={{
                background: 'var(--th-gradient-brand)',
                color: 'var(--th-on-primary)',
                borderRadius: 'var(--th-radius-lg)',
                boxShadow: 'var(--th-shadow)',
              }}
            >
              <div className="w-12 h-12 rounded-2xl bg-black/15 flex items-center justify-center">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-black">محادثة واتساب المباشرة</h2>
                <p className="text-xs opacity-90 mt-1 leading-relaxed">
                  أسرع وسيلة للتواصل المباشر مع {siteConfig.teacher.name} لتفعيل الاشتراكات أو الاستفسار عن المواعيد.
                </p>
              </div>
              <a
                href={siteConfig.contact.whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 font-black text-xs flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--th-on-primary)',
                  color: 'var(--th-primary)',
                  borderRadius: 'var(--th-radius-btn)',
                }}
              >
                <span>فتح محادثة واتساب الآن</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <div className="th-card p-5 sm:p-6 space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--th-primary-container)',
                    color: 'var(--th-primary)',
                  }}
                >
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[var(--th-text-muted)] block text-[11px]">رقم الواتساب والدعم</span>
                  <span className="font-black text-[var(--th-text)] font-mono" dir="ltr">
                    {siteConfig.contact.whatsapp}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--th-primary-container)',
                    color: 'var(--th-primary)',
                  }}
                >
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[var(--th-text-muted)] block text-[11px]">البريد الإلكتروني</span>
                  <span className="font-bold text-[var(--th-text)] break-all">
                    {siteConfig.contact.email}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--th-primary-container)',
                    color: 'var(--th-primary)',
                  }}
                >
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[var(--th-text-muted)] block text-[11px]">مواعيد العمل</span>
                  <span className="font-bold text-[var(--th-text)]">
                    {siteConfig.contact.supportHours}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* نموذج المراسلة */}
          <div className="lg:col-span-7 th-card p-6 sm:p-8 min-w-0">
            <h2 className="text-base sm:text-lg font-black text-[var(--th-text)] mb-1">
              أرسل رسالة مباشرة لفريق المتابعة
            </h2>
            <p className="text-xs text-[var(--th-text-muted)] mb-6">
              اترك بياناتك وسيتواصل معك فريق {siteConfig.teacher.name} عبر الواتساب.
            </p>

            {sent ? (
              <div className="p-6 th-surface-variant text-center space-y-2">
                <CheckCircle2
                  className="w-10 h-10 mx-auto"
                  style={{ color: 'var(--th-success)' }}
                />
                <h3 className="text-sm font-black text-[var(--th-text)]">
                  تم إرسال رسالتك بنجاح!
                </h3>
                <p className="text-xs text-[var(--th-text-muted)]">
                  سيتم التواصل معك قريباً عبر رقم الواتساب المسجل.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[var(--th-text-muted)] mb-1.5 font-bold">
                    اسم الطالب أو ولي الأمر
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="اكتب الاسم الثلاثي"
                    className="th-input text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[var(--th-text-muted)] mb-1.5 font-bold">
                    رقم هاتف الواتساب
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="th-input font-mono text-xs sm:text-sm"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-[var(--th-text-muted)] mb-1.5 font-bold">
                    تفاصيل الرسالة
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="اكتب سؤالك أو استفسارك..."
                    className="th-input text-xs sm:text-sm resize-y"
                  />
                </div>

                <button type="submit" className="th-btn-primary w-full text-xs sm:text-sm py-3.5">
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
