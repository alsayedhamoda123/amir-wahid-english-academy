/**
 * @file PaymentModal.tsx
 * بوابة اشتراك الطالب الذكية (بدون بيانات تجريبية أو أزرار وهمية):
 * 1. تفعيل فوري بكود الكورس الحقيقي (HM-XXXX-XXXX) أو دخول المشتركين برقم الهاتف.
 * 2. طلب كود تفعيل جديد عبر فودافون كاش / إنستاباي مع توليد رقم طلب خاص (#ORD-XXXXX) وإرساله لواتساب المدرس بضغطة زر.
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig } from '../../config/site';
import { storage } from '../../services/storage';
import {
  CouponValidationResult,
  getEffectiveCoursePrice,
  studyAllStorage,
} from '../../services/studyAllStorage';
import { PaymentMethod, PaymentRequest } from '../../types';
import {
  isValidPhoneNumber,
  normalizePhoneNumber,
  secureOrderNumber,
} from '../../lib/security';
import {
  X,
  Copy,
  Check,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Building,
  KeyRound,
  ExternalLink,
  PlayCircle,
  UserCheck,
  Ticket,
} from 'lucide-react';

export const PaymentModal: React.FC = () => {
  const {
    paymentModalOpen,
    paymentModalInitialTab,
    closePaymentModal,
    selectedCourseForPayment,
    courses,
    currentStudent,
    updateCurrentStudent,
    refreshPayments,
    refreshStudents,
    refreshCourses,
    refreshActivationCodes,
    showToast,
    navigateToCoursePlayer,
    navigateTo,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'code' | 'payment' | 'existing'>(paymentModalInitialTab);
  const [targetCourseId, setTargetCourseId] = useState<string>(selectedCourseForPayment?.id || '');

  // حقول تفعيل الكود الفوري
  const [codeInput, setCodeInput] = useState('');
  const [studentName, setStudentName] = useState(currentStudent?.name || '');
  const [studentPhone, setStudentPhone] = useState(currentStudent?.phone || '');
  const [parentPhone, setParentPhone] = useState(currentStudent?.parentPhone || '');
  const [studentGrade, setStudentGrade] = useState(selectedCourseForPayment?.grade || 'sec1');

  // حقول دخول طالب مشترك سابقاً (يتطلب رقم الهاتف + كود الطالب أو كود التفعيل)
  const [existingPhone, setExistingPhone] = useState('');
  const [existingCode, setExistingCode] = useState('');

  // حقول طلب كود عبر الدفع اليدوي
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('vodafone_cash');
  const [senderIdentifier, setSenderIdentifier] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<PaymentRequest | null>(null);

  useEffect(() => {
    if (paymentModalOpen) {
      setActiveTab(paymentModalInitialTab);
      setCreatedOrder(null);
      setCouponInput('');
      setAppliedCoupon(null);
      if (selectedCourseForPayment) {
        setTargetCourseId(selectedCourseForPayment.id);
        setStudentGrade(selectedCourseForPayment.grade);
      } else if (courses.length > 0) {
        const firstPaid = courses.find((c) => !c.isFree) || courses[0];
        setTargetCourseId(firstPaid.id);
        setStudentGrade(firstPaid.grade);
      }
      if (currentStudent) {
        setStudentName(currentStudent.name);
        setStudentPhone(currentStudent.phone);
        setParentPhone(currentStudent.parentPhone);
      }
    }
  }, [paymentModalOpen, paymentModalInitialTab, selectedCourseForPayment, courses, currentStudent]);

  if (!paymentModalOpen) return null;

  const targetCourse = courses.find((c) => c.id === targetCourseId) || selectedCourseForPayment || courses[0];
  const priceInfo = targetCourse
    ? getEffectiveCoursePrice(targetCourse)
    : { currentPrice: 0, isDiscountActive: false, discountPercent: 0 };
  const finalAmount =
    appliedCoupon?.valid && appliedCoupon.coupon ? appliedCoupon.finalPrice : priceInfo.currentPrice;
  const totalCouponSavings =
    appliedCoupon?.valid && appliedCoupon.coupon ? appliedCoupon.discountAmount : 0;

  const handleApplyCoupon = () => {
    if (!targetCourse) return;
    const res = studyAllStorage.validateCoupon(
      couponInput,
      targetCourse.id,
      priceInfo.currentPrice
    );
    setAppliedCoupon(res);
    if (res.valid) {
      showToast(
        `تم تطبيق الكوبون! وفّرت ${res.discountAmount} ${siteConfig.payments.currencySymbol}`,
        'success'
      );
    } else {
      showToast(res.error || 'كود الكوبون غير صالح', 'error');
    }
  };

  const currentPaymentInfo =
    paymentMethod === 'vodafone_cash'
      ? {
          title: 'فودافون كاش (Vodafone Cash)',
          target: siteConfig.payments.vodafoneCash.number,
          accountName: siteConfig.payments.vodafoneCash.accountName,
          instructions: siteConfig.payments.vodafoneCash.instructions,
          inputLabel: 'رقم محفظة فودافون كاش المحول منها',
          inputPlaceholder: '010XXXXXXXX',
        }
      : paymentMethod === 'instapay'
      ? {
          title: 'إنستاباي (InstaPay Egypt)',
          target: siteConfig.payments.instapay.identifier,
          accountName: siteConfig.payments.instapay.accountName,
          instructions: siteConfig.payments.instapay.instructions,
          inputLabel: 'عنوان InstaPay أو رقم الهاتف المحول منه',
          inputPlaceholder: 'username@instapay أو 010XXXXXXXX',
        }
      : {
          title: siteConfig.payments.bankTransfer.bankName,
          target: siteConfig.payments.bankTransfer.accountNumber,
          accountName: siteConfig.payments.bankTransfer.holderName,
          instructions: siteConfig.payments.bankTransfer.instructions,
          inputLabel: 'اسم المحول ورقم العملية البنكية',
          inputPlaceholder: 'اسم المودع',
        };

  const handleCopyTarget = () => {
    navigator.clipboard.writeText(currentPaymentInfo.target);
    setCopied(true);
    showToast('تم نسخ رقم التحويل بنجاح', 'info');
    setTimeout(() => setCopied(false), 2500);
  };

  // 1. معالجة التفعيل الفوري بالكود
  const handleRedeemCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim() || !studentName.trim() || !studentPhone.trim()) {
      showToast('يرجى إدخال كود التفعيل، واسمك الثلاثي، ورقم هاتفك', 'error');
      return;
    }

    const result = storage.redeemActivationCode({
      code: codeInput.trim(),
      studentName: studentName.trim(),
      studentPhone: studentPhone.trim(),
      parentPhone: parentPhone.trim() || studentPhone.trim(),
      grade: studentGrade,
    });

    if (!result.success || !result.student) {
      showToast(result.message, 'error');
      return;
    }

    updateCurrentStudent(result.student);
    refreshStudents();
    refreshCourses();
    refreshActivationCodes();
    showToast(result.message, 'success');
    closePaymentModal();

    if (result.courseId) {
      navigateToCoursePlayer(result.courseId);
    } else {
      navigateTo('student-dashboard');
    }
  };

  // 2. معالجة دخول مشترك سابق برقم الهاتف المسجل + كود الطالب أو كود التفعيل (حماية ضد انتحال الحساب)
  const handleExistingStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!existingPhone.trim() || !existingCode.trim()) {
      showToast('يرجى إدخال رقم هاتفك المسجل بالإضافة إلى كود الطالب أو كود التفعيل الخاص بك', 'error');
      return;
    }

    const result = storage.loginStudentWithVerification(existingPhone.trim(), existingCode.trim());
    if (!result.success || !result.student) {
      showToast(
        result.message || 'بيانات الدخول غير متطابقة. تأكد من رقم الهاتف وكود التفعيل.',
        'error'
      );
      return;
    }

    updateCurrentStudent(result.student);
    showToast(`أهلاً بعودتك يا ${result.student.name}! تم فتح كورساتك المشتركة`, 'success');
    setExistingCode('');
    closePaymentModal();
    navigateTo('student-dashboard');
  };

  // 3. معالجة طلب اشتراك وتوليد رقم طلب خاص للطالب (#ORD-XXXXXX)
  const handleRequestPaymentOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCourse) {
      showToast('لا يوجد كورس محدد للاشتراك حالياً', 'error');
      return;
    }

    const cleanPhone = normalizePhoneNumber(studentPhone);
    if (!studentName.trim() || studentName.trim().length < 3) {
      showToast('يرجى إدخال اسم الطالب الثلاثي بشكل صحيح', 'error');
      return;
    }
    if (!isValidPhoneNumber(cleanPhone)) {
      showToast('يرجى إدخال رقم واتساب صحيح (مثال: 01012345678)', 'error');
      return;
    }
    if (!senderIdentifier.trim() || senderIdentifier.trim().length < 5) {
      showToast('يرجى إدخال رقم المحفظة أو عنوان InstaPay المحول منه بشكل صحيح', 'error');
      return;
    }

    if (storage.hasPendingPaymentFor(cleanPhone, targetCourse.id)) {
      showToast('لديك طلب اشتراك معلق بالفعل لهذا الكورس، يرجى إرسال رقم الطلب السابق عبر واتساب أو انتظار المراجعة.', 'info');
      return;
    }

    const orderNum = secureOrderNumber();
    const activeCouponCode =
      appliedCoupon?.valid && appliedCoupon.coupon ? appliedCoupon.coupon.code : undefined;

    // إعادة التحقق الفوري من الكوبون قبل إنشاء الطلب
    const recheck = activeCouponCode
      ? studyAllStorage.validateCoupon(activeCouponCode, targetCourse.id, priceInfo.currentPrice)
      : null;
    const verifiedAmount =
      recheck && recheck.valid ? recheck.finalPrice : priceInfo.currentPrice;
    const verifiedCouponSavings = recheck && recheck.valid ? recheck.discountAmount : 0;

    const newPayment: PaymentRequest = {
      id: `pay-${Date.now()}-${orderNum}`,
      orderNumber: orderNum,
      studentId: currentStudent?.id || `student-${Date.now()}`,
      studentName: studentName.trim(),
      studentPhone: cleanPhone,
      courseId: targetCourse.id,
      courseTitle: targetCourse.title,
      amount: Math.max(0, verifiedAmount),
      originalAmount:
        verifiedCouponSavings > 0 || priceInfo.isDiscountActive
          ? targetCourse.price
          : undefined,
      discountAmount:
        verifiedCouponSavings +
          (priceInfo.isDiscountActive ? targetCourse.price - priceInfo.currentPrice : 0) ||
        undefined,
      couponCode: recheck?.valid ? activeCouponCode : undefined,
      paymentMethod,
      senderIdentifier: senderIdentifier.trim(),
      transactionReference: transactionRef.trim() || orderNum,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };

    // ملاحظة أمنية: يتم زيادة عداد الكوبون عند موافقة المدرس الفعلية فقط وليس عند تقديم طلب معلق
    storage.savePaymentRequest(newPayment);
    refreshPayments();
    setCreatedOrder(newPayment);
    showToast(`تم تسجيل طلبك برقم #${orderNum} بنجاح!`, 'success');
  };

  const getWhatsAppOrderUrl = (order: PaymentRequest) => {
    const cleanTeacherPhone = siteConfig.contact.whatsapp.replace(/[^0-9]/g, '');
    const methodLabel =
      order.paymentMethod === 'vodafone_cash'
        ? 'فودافون كاش'
        : order.paymentMethod === 'instapay'
        ? 'InstaPay'
        : 'تحويل بنكي';

    const message = [
      `السلام عليكم يا ${siteConfig.teacher.name}`,
      `أرغب في استلام كود تفعيل الاشتراك الخاص بي:`,
      `• رقم الطلب الخاص بي: #${order.orderNumber}`,
      `• اسم الطالب: ${order.studentName}`,
      `• رقم هاتف الطالب: ${order.studentPhone}`,
      `• الكورس المطلوب: ${order.courseTitle}`,
      order.couponCode ? `• كوبون الخصم المستخدم: ${order.couponCode}` : '',
      order.discountAmount
        ? `• إجمالي الخصم: ${order.discountAmount} ${siteConfig.payments.currencySymbol}`
        : '',
      `• المبلغ المحول: ${order.amount} ${siteConfig.payments.currencySymbol}`,
      `• وسيلة التحويل: ${methodLabel} (${order.senderIdentifier})`,
      order.transactionReference ? `• مرجع العملية: ${order.transactionReference}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${cleanTeacherPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-subtle)] shadow-2xl overflow-hidden text-right">
        {/* رأس النافذة */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
              بوابة تفعيل الكورسات واشتراك الطلاب
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              فعّل كود الكورس الخاص بك فوراً أو اطلب كود تفعيل جديد
            </p>
          </div>
          <button
            onClick={closePaymentModal}
            className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* شريط التبويبات الثلاثة */}
        {!createdOrder && (
          <div className="grid grid-cols-3 gap-1.5 p-2 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`py-2.5 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'code'
                  ? 'text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              style={
                activeTab === 'code'
                  ? { background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))` }
                  : undefined
              }
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>معي كود تفعيل</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('payment')}
              className={`py-2.5 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'payment'
                  ? 'text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              style={
                activeTab === 'payment'
                  ? { background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))` }
                  : undefined
              }
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>طلب كود اشتراك</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('existing')}
              className={`py-2.5 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'existing'
                  ? 'text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              style={
                activeTab === 'existing'
                  ? { background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))` }
                  : undefined
              }
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>مشترك سابقاً</span>
            </button>
          </div>
        )}

        {/* التبويب الأول: التفعيل الفوري بالكود */}
        {activeTab === 'code' && !createdOrder && (
          <form onSubmit={handleRedeemCode} className="p-5 sm:p-6 space-y-4">
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2">
              <label className="block text-xs font-extrabold text-[var(--text-primary)]">
                أدخل كود التفعيل المرسل لك من {siteConfig.teacher.name}:
              </label>

              <input
                type="text"
                required
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="HM-2026-XXXXXX"
                dir="ltr"
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-surface)] border-2 border-[var(--color-primary)]/50 focus:border-[var(--color-primary)] text-center font-mono text-base sm:text-lg font-black tracking-wider text-[var(--text-primary)] focus:outline-none"
              />
              <p className="text-[11px] text-[var(--text-muted)]">
                يرتبط الكود تلقائياً برقم هاتفك واسمك ليفتح لك جميع محاضرات الكورس وامتحاناته فوراً.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  اسم الطالب الثلاثي
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="اكتب اسمك الثلاثي"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  رقم هاتف الطالب
                </label>
                <input
                  type="tel"
                  required
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  رقم هاتف ولي الأمر (لمتابعة الدرجات)
                </label>
                <input
                  type="tel"
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value)}
                  placeholder="01XXXXXXXXX (اختياري)"
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">
                  الصف الدراسي
                </label>
                <select
                  value={studentGrade}
                  onChange={(e) => setStudentGrade(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-bold focus:outline-none focus:border-[var(--color-primary)]"
                >
                  {siteConfig.grades
                    .filter((g) => g.id !== 'all')
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--color-accent)' }}
            >
              <PlayCircle className="w-5 h-5" />
              <span>تفعيل الكود وفتح الكورس فوراً</span>
            </button>
          </form>
        )}

        {/* التبويب الثاني: طلب كود جديد عبر فودافون كاش / إنستاباي + رقم طلب خاص */}
        {activeTab === 'payment' && !createdOrder && (
          <div className="p-5 sm:p-6">
            {courses.filter((c) => !c.isFree).length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  لا توجد كورسات مدفوعة مضافة حالياً
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  بمجرد قيام {siteConfig.teacher.name} بإضافة كورسات مدفوعة ستظهر هنا لطلب الاشتراك.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRequestPaymentOrder} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-muted)] mb-1.5">
                    الكورس المطلوب الاشتراك فيه:
                  </label>
                  <select
                    value={targetCourse?.id || ''}
                    onChange={(e) => {
                      setTargetCourseId(e.target.value);
                      setAppliedCoupon(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-primary)]"
                  >
                    {courses
                      .filter((c) => !c.isFree)
                      .map((c) => {
                        const eff = getEffectiveCoursePrice(c);
                        return (
                          <option key={c.id} value={c.id}>
                            {c.title} — ({eff.currentPrice} {siteConfig.payments.currencySymbol}
                            {eff.isDiscountActive ? ` · عرض -${eff.discountPercent}%` : ''})
                          </option>
                        );
                      })}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('vodafone_cash')}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      paymentMethod === 'vodafone_cash'
                        ? 'border-rose-500 bg-rose-500/10 text-rose-500 font-bold'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 mx-auto mb-1 text-rose-500" />
                    <span className="text-xs block">فودافون كاش</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('instapay')}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      paymentMethod === 'instapay'
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400 font-bold'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 mx-auto mb-1 text-indigo-500" />
                    <span className="text-xs block">InstaPay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-amber-500 bg-amber-500/10 text-amber-500 font-bold'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Building className="w-4 h-4 mx-auto mb-1 text-amber-500" />
                    <span className="text-xs block">تحويل بنكي</span>
                  </button>
                </div>

                {/* حقل كوبون الخصم */}
                <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2">
                  <label className="text-[11px] font-bold text-[var(--text-muted)] flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                    <span>معك كوبون خصم؟ (اختياري)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="SAVE20"
                      dir="ltr"
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 rounded-xl text-white text-xs font-extrabold shrink-0"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    >
                      تطبيق
                    </button>
                  </div>
                  {appliedCoupon?.valid && (
                    <div className="text-[11px] font-bold text-emerald-500">
                      ✓ تم تطبيق الكوبون {appliedCoupon.coupon?.code} — خصم{' '}
                      {appliedCoupon.discountAmount} {siteConfig.payments.currencySymbol}
                    </div>
                  )}
                  {appliedCoupon && !appliedCoupon.valid && appliedCoupon.error && (
                    <div className="text-[11px] font-bold text-rose-500">{appliedCoupon.error}</div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">قيمة الاشتراك المطلوبة:</span>
                    <div className="flex items-center gap-2">
                      {(priceInfo.isDiscountActive || totalCouponSavings > 0) && (
                        <span className="line-through font-mono text-[var(--text-muted)]">
                          {targetCourse?.price || 0} {siteConfig.payments.currencySymbol}
                        </span>
                      )}
                      <span className="font-black text-sm font-mono text-[var(--color-accent)]">
                        {finalAmount} {siteConfig.payments.currencySymbol}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div>
                      <span className="text-[11px] text-[var(--text-muted)] block">
                        حول إلى ({currentPaymentInfo.title}):
                      </span>
                      <span className="text-sm font-black text-[var(--text-primary)] font-mono select-all" dir="ltr">
                        {currentPaymentInfo.target}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyTarget}
                      className="px-3 py-1.5 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'تم النسخ' : 'نسخ الرقم'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                      اسم الطالب الثلاثي
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="اكتب اسم الطالب الثلاثي"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                      رقم واتساب الطالب (لاستلام الكود عليه)
                    </label>
                    <input
                      type="tel"
                      required
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                      {currentPaymentInfo.inputLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={senderIdentifier}
                      onChange={(e) => setSenderIdentifier(e.target.value)}
                      placeholder={currentPaymentInfo.inputPlaceholder}
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                      رقم العملية أو الملاحظات (اختياري)
                    </label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="مثال: تم التحويل الآن"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
                  style={{
                    background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                  }}
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>توليد رقم الطلب الخاص بي وإرسال للواتساب</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* شاشة نجاح توليد رقم الطلب الخاص بالطالب (#ORD-XXXXX) */}
        {createdOrder && (
          <div className="p-6 text-center space-y-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto text-white shadow-md"
              style={{ backgroundColor: 'var(--color-accent)' }}
            >
              <Check className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-[var(--color-primary)]">
                تم إصدار رقم الطلب الخاص بك بنجاح
              </span>
              <h4 className="text-xl font-black text-[var(--text-primary)] font-mono" dir="ltr">
                #{createdOrder.orderNumber}
              </h4>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                تم إرسال طلبك إلى لوحة تحكم {siteConfig.teacher.name}. اضغط على الزر بالأسفل لإرسال رقم الطلب على الواتساب واستلام كود التفعيل الخاص بك فوراً.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-right space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">اسم الطالب:</span>
                <span className="font-bold text-[var(--text-primary)]">{createdOrder.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">الكورس:</span>
                <span className="font-bold text-[var(--text-primary)]">{createdOrder.courseTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">رقم الهاتف المرتبط:</span>
                <span className="font-mono font-bold text-[var(--color-primary)]" dir="ltr">
                  {createdOrder.studentPhone}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={getWhatsAppOrderUrl(createdOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--color-accent)' }}
              >
                <span>إرسال رقم الطلب #{createdOrder.orderNumber} على واتساب البشمهندس</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setCreatedOrder(null);
                  setActiveTab('code');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--color-primary)]"
              >
                استلمت الكود؟ انتقل لصفحة إدخال الكود الآن
              </button>
            </div>
          </div>
        )}

        {/* التبويب الثالث: دخول مشترك سابق بالتحقق المزدوج (الهاتف + الكود) */}
        {activeTab === 'existing' && !createdOrder && (
          <form onSubmit={handleExistingStudentLogin} className="p-5 sm:p-6 space-y-4">
            <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
              <div>
                <label className="block text-xs font-extrabold text-[var(--text-primary)] mb-1.5">
                  رقم هاتفك المسجل:
                </label>
                <input
                  type="tel"
                  required
                  value={existingPhone}
                  onChange={(e) => setExistingPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  dir="ltr"
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center font-mono text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[var(--text-primary)] mb-1.5">
                  كود الطالب (STU-...) أو أحد أكواد التفعيل المفعلة:
                </label>
                <input
                  type="text"
                  required
                  value={existingCode}
                  onChange={(e) => setExistingCode(e.target.value.toUpperCase())}
                  placeholder="STU-XXXXXX أو HM-2026-XXXXXXXX"
                  dir="ltr"
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center font-mono text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <p className="text-[11px] text-[var(--text-muted)] pt-1 leading-relaxed">
                لأمان حسابك، يُطلب إدخال رقم الهاتف مع الكود لمنع أي شخص من فتح كورساتك بمجرد معرفة رقمك.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-2xl text-white font-extrabold text-sm shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
              style={{
                background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
              }}
            >
              <UserCheck className="w-5 h-5" />
              <span>التحقق وفتح كورساتي المشترك بها</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
