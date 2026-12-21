/**
 * @file GroupsAndAnnouncementsPanel.tsx
 * إدارة المجموعات/الفصول الدراسية + الإعلانات الموجهة (لكل الطلاب، صف، كورس، أو مجموعة محددة)
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { storage } from '../../services/storage';
import { siteConfig } from '../../config/site';
import { StudentGroup, Announcement } from '../../types';
import {
  Users,
  Plus,
  Trash2,
  Bell,
  CalendarClock,
  Check,
  Send,
  AlertCircle,
} from 'lucide-react';

export const GroupsAndAnnouncementsPanel: React.FC = () => {
  const {
    students,
    courses,
    groups,
    refreshGroups,
    announcements,
    refreshAnnouncements,
    showToast,
  } = useApp();

  // Groups state
  const [groupName, setGroupName] = useState('');
  const [groupGrade, setGroupGrade] = useState('sec1');
  const [groupSchedule, setGroupSchedule] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  // Announcement state
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'urgent'>('normal');
  const [annTargetType, setAnnTargetType] = useState<'all' | 'grade' | 'course' | 'group'>('all');
  const [annTargetGrade, setAnnTargetGrade] = useState('sec1');
  const [annTargetCourseId, setAnnTargetCourseId] = useState('');
  const [annTargetGroupId, setAnnTargetGroupId] = useState('');

  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      showToast('يرجى كتابة اسم المجموعة الدراسية.', 'error');
      return;
    }
    const group: StudentGroup = {
      id: editingGroupId || `grp-${Date.now()}`,
      name: groupName.trim(),
      grade: groupGrade,
      schedule: groupSchedule.trim() || undefined,
      description: groupDesc.trim() || undefined,
      studentIds: selectedStudentIds,
      courseIds: selectedCourseIds,
      createdAt: new Date().toISOString(),
    };
    storage.saveGroup(group);
    refreshGroups();
    setGroupName('');
    setGroupSchedule('');
    setGroupDesc('');
    setEditingGroupId(null);
    setSelectedStudentIds([]);
    setSelectedCourseIds([]);
    showToast('تم حفظ المجموعة الدراسية بنجاح!', 'success');
  };

  const handleEditGroup = (g: StudentGroup) => {
    setEditingGroupId(g.id);
    setGroupName(g.name);
    setGroupGrade(g.grade);
    setGroupSchedule(g.schedule || '');
    setGroupDesc(g.description || '');
    setSelectedStudentIds(g.studentIds || []);
    setSelectedCourseIds(g.courseIds || []);
  };

  const handleDeleteGroup = (id: string) => {
    storage.deleteGroup(id);
    refreshGroups();
    showToast('تم حذف المجموعة.', 'info');
  };

  const toggleStudentInGroup = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleCourseInGroup = (id: string) => {
    setSelectedCourseIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) {
      showToast('يرجى كتابة عنوان ونص الإعلان.', 'error');
      return;
    }
    const ann: Announcement = {
      id: `ann-${Date.now()}`,
      title: annTitle.trim(),
      content: annContent.trim(),
      priority: annPriority,
      targetGrade: annTargetType === 'grade' ? annTargetGrade : 'all',
      targetCourseId: annTargetType === 'course' && annTargetCourseId ? annTargetCourseId : undefined,
      targetGroupId: annTargetType === 'group' && annTargetGroupId ? annTargetGroupId : undefined,
      createdAt: new Date().toISOString(),
    };
    storage.saveAnnouncement(ann);
    refreshAnnouncements();
    setAnnTitle('');
    setAnnContent('');
    setAnnPriority('normal');
    showToast('تم نشر الإعلان للطلاب بنجاح!', 'success');
  };

  const handleDeleteAnnouncement = (id: string) => {
    storage.deleteAnnouncement(id);
    refreshAnnouncements();
    showToast('تم حذف الإعلان.', 'info');
  };

  const getTargetLabel = (ann: Announcement) => {
    if (ann.targetGroupId) {
      const grp = groups.find((g) => g.id === ann.targetGroupId);
      return `مجموعة: ${grp?.name || ann.targetGroupId}`;
    }
    if (ann.targetCourseId) {
      const crs = courses.find((c) => c.id === ann.targetCourseId);
      return `كورس: ${crs?.title || ann.targetCourseId}`;
    }
    if (ann.targetGrade && ann.targetGrade !== 'all') {
      const gr = siteConfig.grades.find((g) => g.id === ann.targetGrade);
      return `صف: ${gr?.shortTitle || ann.targetGrade}`;
    }
    return 'جميع الطلاب';
  };

  return (
    <div className="space-y-6 text-right">
      {/* Section 1: Student Groups */}
      <div className="th-card p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-[var(--th-text)] flex items-center gap-2">
              <Users className="w-5 h-5 text-[var(--th-primary)]" />
              <span>المجموعات والفصول الدراسية ({groups.length})</span>
            </h3>
            <p className="text-xs text-[var(--th-text-muted)] mt-0.5">
              نظّم طلابك في مجموعات حسب السنتر أو المواعيد وربطهم بكورسات وإعلانات مخصصة.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveGroup} className="grid grid-cols-1 md:grid-cols-2 gap-3.5 th-surface-variant p-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--th-text)]">اسم المجموعة</label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="مثال: مجموعة السبت والثلاثاء - 4 عصراً"
              className="th-input text-xs sm:text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--th-text)]">الصف / المرحلة</label>
            <select
              value={groupGrade}
              onChange={(e) => setGroupGrade(e.target.value)}
              className="th-input text-xs sm:text-sm"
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

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--th-text)]">المواعيد (اختياري)</label>
            <input
              type="text"
              value={groupSchedule}
              onChange={(e) => setGroupSchedule(e.target.value)}
              placeholder="مثال: السبت والثلاثاء 5:00 م"
              className="th-input text-xs sm:text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--th-text)]">ملاحظة / وصف (اختياري)</label>
            <input
              type="text"
              value={groupDesc}
              onChange={(e) => setGroupDesc(e.target.value)}
              placeholder="تفاصيل المكان أو رابط الحصة..."
              className="th-input text-xs sm:text-sm"
            />
          </div>

          {/* Assign Students */}
          {students.length > 0 && (
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-[var(--th-text)]">
                إضافة طلاب للمجموعة ({selectedStudentIds.length} محدد)
              </label>
              <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto">
                {students.map((s) => {
                  const picked = selectedStudentIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleStudentInGroup(s.id)}
                      className={`th-chip ${picked ? 'th-chip-active' : ''}`}
                    >
                      {picked && <Check className="w-3 h-3" />}
                      <span>{s.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Assign Courses */}
          {courses.length > 0 && (
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold text-[var(--th-text)]">
                الكورسات المرتبطة بالمجموعة ({selectedCourseIds.length} محدد)
              </label>
              <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
                {courses.map((c) => {
                  const picked = selectedCourseIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCourseInGroup(c.id)}
                      className={`th-chip ${picked ? 'th-chip-active' : ''}`}
                    >
                      {picked && <Check className="w-3 h-3" />}
                      <span className="truncate max-w-[180px]">{c.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="md:col-span-2 flex items-center gap-2 pt-1">
            <button type="submit" className="th-btn-primary text-xs px-5">
              <Plus className="w-4 h-4" />
              <span>{editingGroupId ? 'تحديث المجموعة' : 'إنشاء المجموعة'}</span>
            </button>
            {editingGroupId && (
              <button
                type="button"
                onClick={() => {
                  setEditingGroupId(null);
                  setGroupName('');
                  setGroupSchedule('');
                  setGroupDesc('');
                  setSelectedStudentIds([]);
                  setSelectedCourseIds([]);
                }}
                className="th-btn-outline text-xs"
              >
                إلغاء التعديل
              </button>
            )}
          </div>
        </form>

        {/* Groups List */}
        {groups.length === 0 ? (
          <div className="text-center py-8 text-xs text-[var(--th-text-muted)]">
            لم يتم إنشاء أي مجموعات دراسية بعد.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {groups.map((g) => (
              <div key={g.id} className="th-surface-variant p-4 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-black text-sm text-[var(--th-text)]">{g.name}</h4>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditGroup(g)}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-[var(--th-outline)] text-[var(--th-text)] hover:border-[var(--th-primary)]"
                      >
                        تعديل
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(g.id)}
                        className="p-1.5 rounded-lg text-[var(--th-error)] hover:bg-black/10"
                        aria-label="حذف المجموعة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {g.schedule && (
                    <div className="text-[11px] text-[var(--th-primary)] font-bold inline-flex items-center gap-1">
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>{g.schedule}</span>
                    </div>
                  )}
                  {g.description && (
                    <p className="text-xs text-[var(--th-text-muted)]">{g.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold text-[var(--th-text-muted)] pt-2 border-t border-[var(--th-outline)]">
                  <span className="font-mono">{g.studentIds.length} طالب</span>
                  <span>·</span>
                  <span className="font-mono">{g.courseIds.length} كورس</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Targeted Announcements */}
      <div className="th-card p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-lg font-black text-[var(--th-text)] flex items-center gap-2">
            <Bell className="w-5 h-5 text-[var(--th-secondary)]" />
            <span>الإعلانات والتنبيهات الموجهة ({announcements.length})</span>
          </h3>
          <p className="text-xs text-[var(--th-text-muted)] mt-0.5">
            أرسل إعلاناً لكل الطلاب أو وجّهه لصف معين أو مشتركى كورس محدد أو مجموعة دراسية فقط.
          </p>
        </div>

        <form onSubmit={handlePublishAnnouncement} className="th-surface-variant p-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="عنوان الإعلان (مثال: موعد مراجعة الوحدة الثانية)"
              className="th-input text-xs sm:text-sm"
            />
            <select
              value={annPriority}
              onChange={(e) => setAnnPriority(e.target.value as 'normal' | 'urgent')}
              className="th-input text-xs sm:text-sm font-bold"
            >
              <option value="normal">أولوية عادية</option>
              <option value="urgent">إعلان هام / عاجل</option>
            </select>
          </div>

          <textarea
            value={annContent}
            onChange={(e) => setAnnContent(e.target.value)}
            rows={3}
            placeholder="نص الإعلان أو تفاصيل الموعد..."
            className="th-input text-xs sm:text-sm resize-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={annTargetType}
              onChange={(e) => setAnnTargetType(e.target.value as any)}
              className="th-input text-xs sm:text-sm font-bold"
            >
              <option value="all">الجمهور: جميع الطلاب</option>
              <option value="grade">توجيه لصف دراسي</option>
              <option value="course">توجيه لطلاب كورس محدد</option>
              <option value="group">توجيه لمجموعة محددة</option>
            </select>

            {annTargetType === 'grade' && (
              <select
                value={annTargetGrade}
                onChange={(e) => setAnnTargetGrade(e.target.value)}
                className="th-input text-xs sm:text-sm"
              >
                {siteConfig.grades
                  .filter((g) => g.id !== 'all')
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
              </select>
            )}

            {annTargetType === 'course' && (
              <select
                value={annTargetCourseId}
                onChange={(e) => setAnnTargetCourseId(e.target.value)}
                className="th-input text-xs sm:text-sm"
              >
                <option value="">اختر الكورس...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            )}

            {annTargetType === 'group' && (
              <select
                value={annTargetGroupId}
                onChange={(e) => setAnnTargetGroupId(e.target.value)}
                className="th-input text-xs sm:text-sm"
              >
                <option value="">اختر المجموعة...</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <button type="submit" className="th-btn-primary text-xs px-5">
            <Send className="w-4 h-4" />
            <span>نشر الإعلان الآن</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {announcements.map((ann) => (
            <div key={ann.id} className="th-surface-variant p-4 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-sm text-[var(--th-text)]">{ann.title}</span>
                  {ann.priority === 'urgent' && (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-black"
                      style={{ color: 'var(--th-warning)' }}
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      عاجل
                    </span>
                  )}
                  <span className="text-[10px] font-bold text-[var(--th-primary)]">
                    · {getTargetLabel(ann)}
                  </span>
                </div>
                <p className="text-xs text-[var(--th-text-muted)] leading-relaxed">{ann.content}</p>
                <span className="text-[10px] font-mono text-[var(--th-text-muted)]">
                  {new Date(ann.createdAt).toLocaleString('ar-EG')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteAnnouncement(ann.id)}
                className="p-2 rounded-lg text-[var(--th-error)] hover:bg-black/10 shrink-0"
                aria-label="حذف الإعلان"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
