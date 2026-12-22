/**
 * @file CourseCommerceSettings.tsx
 * إعدادات الكورس المتقدمة للمدرس:
 * - الخصم المؤقت بعدّاد تنازلي (Flash Sale)
 * - إدارة كوبونات الخصم (% أو مبلغ ثابت، حد استخدام، صلاحية، تفعيل/إيقاف)
 * - إهداء الكورس (توليد كود هدية HM-GIFT-XXXX ومشاركته على واتساب مباشرة)
 * - الفيديو التعريفي، ماذا سيتعلم الطالب، المتطلبات، الشهادة، مدة الوصول، ونظام فتح الدروس (Drip)
 */

import React, { useState } from 'react';
import { CourseWithSectionsAndLessons } from '../../types/studyall';
import { ActivationCode, CourseCoupon, CourseDripMode } from '../../types';
import { siteConfig } from '../../config/site';
import { getEffectiveCoursePrice, studyAllStorage } from '../../services/studyAllStorage';
import { storage } from '../../services/storage';
import {
  Award,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  Plus,
  Tag,
  Ticket,
  Trash2,
} from 'lucide-react';

interface CourseCommerceSettingsProps {
  bundle: CourseWithSectionsAndLessons;
  onUpdateCourse: (patch: Partial<CourseWithSectionsAndLessons['course']>) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const CourseCommerceSettings: React.FC<CourseCommerceSettingsProps> = ({
  bundle,
  onUpdateCourse,
  showToast,
}) => {
  const { course } = bundle;
  const priceInfo = getEffectiveCoursePrice(course);

  // إدارة الكوبونات
  const [coupons, setCoupons] = useState<CourseCoupon[]>(() =>
    studyAllStorage.getCouponsForCourse(course.id)
  );
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percent' | 'fixed'>('percent');
  const [couponValue, setCouponValue] = useState('20');
  const [couponMaxUses, setCouponMaxUses] = useState('50');
  const [couponExpiresAt, setCouponExpiresAt] = useState('');
  const [couponScopeAll, setCouponScopeAll] = useState(false);
  const [couponNote, setCouponNote] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // إهداء الكورس (Gift Voucher Code)
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [giftFromName, setGiftFromName] = useState(siteConfig.teacher.name);
  const [giftMessage, setGiftMessage] = useState('هدية مميزة لمساعدتك في التفوق الدراسي!');
  const [generatedGift, setGeneratedGift] = useState<ActivationCode | null>(null);

  const reloadCoupons = () => {
    setCoupons(studyAllStorage.getCouponsForCourse(course.id));
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = couponCode.trim().toUpperCase().replace(/\s+/g, '');
    if (!clean) {
      showToast('يرجى كتابة كود الكوبون مثل SAVE20', 'error');
      return;
    }
    const val = Number(couponValue);
    if (!Number.isFinite(val) || val <= 0) {
      showToast('قيمة الخصم يجب أن تكون أكبر من صفر', 'error');
      return;
    }

    studyAllStorage.saveCoupon({
      id: `coupon-${Date.now()}`,
      code: clean,
      courseId: couponScopeAll ? 'all' : course.id,
      type: couponType,
      value: couponType === 'percent' ? Math.min(100, Math.round(val)) : Math.round(val),
      maxUses: Math.max(0, Number(couponMaxUses) || 0),
      usedCount: 0,
      expiresAt: couponExpiresAt ? new Date(couponExpiresAt).toISOString() : undefined,
      isActive: true,
      note: couponNote.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setCouponCode('');
    setCouponNote('');
    reloadCoupons();
    showToast(`تم إنشاء كوبون الخصم ${clean} بنجاح`, 'success');
  };

  const handleToggleCoupon = (c: CourseCoupon) => {
    studyAllStorage.saveCoupon({ ...c, isActive: !c.isActive });
    reloadCoupons();
    showToast(c.isActive ? 'تم إيقاف الكوبون مؤقتاً' : 'تم تفعيل الكوبون', 'info');
  };

  const handleDeleteCoupon = (id: string) => {
    studyAllStorage.deleteCoupon(id);
    reloadCoupons();
    showToast('تم حذف الكوبون', 'info');
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast('تم النسخ بنجاح', 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('تعذر النسخ التلقائي', 'info');
    }
  };

  const handleGenerateGift = (e: React.FormEvent) => {
    e.preventDefault();
    const created = storage.generateActivationCodes({
      courseId: course.id,
      courseTitle: course.title,
      count: 1,
      assignedStudentName: recipientName.trim() || undefined,
      assignedStudentPhone: recipientPhone.trim() || undefined,
      isGift: true,
      giftFromName: giftFromName.trim() || siteConfig.teacher.name,
      giftMessage: giftMessage.trim() || undefined,
    })[0];
    setGeneratedGift(created);
    showToast(`تم توليد كود هدية الكورس: ${created.code}`, 'success');
  };

  const getGiftWhatsAppUrl = (gift: ActivationCode) => {
    const cleanPhone = (gift.assignedStudentPhone || '').replace(/[^0-9]/g, '');
    const waTarget = cleanPhone
      ? cleanPhone.startsWith('20')
        ? cleanPhone
        : cleanPhone.startsWith('0')
        ? `2${cleanPhone}`
        : cleanPhone
      : '';
    const msg = [
      `🎁 مبروك${gift.assignedStudentName ? ` يا ${gift.assignedStudentName}` : ''}!`,
      `وصلك كورس "${gift.courseTitle}" كهدية من ${gift.giftFromName || siteConfig.teacher.name}.`,
      gift.giftMessage ? `الرسالة: "${gift.giftMessage}"` : '',
      ``,
      `كود التفعيل الخاص بك: ${gift.code}`,
      `ادخل على المنصة واضغط "معي كود تفعيل" لفتح الكورس فوراً!`,
    ]
      .filter(Boolean)
      .join('\n');

    return waTarget
      ? `https://wa.me/${waTarget}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const toDatetimeLocal = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  return (
    <div className="space-y-6 pt-4 border-t border-[var(--border-subtle)]">
      {/* 1. الخصم المؤقت (Flash Sale) */}
      {!course.isFree && (
        <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-500" />
              <span>خصم لفترة محدودة (Flash Sale)</span>
            </h4>
            {priceInfo.isDiscountActive && (
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500 text-[11px] font-extrabold">
                الخصم مفعّل الآن (-{priceInfo.discountPercent}%) · السعر الحالي:{' '}
                {priceInfo.currentPrice} {siteConfig.payments.currencySymbol}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                سعر العرض المؤقت ({siteConfig.payments.currencySymbol})
              </label>
              <input
                type="number"
                min="0"
                value={course.discountPrice ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateCourse({
                    discountPrice: val === '' ? undefined : Math.max(0, Number(val) || 0),
                  });
                }}
                placeholder="اتركه فارغاً لإلغاء الخصم"
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                ينتهي الخصم في (تاريخ ووقت)
              </label>
              <input
                type="datetime-local"
                value={toDatetimeLocal(course.discountEndsAt)}
                onChange={(e) =>
                  onUpdateCourse({
                    discountEndsAt: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : undefined,
                  })
                }
                dir="ltr"
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                عنوان العرض (يظهر للطالب)
              </label>
              <input
                type="text"
                value={course.discountLabel || ''}
                onChange={(e) => onUpdateCourse({ discountLabel: e.target.value || undefined })}
                placeholder="مثال: عرض بداية الترم"
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. كوبونات الخصم */}
      {!course.isFree && (
        <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-4">
          <h4 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
            <Ticket className="w-4 h-4 text-[var(--color-primary)]" />
            <span>كوبونات الخصم ({coupons.length})</span>
          </h4>

          <form
            onSubmit={handleAddCoupon}
            className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 items-end"
          >
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                كود الكوبون
              </label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="SAVE20"
                dir="ltr"
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                النوع
              </label>
              <select
                value={couponType}
                onChange={(e) => setCouponType(e.target.value as 'percent' | 'fixed')}
                className="w-full px-2.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              >
                <option value="percent">نسبة %</option>
                <option value="fixed">مبلغ ({siteConfig.payments.currencySymbol})</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                القيمة
              </label>
              <input
                type="number"
                min="1"
                value={couponValue}
                onChange={(e) => setCouponValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                أقصى استخدام (0=مفتوح)
              </label>
              <input
                type="number"
                min="0"
                value={couponMaxUses}
                onChange={(e) => setCouponMaxUses(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة</span>
            </button>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                تاريخ الانتهاء (اختياري)
              </label>
              <input
                type="datetime-local"
                value={couponExpiresAt}
                onChange={(e) => setCouponExpiresAt(e.target.value)}
                dir="ltr"
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-[var(--text-muted)] mb-1">
                ملاحظة داخلية
              </label>
              <input
                type="text"
                value={couponNote}
                onChange={(e) => setCouponNote(e.target.value)}
                placeholder="مثال: كوبون للمتفوقين"
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
              />
            </div>
            <label className="sm:col-span-2 flex items-center gap-2 text-xs font-bold text-[var(--text-primary)] pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={couponScopeAll}
                onChange={(e) => setCouponScopeAll(e.target.checked)}
                className="accent-[var(--color-primary)]"
              />
              <span>صالح لكل الكورسات</span>
            </label>
          </form>

          {coupons.length > 0 && (
            <div className="space-y-2">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-[var(--color-primary)]">{c.code}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 font-bold text-[11px]">
                      {c.type === 'percent'
                        ? `${c.value}%`
                        : `${c.value} ${siteConfig.payments.currencySymbol}`}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {c.courseId === 'all' ? 'كل الكورسات' : 'هذا الكورس'} · الاستخدام: {c.usedCount}
                      {c.maxUses > 0 ? ` / ${c.maxUses}` : ' (مفتوح)'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(c.code, c.id)}
                      className="p-1.5 rounded-lg bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      title="نسخ الكود"
                    >
                      {copiedId === c.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleCoupon(c)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                        c.isActive
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-amber-500/15 text-amber-500'
                      }`}
                    >
                      {c.isActive ? 'مفعّل' : 'موقوف'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. إهداء الكورس (Gift Voucher) */}
      <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
            <Gift className="w-4 h-4 text-rose-500" />
            <span>إهداء الكورس لطالب (كود هدية خاص)</span>
          </h4>
          <label className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={course.allowGifting ?? true}
              onChange={(e) => onUpdateCourse({ allowGifting: e.target.checked })}
              className="accent-[var(--color-primary)]"
            />
            <span>إتاحة ميزة الإهداء في صفحة الكورس</span>
          </label>
        </div>

        <form onSubmit={handleGenerateGift} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="اسم الطالب المُهدى إليه (اختياري)"
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
          />
          <input
            type="tel"
            value={recipientPhone}
            onChange={(e) => setRecipientPhone(e.target.value)}
            placeholder="رقم واتساب المُهدى إليه (اختياري - يقفل الكود له)"
            dir="ltr"
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={giftFromName}
            onChange={(e) => setGiftFromName(e.target.value)}
            placeholder="اسم المُهدي (مثال: البشمهندس / ولي الأمر)"
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={giftMessage}
            onChange={(e) => setGiftMessage(e.target.value)}
            placeholder="رسالة الهدية..."
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
          />
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-2"
            >
              <Gift className="w-4 h-4" />
              <span>توليد كود هدية مجاني لهذا الكورس</span>
            </button>
          </div>
        </form>

        {generatedGift && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-rose-500 font-bold">تم توليد كود الهدية بنجاح:</div>
              <div className="font-mono font-black text-base text-[var(--text-primary)]" dir="ltr">
                {generatedGift.code}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(generatedGift.code, generatedGift.id)}
                className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ</span>
              </button>
              <a
                href={getGiftWhatsAppUrl(generatedGift)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--color-accent)' }}
              >
                <span>إرسال على واتساب</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* 4. المحتوى التسويقي والتعليمي والشهادة والوصول */}
      <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-4">
        <h4 className="text-sm font-black text-[var(--text-primary)] flex items-center gap-2">
          <Award className="w-4 h-4 text-[var(--color-primary)]" />
          <span>صفحة عرض الكورس والشهادة ونظام الوصول</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
              رابط فيديو تعريفي (YouTube)
            </label>
            <input
              type="text"
              value={course.videoPreviewUrl || ''}
              onChange={(e) => onUpdateCourse({ videoPreviewUrl: e.target.value || undefined })}
              dir="ltr"
              placeholder="https://youtu.be/..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
              مدة صلاحية الاشتراك (أيام، 0 = مدى الحياة)
            </label>
            <input
              type="number"
              min="0"
              value={course.accessDurationDays ?? 0}
              onChange={(e) =>
                onUpdateCourse({ accessDurationDays: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
              نظام إتاحة الدروس (Drip Content)
            </label>
            <select
              value={course.dripMode || 'all'}
              onChange={(e) => onUpdateCourse({ dripMode: e.target.value as CourseDripMode })}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            >
              <option value="all">كل الدروس متاحة فوراً</option>
              <option value="sequential">فتح متسلسل بعد إتمام السابق</option>
              <option value="days_after_enroll">جدولة زمنية بعد الاشتراك</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
              شارة مميزة على الكورس (اختياري)
            </label>
            <input
              type="text"
              value={course.featuredBadge || ''}
              onChange={(e) => onUpdateCourse({ featuredBadge: e.target.value || undefined })}
              placeholder="مثال: الأكثر مبيعاً / جديد"
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(course.certificateEnabled)}
                onChange={(e) => onUpdateCourse({ certificateEnabled: e.target.checked })}
                className="accent-[var(--color-primary)]"
              />
              <Clock className="w-3.5 h-3.5 text-[var(--color-primary)] hidden" />
              <span>تفعيل شهادة إتمام الكورس عند الانتهاء</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
              ماذا سيتعلم الطالب؟ (عنصر في كل سطر)
            </label>
            <textarea
              rows={4}
              value={(course.whatYouWillLearn || []).join('\n')}
              onChange={(e) =>
                onUpdateCourse({
                  whatYouWillLearn: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder={'إتقان مفردات الوحدات بالنطق الصحيح\nفهم قواعد المنهج وحل أسئلة النظام الجديد\nكتابة فقرات ومقالات احترافية'}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
              المتطلبات المسبقة (عنصر في كل سطر)
            </label>
            <textarea
              rows={4}
              value={(course.requirements || []).join('\n')}
              onChange={(e) =>
                onUpdateCourse({
                  requirements: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder={'حاسوب أو هاتف ذكي\nلا يشترط خبرة سابقة في اللغة الإنجليزية'}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
