/**
 * @file ActivityAreaChart.tsx
 * مخطط بياني انسيابي SVG للنشاط خلال آخر 7 أيام (بيانات حقيقية 100% من الطلاب والطلبات)
 * متكيف تماماً مع متغيرات الثيم النشط (--th-*) مع حركة رسم خطية ناعمة
 */

import React, { useMemo } from 'react';
import { PaymentRequest, Student } from '../../types';
import { TrendingUp } from 'lucide-react';

interface ActivityAreaChartProps {
  students: Student[];
  payments: PaymentRequest[];
}

export const ActivityAreaChart: React.FC<ActivityAreaChartProps> = ({ students, payments }) => {
  const days = useMemo(() => {
    const now = new Date();
    const dayNames = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
    const result: Array<{ key: string; label: string; count: number }> = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const isoPrefix = d.toISOString().split('T')[0];
      const studentHits = students.filter((s) => (s.joinedAt || '').startsWith(isoPrefix)).length;
      const paymentHits = payments.filter((p) => (p.submittedAt || '').startsWith(isoPrefix)).length;
      result.push({
        key: isoPrefix,
        label: i === 0 ? 'اليوم' : dayNames[d.getDay()],
        count: studentHits + paymentHits,
      });
    }
    return result;
  }, [students, payments]);

  const totalWeekActivity = days.reduce((sum, d) => sum + d.count, 0);
  const maxVal = Math.max(4, ...days.map((d) => d.count));

  const W = 560;
  const H = 190;
  const padX = 28;
  const padTop = 20;
  const padBottom = 34;
  const plotW = W - padX * 2;
  const plotH = H - padTop - padBottom;

  const points = days.map((d, idx) => {
    const x = padX + (idx / (days.length - 1)) * plotW;
    const y = padTop + plotH - (d.count / maxVal) * plotH;
    return { x, y, ...d };
  });

  // Smooth cubic bezier path
  const linePath = points.reduce((path, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${path} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`;
  const gradId = 'teacherActivityGrad';

  return (
    <div className="th-card p-5 sm:p-6 space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <h2 className="text-sm sm:text-base font-black text-[var(--th-text)] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--th-primary)] shrink-0" />
            <span>النشاط الأسبوعي (آخر 7 أيام)</span>
          </h2>
          <p className="text-[11px] text-[var(--th-text-muted)]">
            {totalWeekActivity === 0
              ? 'لا يوجد تسجيلات أو طلبات جديدة هذا الأسبوع حتى الآن'
              : `إجمالي ${totalWeekActivity} حدث (تسجيل طلاب وطلبات اشتراك)`}
          </p>
        </div>

        <span
          className="px-3 py-1 rounded-full text-[11px] font-black font-mono shrink-0"
          style={{
            backgroundColor: 'var(--th-primary-container)',
            color: 'var(--th-text)',
          }}
        >
          {totalWeekActivity} نشاط
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto max-h-52"
          role="img"
          aria-label="مخطط النشاط الأسبوعي"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--th-primary)" stopOpacity="0.38" />
              <stop offset="100%" stopColor="var(--th-primary)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal guidelines */}
          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const labelVal = Math.round(maxVal * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padX}
                  x2={W - padX}
                  y1={y}
                  y2={y}
                  stroke="var(--th-outline)"
                  strokeDasharray="4 4"
                  strokeOpacity="0.65"
                />
                <text
                  x={padX - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--th-text-muted)"
                  fontFamily="var(--font-mono)"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          <path d={areaPath} fill={`url(#${gradId})`} className="chart-area-fade" />

          {/* Smooth line stroke */}
          <path
            d={linePath}
            fill="none"
            stroke="var(--th-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            className="chart-line-draw"
          />

          {/* Point nodes & Arabic day labels */}
          {points.map((pt) => (
            <g key={pt.key}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={pt.count > 0 ? 5 : 3.5}
                fill="var(--th-surface)"
                stroke="var(--th-primary)"
                strokeWidth="2.5"
              />
              {pt.count > 0 && (
                <text
                  x={pt.x}
                  y={pt.y - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill="var(--th-text)"
                  fontFamily="var(--font-mono)"
                >
                  {pt.count}
                </text>
              )}
              <text
                x={pt.x}
                y={H - 10}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="var(--th-text-muted)"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};
