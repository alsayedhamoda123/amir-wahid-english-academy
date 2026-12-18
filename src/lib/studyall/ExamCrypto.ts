/**
 * @file ExamCrypto.ts
 * محرك التشفير المطابق 100% بايت-لبايت لملف crypto.ts و ExamCrypto.kt في Study All:
 * - Secret الافتراضي: 'StudyAll2025$3cur3K3y!XyZ#9pQr7W'
 * - اشتقاق المفتاح: raw UTF-8 bytes zero-padded / truncated إلى 32 بايت (256 بت) — نفس padEnd(64,'0').substring(0,64) بدون SHA-256
 * - التشفير: AES-256-CBC مع PKCS7 Padding + 16-byte random IV مدمج في بداية الناتج
 * - الترميز: Base64 بدون مسافات أو أسطر جديدة
 * - كلمات المرور: SHA-256 hex
 */

const CRYPTO_KEY_STORAGE = 'studyall_crypto_secret_key_v1';
export const DEFAULT_SECRET_KEY_STRING = 'StudyAll2025$3cur3K3y!XyZ#9pQr7W';
const IV_LEN = 16;

export function getActiveSecretKeyString(): string {
  try {
    const saved = localStorage.getItem(CRYPTO_KEY_STORAGE);
    if (saved && saved.trim().length > 0) {
      return saved.trim();
    }
  } catch {
    // ignore
  }
  return DEFAULT_SECRET_KEY_STRING;
}

export function setActiveSecretKeyString(key: string): void {
  try {
    if (!key.trim()) {
      localStorage.removeItem(CRYPTO_KEY_STORAGE);
    } else {
      localStorage.setItem(CRYPTO_KEY_STORAGE, key.trim());
    }
  } catch {
    // ignore
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  return btoa(binary).replace(/\s+/g, '');
}

function base64ToBytes(base64: string): Uint8Array {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * اشتقاق المفتاح مطابق حرفياً لـ getKey() في crypto.ts:
 * const hex = CryptoJS.enc.Utf8.parse(SECRET).toString(CryptoJS.enc.Hex)
 * const paddedHex = hex.padEnd(64, '0').substring(0, 64)
 */
async function importRawAes256Key(secretKeyString: string): Promise<CryptoKey> {
  const raw = new TextEncoder().encode(secretKeyString);
  const keyBytes = new Uint8Array(32); // 64 hex chars = 32 bytes, zero-filled (padEnd('0'))
  keyBytes.set(raw.subarray(0, 32));   // substring(0, 64)
  return crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'AES-CBC' },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * توافق إضافي احتياطي لاشتقاق SHA-256 في حال استيراد ملف مشفر بنسخة قديمة سابقة
 */
async function importLegacySha256Key(secretKeyString: string): Promise<CryptoKey> {
  const keyHash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secretKeyString));
  return crypto.subtle.importKey(
    'raw',
    keyHash,
    { name: 'AES-CBC' },
    false,
    ['encrypt', 'decrypt']
  );
}

export const ExamCrypto = {
  /**
   * تشفير النص بصيغة AES-256-CBC:
   * الناتج = Base64( IV[16 bytes] + CipherText ) بدون أي مسافات
   */
  async encrypt(plainText: string, secretOverride?: string): Promise<string> {
    const keyStr = secretOverride?.trim() || getActiveSecretKeyString();
    const key = await importRawAes256Key(keyStr);
    const iv = crypto.getRandomValues(new Uint8Array(IV_LEN));
    const encoded = new TextEncoder().encode(plainText);

    const cipherBuffer = await crypto.subtle.encrypt(
      { name: 'AES-CBC', iv },
      key,
      encoded
    );

    const cipherBytes = new Uint8Array(cipherBuffer);
    const combined = new Uint8Array(iv.length + cipherBytes.length);
    combined.set(iv, 0);
    combined.set(cipherBytes, iv.length);

    return bytesToBase64(combined);
  },

  /**
   * فك التشفير بصيغة AES-256-CBC مطابق لـ decryptExam() في crypto.ts
   * يحاول أولاً اشتقاق Study All الرسمي، ثم يتراجع تلقائياً لاشتقاق SHA-256 عند استيراد ملفات قديمة.
   */
  async decrypt(encryptedBase64: string, secretOverride?: string): Promise<string> {
    const keyStr = secretOverride?.trim() || getActiveSecretKeyString();
    const combined = base64ToBytes(encryptedBase64);

    if (combined.length <= IV_LEN) {
      throw new Error('البيانات المشفرة تالفة أو غير مكتملة (طول IV أقل من المطلوب).');
    }

    const iv = combined.slice(0, IV_LEN);
    const cipherBytes = combined.slice(IV_LEN);

    try {
      const key = await importRawAes256Key(keyStr);
      const plainBuffer = await crypto.subtle.decrypt(
        { name: 'AES-CBC', iv },
        key,
        cipherBytes
      );
      return new TextDecoder().decode(plainBuffer);
    } catch (primaryErr) {
      // Fallback للملفات المشفرة بالإصدار السابق (SHA-256)
      try {
        const legacyKey = await importLegacySha256Key(keyStr);
        const plainBuffer = await crypto.subtle.decrypt(
          { name: 'AES-CBC', iv },
          legacyKey,
          cipherBytes
        );
        return new TextDecoder().decode(plainBuffer);
      } catch {
        throw primaryErr;
      }
    }
  },

  /**
   * تجزئة SHA-256 لكلمة مرور الاختبار (passwordHash) مطابقة لـ hashPassword() في crypto.ts
   */
  async sha256Hex(plainText: string): Promise<string> {
    const encoded = new TextEncoder().encode(plainText);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  },
};

export const encryptExam = (plain: string, secretOverride?: string) =>
  ExamCrypto.encrypt(plain, secretOverride);

export const decryptExam = (b64: string, secretOverride?: string) =>
  ExamCrypto.decrypt(b64, secretOverride);

export const hashPassword = (password: string) => ExamCrypto.sha256Hex(password);
