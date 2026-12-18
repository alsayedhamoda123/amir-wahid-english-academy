/**
 * @file useResolvedMediaUrl.ts
 * Hook لتحويل مسارات studyall://media/<fileName> تلقائياً إلى Object URL قابل للعرض والتحميل
 */

import { useEffect, useState } from 'react';
import { courseAssetStore, isStudyAllMediaUrl } from '../../lib/studyall/assetStore';
import { sanitizeSafeUrl } from '../../lib/security';

export function useResolvedMediaUrl(rawUrl?: string | null): string {
  const [resolved, setResolved] = useState<string>(() => {
    if (!rawUrl) return '';
    if (isStudyAllMediaUrl(rawUrl)) return '';
    return sanitizeSafeUrl(rawUrl, { allowDataMedia: true });
  });

  useEffect(() => {
    let active = true;
    if (!rawUrl) {
      setResolved('');
      return;
    }
    if (!isStudyAllMediaUrl(rawUrl)) {
      setResolved(sanitizeSafeUrl(rawUrl, { allowDataMedia: true }));
      return;
    }
    courseAssetStore
      .resolveMediaToObjectUrl(rawUrl)
      .then((objUrl) => {
        if (active) setResolved(objUrl);
      })
      .catch(() => {
        if (active) setResolved('');
      });

    return () => {
      active = false;
    };
  }, [rawUrl]);

  return resolved;
}
