/**
 * @file FeatureFlagsAndDiagnosticsPanel.tsx
 * إدارة الوحدات والميزات (Feature Flags) + استيراد/تصدير Tenant Config بفرق التغييرات +
 * النسخ الاحتياطي الكامل والاستعادة الآمنة (بدون أسرار) + تشخيص التخزين + سجل العمليات (Audit Log).
 */

import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { siteConfig, updateSiteConfig, resetSiteConfig, FeatureFlags } from '../../config/site';
import { storage } from '../../services/storage';
import {
  SlidersHorizontal,
  Download,
  Upload,
  RotateCcw,
  HardDrive,
  Activity,
  Trash2,
  ShieldCheck,
  CloudOff,
  Check,
  AlertTriangle,
} from 'lucide-react';

const FLAG_META: Array<{ key: keyof FeatureFlags; label: string; desc: string }> = [
  { key: 'courses', label: 'وحدة الكورسات', desc: 'إظهار معرض الكورسات في التنقل والصفحة الرئيسية.' },
  { key: 'exams', label: 'وحدة الامتحانات', desc: 'إتاحة الاختبارات المنفصلة للطلاب داخل لوحتهم.' },
  { key: 'groups', label: 'المجموعات والفصول', desc: 'إدارة مجموعات السنتر وربط الطلاب والمواعيد.' },
  { key: 'announcements', label: 'الإعلانات والتنبيهات', desc: 'إرسال تنبيهات موجهة للطلاب أو المجموعات.' },
  { key: 'manualPayments', label: 'الدفع اليدوي والأكواد', desc: 'فودافون كاش وإنستاباي وتوليد أكواد التفعيل.' },
  { key: 'codingLab', label: 'مختبر النطق والقواعد', desc: 'إتاحة النطق الصوتي التفاعلي وبطاقة كلمة اليوم.' },
  { key: 'certificates', label: 'شارات وشهادات الإتمام', desc: 'إظهار ميزة الشهادات في بطاقات الكورسات.' },
  { key: 'themeSwitcher', label: 'مكتبة الثيمات للزوار', desc: 'السماح للطلاب بالتبديل بين الـ 100 ثيم.' },
  { key: 'analytics', label: 'التقارير والإحصائيات', desc: 'عرض بطاقات الأداء والنشاط في لوحة المدرس.' },
];

export const FeatureFlagsAndDiagnosticsPanel: React.FC = () => {
  const {
    featureFlags,
    refreshConfig,
    refreshCourses,
    refreshQuizzes,
    refreshStudents,
    refreshGroups,
    refreshAnnouncements,
    refreshPayments,
    refreshActivationCodes,
    showToast,
  } = useApp();

  const [auditRefreshTick, setAuditRefreshTick] = useState(0);
  const [backupPreview, setBackupPreview] = useState<ReturnType<typeof storage.previewBackup> | null>(null);
  const [configPreview, setConfigPreview] = useState<ReturnType<typeof storage.previewTenantConfigImport> | null>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const configInputRef = useRef<HTMLInputElement>(null);

  const diagnostics = useMemo(
    () => storage.getStorageDiagnostics(),
    [auditRefreshTick, featureFlags]
  );
  const auditEvents = useMemo(() => storage.getAuditLog(), [auditRefreshTick]);

  const usagePercent = Math.min(
    100,
    Math.round((diagnostics.totalBytes / diagnostics.quotaEstimateBytes) * 100)
  );

  const handleToggleFlag = (key: keyof FeatureFlags) => {
    const nextFlags = { ...siteConfig.featureFlags, [key]: !siteConfig.featureFlags[key] };
    updateSiteConfig({ featureFlags: nextFlags });
    storage.logAuditEvent(
      nextFlags[key] ? 'تفعيل وحدة' : 'إخفاء وحدة',
      'config',
      `${FLAG_META.find((m) => m.key === key)?.label || key}`,
      'teacher'
    );
    refreshConfig();
    setAuditRefreshTick((v) => v + 1);
    showToast('تم تحديث حالة الوحدة (لم تُحذف أي بيانات).', 'success');
  };

  const downloadJson = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportBackup = () => {
    const json = storage.exportData();
    downloadJson(json, `academy-backup-${new Date().toISOString().slice(0, 10)}.json`);
    setAuditRefreshTick((v) => v + 1);
    showToast('تم تصدير النسخة الاحتياطية بنجاح (بدون كلمة مرور الإدارة).', 'success');
  };

  const handleExportConfig = () => {
    const json = storage.exportTenantConfigJson();
    downloadJson(json, `tenant-config-${new Date().toISOString().slice(0, 10)}.json`);
    showToast('تم تصدير ملف إعدادات الهوية والميزات بنجاح.', 'success');
  };

  const handleBackupFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const preview = storage.previewBackup(String(reader.result || ''));
      setBackupPreview(preview);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmRestoreBackup = () => {
    if (!backupPreview?.valid || !backupPreview.payload) return;
    storage.restoreBackup(backupPreview.payload);
    setBackupPreview(null);
    refreshConfig();
    refreshCourses();
    refreshQuizzes();
    refreshStudents();
    refreshGroups();
    refreshAnnouncements();
    refreshPayments();
    refreshActivationCodes();
    setAuditRefreshTick((v) => v + 1);
    showToast('تمت استعادة النسخة الاحتياطية بالكامل!', 'success');
  };

  const handleConfigFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const preview = storage.previewTenantConfigImport(String(reader.result || ''));
      setConfigPreview(preview);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmApplyConfig = () => {
    if (!configPreview?.valid || !configPreview.config) return;
    storage.applyTenantConfigImport(configPreview.config);
    setConfigPreview(null);
    refreshConfig();
    setAuditRefreshTick((v) => v + 1);
    showToast('تم استيراد إعدادات الهوية والميزات بنجاح!', 'success');
  };

  const handleResetConfigOnly = () => {
    const currentHash = siteConfig.security.teacherPasscodeHash;
    resetSiteConfig();
    updateSiteConfig({
      security: {
        ...siteConfig.security,
        teacherPasscodeHash: currentHash,
      },
    });
    storage.logAuditEvent('إعادة ضبط الإعدادات', 'config', 'استعادة إعدادات الهوية الافتراضية مع حفظ كلمة المرور', 'teacher');
    refreshConfig();
    setAuditRefreshTick((v) => v + 1);
    showToast('تمت استعادة الإعدادات الافتراضية مع الاحتفاظ بكلمة مرور الإدارة.', 'info');
  };

  return (
    <div className="space-y-6 text-right">
      {/* Honest Offline / Local Storage Mode Banner */}
      <div
        className="th-card p-4 sm:p-5 flex items-start gap-3 border"
        style={{ borderColor: 'var(--th-warning)' }}
      >
        <CloudOff className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--th-warning)' }} />
        <div className="space-y-1 text-xs leading-relaxed">
          <div className="font-black text-[var(--th-text)] text-sm">
            وضع التشغيل الحالي: تخزين محلي في المتصفح (Offline / Local Mode)
          </div>
          <p className="text-[var(--th-text-muted)]">
            جميع البيانات (الكورسات، الطلاب، الأكواد، الثيمات، الإعلانات) محفوظة محلياً داخل هذا المتصفح لتعمل بسرعة وبدون إنترنت. عند النشر للطلاب على عدة أجهزة، يلزم ربط خادم وقاعدة بيانات (مثل Cloudflare Workers + D1 أو Firebase) لتفعيل المزامنة وحماية الفيديوهات من جهة الخادم.
          </p>
        </div>
      </div>

      {/* Feature Flags / Module Registry */}
      <div className="th-card p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-lg font-black text-[var(--th-text)] flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[var(--th-primary)]" />
            <span>سجل الوحدات والميزات (Feature Flags)</span>
          </h3>
          <p className="text-xs text-[var(--th-text-muted)] mt-0.5">
            أظهر أو أخفِ أي وحدة من المنصة فوراً دون حذف أي بيانات محفوظة.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {FLAG_META.map((item) => {
            const enabled = Boolean(featureFlags[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleToggleFlag(item.key)}
                className="th-surface-variant p-3.5 text-right flex items-start justify-between gap-3 hover:border-[var(--th-primary)] transition-colors"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-black text-[var(--th-text)]">{item.label}</div>
                  <div className="text-[11px] text-[var(--th-text-muted)] leading-snug">
                    {item.desc}
                  </div>
                </div>
                <span
                  className="w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center"
                  style={{
                    backgroundColor: enabled ? 'var(--th-success)' : 'var(--th-outline)',
                    justifyContent: enabled ? 'flex-start' : 'flex-end',
                  }}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow block" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Backup & Restore + Tenant Config */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Full Backup */}
        <div className="th-card p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-black text-[var(--th-text)] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" style={{ color: 'var(--th-success)' }} />
              <span>النسخ الاحتياطي الكامل (Backup &amp; Restore)</span>
            </h3>
            <p className="text-xs text-[var(--th-text-muted)]">
              يتم تصدير جميع الكورسات والامتحانات والطلاب والأكواد والمجموعات مع استبعاد كلمة مرور الإدارة لحمايتك.
            </p>
          </div>

          <input
            ref={backupInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleBackupFileSelected}
            className="hidden"
          />

          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={handleExportBackup} className="th-btn-primary text-xs px-4">
              <Download className="w-4 h-4" />
              <span>تصدير نسخة كاملة</span>
            </button>
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="th-btn-outline text-xs px-4"
            >
              <Upload className="w-4 h-4" />
              <span>استعادة من ملف JSON</span>
            </button>
          </div>

          {backupPreview && (
            <div className="th-surface-variant p-4 space-y-3 text-xs">
              {!backupPreview.valid ? (
                <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--th-error)' }}>
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{backupPreview.error}</span>
                </div>
              ) : (
                <>
                  <div className="font-black text-[var(--th-text)]">
                    معاينة النسخة قبل الاستعادة (إصدار {backupPreview.summary?.schemaVersion})
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-[var(--th-text-muted)]">
                    <span>كورسات: {backupPreview.summary?.courses}</span>
                    <span>امتحانات: {backupPreview.summary?.quizzes}</span>
                    <span>طلاب: {backupPreview.summary?.students}</span>
                    <span>مجموعات: {backupPreview.summary?.groups}</span>
                    <span>طلبات: {backupPreview.summary?.payments}</span>
                    <span>أكواد: {backupPreview.summary?.codes}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmRestoreBackup}
                      className="th-btn-primary text-xs px-4"
                    >
                      <Check className="w-4 h-4" />
                      <span>تأكيد الاستعادة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBackupPreview(null)}
                      className="th-btn-outline text-xs px-3"
                    >
                      إلغاء
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Tenant Config Export / Import / Reset */}
        <div className="th-card p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-black text-[var(--th-text)] flex items-center gap-2">
              <Download className="w-5 h-5 text-[var(--th-primary)]" />
              <span>إعدادات المنصة والهوية (Tenant Config)</span>
            </h3>
            <p className="text-xs text-[var(--th-text-muted)]">
              صدّر أو استورد إعدادات الهوية والثيم والميزات مع معاينة الفروقات قبل التطبيق.
            </p>
          </div>

          <input
            ref={configInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleConfigFileSelected}
            className="hidden"
          />

          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={handleExportConfig} className="th-btn-secondary text-xs px-4">
              <Download className="w-4 h-4" />
              <span>تصدير Config</span>
            </button>
            <button
              type="button"
              onClick={() => configInputRef.current?.click()}
              className="th-btn-outline text-xs px-4"
            >
              <Upload className="w-4 h-4" />
              <span>استيراد Config</span>
            </button>
            <button type="button" onClick={handleResetConfigOnly} className="th-btn-outline text-xs px-4">
              <RotateCcw className="w-4 h-4" />
              <span>إعادة الضبط</span>
            </button>
          </div>

          {configPreview && (
            <div className="th-surface-variant p-4 space-y-3 text-xs">
              {!configPreview.valid ? (
                <div className="font-bold" style={{ color: 'var(--th-error)' }}>
                  {configPreview.error}
                </div>
              ) : (
                <>
                  <div className="font-black text-[var(--th-text)]">
                    معاينة التغييرات ({configPreview.diffs?.length || 0} تغيير)
                  </div>
                  {configPreview.diffs && configPreview.diffs.length > 0 && (
                    <div className="space-y-1.5 max-h-28 overflow-y-auto">
                      {configPreview.diffs.map((d) => (
                        <div key={d.key} className="text-[11px] flex flex-wrap gap-1.5">
                          <span className="font-bold text-[var(--th-text)]">{d.key}:</span>
                          <span className="line-through text-[var(--th-text-muted)]">{d.before}</span>
                          <span>←</span>
                          <span className="font-bold text-[var(--th-primary)]">{d.after}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmApplyConfig}
                      className="th-btn-primary text-xs px-4"
                    >
                      <Check className="w-4 h-4" />
                      <span>تطبيق الإعدادات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfigPreview(null)}
                      className="th-btn-outline text-xs px-3"
                    >
                      إلغاء
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Storage Diagnostics */}
      <div className="th-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-black text-[var(--th-text)] flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-[var(--th-primary)]" />
            <span>تشخيص النظام والتخزين (Diagnostics)</span>
          </h3>
          <span className="text-xs font-mono font-bold text-[var(--th-text-muted)]">
            Schema v{diagnostics.schemaVersion}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[var(--th-text-muted)]">استهلاك مساحة المتصفح التقديرية</span>
            <span className="font-mono text-[var(--th-text)]">
              {(diagnostics.totalBytes / 1024).toFixed(1)} KB / 5,120 KB ({usagePercent}%)
            </span>
          </div>
          <div className="th-progress-track">
            <div className="th-progress-fill" style={{ width: `${Math.max(2, usagePercent)}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 text-center">
          {[
            { label: 'كورسات', val: diagnostics.records.courses },
            { label: 'امتحانات', val: diagnostics.records.quizzes },
            { label: 'طلاب', val: diagnostics.records.students },
            { label: 'مجموعات', val: diagnostics.records.groups },
            { label: 'طلبات', val: diagnostics.records.payments },
            { label: 'أكواد', val: diagnostics.records.codes },
            { label: 'إعلانات', val: diagnostics.records.announcements },
            { label: 'ثيمات مخصصة', val: diagnostics.records.customThemes },
            { label: 'سجل عمليات', val: diagnostics.records.auditEvents },
            { label: 'مفاتيح', val: diagnostics.keysCount },
          ].map((stat) => (
            <div key={stat.label} className="th-surface-variant p-2.5">
              <div className="text-base font-black font-mono text-[var(--th-text)]">{stat.val}</div>
              <div className="text-[10px] font-bold text-[var(--th-text-muted)]">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Audit / Activity Log */}
      <div className="th-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-black text-[var(--th-text)] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[var(--th-secondary)]" />
            <span>سجل العمليات والنشاط ({auditEvents.length})</span>
          </h3>
          {auditEvents.length > 0 && (
            <button
              type="button"
              onClick={() => {
                storage.clearAuditLog();
                setAuditRefreshTick((v) => v + 1);
                showToast('تم مسح سجل العمليات.', 'info');
              }}
              className="text-xs font-bold text-[var(--th-error)] hover:underline inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح السجل</span>
            </button>
          )}
        </div>

        {auditEvents.length === 0 ? (
          <div className="text-center py-6 text-xs text-[var(--th-text-muted)]">
            لا توجد عمليات مسجلة بعد.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-xs text-right min-w-[460px]">
              <thead>
                <tr className="border-b border-[var(--th-outline)] text-[var(--th-text-muted)]">
                  <th className="py-2 px-2 font-bold">العملية</th>
                  <th className="py-2 px-2 font-bold">التفاصيل</th>
                  <th className="py-2 px-2 font-bold">بواسطة</th>
                  <th className="py-2 px-2 font-bold">الوقت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--th-outline)]">
                {auditEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 px-2 font-extrabold text-[var(--th-text)] whitespace-nowrap">
                      {ev.action}
                    </td>
                    <td className="py-2.5 px-2 text-[var(--th-text-muted)]">{ev.summary}</td>
                    <td className="py-2.5 px-2 font-mono text-[var(--th-primary)]">{ev.actor}</td>
                    <td className="py-2.5 px-2 font-mono text-[var(--th-text-muted)] whitespace-nowrap">
                      {new Date(ev.createdAt).toLocaleString('ar-EG')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
