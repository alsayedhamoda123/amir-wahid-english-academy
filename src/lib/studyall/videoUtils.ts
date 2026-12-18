/**
 * @file videoUtils.ts
 * محلل روابط الفيديو المتطور (YouTube / Vimeo / MP4 / studyall://media/)
 * يدعم: watch?v=, youtu.be/, shorts/, embed/, live/, m.youtube.com, music.youtube.com, ومعامل البداية t=
 */

import { sanitizeSafeUrl } from '../security';

export interface ParsedVideoInfo {
  provider: 'youtube' | 'vimeo' | 'direct' | 'invalid';
  embedUrl: string;
  videoId?: string;
  startSeconds?: number;
  error?: string;
}

function parseStartTimeSeconds(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().toLowerCase();
  if (/^\d+$/.test(trimmed)) {
    return parseInt(trimmed, 10);
  }
  const match = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!match) return undefined;
  const h = parseInt(match[1] || '0', 10);
  const m = parseInt(match[2] || '0', 10);
  const s = parseInt(match[3] || '0', 10);
  const total = h * 3600 + m * 60 + s;
  return total > 0 ? total : undefined;
}

export function extractYouTubeVideoId(rawUrl: string): { id: string | null; startSeconds?: number } {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return { id: null };

  // محاولة التحليل عبر URL API أولاً
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(withProtocol);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    const startSeconds = parseStartTimeSeconds(u.searchParams.get('t') || u.searchParams.get('start'));

    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,15}$/.test(id)) {
        return { id, startSeconds };
      }
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = u.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,15}$/.test(vParam)) {
        return { id: vParam, startSeconds };
      }

      const pathMatch = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([a-zA-Z0-9_-]{6,15})/);
      if (pathMatch && pathMatch[1]) {
        return { id: pathMatch[1], startSeconds };
      }
    }
  } catch {
    // fallback regex
  }

  const regexMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?.*?v=|shorts\/|embed\/|live\/|v\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{6,15})/i
  );
  if (regexMatch && regexMatch[1]) {
    return { id: regexMatch[1] };
  }

  return { id: null };
}

export function parseVideoUrl(rawUrl: string): ParsedVideoInfo {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return {
      provider: 'invalid',
      embedUrl: '',
      error: 'لم يتم إدخال رابط أو ملف فيديو بعد.',
    };
  }

  // وسائط Study All المحلية / data / blob
  if (
    trimmed.startsWith('studyall://media/') ||
    trimmed.startsWith('data:video/') ||
    trimmed.startsWith('blob:')
  ) {
    return {
      provider: 'direct',
      embedUrl: trimmed,
    };
  }

  // التحقق من روابط يوتيوب
  const looksLikeYoutube = /youtu\.?be|youtube\.com|youtube-nocookie\.com/i.test(trimmed);
  if (looksLikeYoutube) {
    const { id, startSeconds } = extractYouTubeVideoId(trimmed);
    if (!id) {
      return {
        provider: 'invalid',
        embedUrl: '',
        error: 'رابط YouTube غير صالح أو غير مكتمل. تأكد من نسخ رابط الفيديو الصحيح (watch?v=... أو youtu.be/...).',
      };
    }
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      iv_load_policy: '3',
    });
    if (startSeconds && startSeconds > 0) {
      params.set('start', String(startSeconds));
    }
    return {
      provider: 'youtube',
      videoId: id,
      startSeconds,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`,
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      provider: 'vimeo',
      videoId: vimeoMatch[1],
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?dnt=1&title=0&byline=0&portrait=0`,
    };
  }

  // رابط مباشر (MP4 / WebM / MOV / إلخ)
  const safeDirect = sanitizeSafeUrl(trimmed, { allowDataMedia: true });
  if (safeDirect && (/^https?:\/\//i.test(safeDirect) || safeDirect.startsWith('/'))) {
    return {
      provider: 'direct',
      embedUrl: safeDirect,
    };
  }

  return {
    provider: 'invalid',
    embedUrl: '',
    error: 'صيغة رابط الفيديو غير مدعومة. أدخل رابط YouTube أو Vimeo أو رابط ملف MP4 مباشر.',
  };
}
