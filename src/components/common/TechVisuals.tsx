/**
 * @file TechVisuals.tsx
 * مكونات مساعدة للهوية البصرية ثلاثية الأبعاد والعمق التفاعلي (3D Tilt + Resilient 3D Assets)
 */

import React, { useRef, useState } from 'react';
import { BookOpen } from 'lucide-react';
import academyEmblemDataUrl from '../../assets/english/academy-emblem.jpg?inline';

export const ASSETS_3D = {
  heroSculpture: './assets/english/hero-english-academy.jpg',
  coursesWorkspace: './assets/english/cover-secondary-english.jpg',
  learningProgress: './assets/english/cover-prep-english.jpg',
  teacherAiCore: academyEmblemDataUrl,
  faqKnowledge: './assets/english/cover-primary-english.jpg',
} as const;

interface PerspectiveCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glowOnHover?: boolean;
}

/**
 * بطاقة بمنظور ثلاثي الأبعاد خفيف يستجيب لحركة المؤشر باستخدام transform فقط
 */
export const PerspectiveCard: React.FC<PerspectiveCardProps> = ({
  children,
  className = '',
  maxTilt = 6,
  glowOnHover = true,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false, gx: 50, gy: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * maxTilt * 2;
    const rx = (0.5 - y) * maxTilt * 2;
    setTilt({ rx, ry, active: true, gx: Math.round(x * 100), gy: Math.round(y * 100) });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false, gx: 50, gy: 50 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative will-change-transform ${className}`}
      style={{
        transform: tilt.active
          ? `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translate3d(0, -3px, 0)`
          : 'perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
        transition: tilt.active ? 'transform 110ms ease-out' : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {children}
      {glowOnHover && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(59, 130, 246, 0.14), transparent 62%)`,
          }}
        />
      )}
    </div>
  );
};

interface ShowcaseImage3DProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

/**
 * عنصر صورة ثلاثية الأبعاد مع حماية تلقائية ضد فشل التحميل وتدرج لوني بديل أنيق
 */
export const ShowcaseImage3D: React.FC<ShowcaseImage3DProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-2 text-emerald-300/70">
          <BookOpen className="w-10 h-10" />
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-slate-950 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};

interface Banner3DHeaderProps {
  imageSrc: string;
  imageAlt: string;
  eyebrowIcon: React.ReactNode;
  eyebrowText: string;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}

/**
 * رأس صفحة معماري بخلفية ثلاثية الأبعاد وتعتيم مدروس لضمان وضوح النص الأبيض في الوضعين الفاتح والداكن
 */
export const Banner3DHeader: React.FC<Banner3DHeaderProps> = ({
  imageSrc,
  imageAlt,
  eyebrowIcon,
  eyebrowText,
  title,
  subtitle,
  children,
  aside,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-slate-800/70 bg-[#090D16] text-white shadow-2xl">
      {!imgFailed && (
        <img
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 scale-[1.01]"
        />
      )}

      {/* تعتيم هندسي متدرج لضمان تباين عالٍ للنص العربي من اليمين */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-l from-[#090D16]/95 via-[#090D16]/80 to-[#090D16]/45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#090D16]/85 via-transparent to-[#090D16]/25"
      />

      <div className="relative z-10 p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8 text-right">
        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-300">
            {eyebrowIcon}
            <span>{eyebrowText}</span>
          </div>

          <h1
            className="text-2xl sm:text-4xl lg:text-[2.6rem] font-black text-white leading-[1.2] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            {title}
          </h1>

          <p className="text-xs sm:text-base text-slate-200/90 leading-relaxed max-w-xl">
            {subtitle}
          </p>

          {children && <div className="pt-2">{children}</div>}
        </div>

        {aside && <div className="shrink-0 w-full lg:w-auto">{aside}</div>}
      </div>
    </div>
  );
};
