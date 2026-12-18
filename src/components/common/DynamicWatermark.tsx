/**
 * @file DynamicWatermark.tsx
 * علامة مائية متحركة لحماية الفيديوهات والدروس المدفوعة من التسريب والتصوير
 * تعرض اسم الطالب ورقم هاتفه وكوده وتتحرك بانتظام فوق المشغل بدون إعاقة المشاهدة
 */

import React, { useEffect, useState } from 'react';

interface DynamicWatermarkProps {
  label: string;
  subtle?: boolean;
}

const POSITIONS = [
  { top: '14%', right: '10%' },
  { top: '26%', right: '52%' },
  { top: '58%', right: '16%' },
  { top: '72%', right: '48%' },
  { top: '42%', right: '34%' },
  { top: '18%', right: '30%' },
];

export const DynamicWatermark: React.FC<DynamicWatermarkProps> = ({ label, subtle = false }) => {
  const [posIndex, setPosIndex] = useState(0);

  useEffect(() => {
    if (!label) return;
    const timer = window.setInterval(() => {
      setPosIndex((prev) => (prev + 1) % POSITIONS.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [label]);

  if (!label) return null;

  const current = POSITIONS[posIndex];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-20"
    >
      <div
        className="absolute transition-all duration-1000 ease-in-out font-mono text-[11px] sm:text-xs font-bold tracking-wider whitespace-nowrap px-2 py-0.5 rounded"
        style={{
          top: current.top,
          right: current.right,
          opacity: subtle ? 0.24 : 0.36,
          color: '#FFFFFF',
          textShadow: '0 1px 4px rgba(0, 0, 0, 0.9)',
          backgroundColor: 'rgba(9, 13, 22, 0.22)',
          transform: 'rotate(-8deg)',
        }}
        dir="ltr"
      >
        {label}
      </div>
    </div>
  );
};
