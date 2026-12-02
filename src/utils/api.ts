import type { AdvisoryResult } from '../types';

export class HtmlApiResponseError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'HtmlApiResponseError';
    this.status = status;
  }
}

export class ApiErrorWithFallback extends Error {
  status: number;
  fallbackAdvisory?: AdvisoryResult;
  constructor(status: number, message: string, fallbackAdvisory?: AdvisoryResult) {
    super(message);
    this.name = 'ApiErrorWithFallback';
    this.status = status;
    this.fallbackAdvisory = fallbackAdvisory;
  }
}

export async function parseJsonResponse<T>(res: Response): Promise<T> {
  const raw = await res.text();
  const trimmed = raw.trim();

  if (
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<')
  ) {
    if (res.status === 413) {
      throw new Error('The uploaded crop photo is too large. Please try a smaller photo.');
    }
    throw new HtmlApiResponseError(
      res.status,
      `API route returned HTML instead of JSON (HTTP ${res.status}).`
    );
  }

  let parsed: unknown;
  try {
    parsed = trimmed ? JSON.parse(trimmed) : {};
  } catch {
    throw new Error('Received an unexpected non-JSON response from the server.');
  }

  if (!res.ok) {
    const obj = parsed as { error?: string; fallbackAdvisory?: AdvisoryResult };
    const errMsg = obj?.error || `Request failed with status ${res.status}.`;
    if (obj?.fallbackAdvisory) {
      throw new ApiErrorWithFallback(res.status, errMsg, obj.fallbackAdvisory);
    }
    throw new Error(errMsg);
  }

  return parsed as T;
}

function isHtmlLikeBody(text: string): boolean {
  const t = text.trim();
  return t.startsWith('<!doctype') || t.startsWith('<!DOCTYPE') || t.startsWith('<html') || t.startsWith('<');
}

export async function apiFetch<T>(
  url: string,
  init?: RequestInit,
  maxRetries = 1,
  timeoutMs = 35000
): Promise<T> {
  let attempt = 0;
  while (true) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        ...init,
        signal: controller.signal,
      });
      clearTimeout(timer);

      const cloned = res.clone();
      const text = await cloned.text();

      if (attempt < maxRetries && (isHtmlLikeBody(text) || res.status === 502 || res.status === 504)) {
        attempt += 1;
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }

      return parseJsonResponse<T>(res);
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new Error(
          'Request timed out while waiting for AI response. Please click Retry AI or check the MP Dataset guide.'
        );
      }
      throw err;
    }
  }
}

export function compressImageFile(
  file: File,
  maxDim = 850
): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Empty image data.'));
        return;
      }

      const normalizedMime =
        file.type && file.type.startsWith('image/') && file.type !== 'image/jpe'
          ? file.type
          : 'image/jpeg';

      const dataUrl = rawDataUrl.replace(/^data:(application\/octet-stream|image\/jpe|);/i, `data:${normalizedMime};`);

      let settled = false;
      const fallbackTimer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve({ base64: dataUrl, mimeType: normalizedMime });
        }
      }, 4000);

      const finish = (result: { base64: string; mimeType: string }) => {
        if (!settled) {
          settled = true;
          clearTimeout(fallbackTimer);
          resolve(result);
        }
      };

      const img = new Image();
      img.onerror = () => finish({ base64: dataUrl, mimeType: normalizedMime });
      img.onload = () => {
        let { width, height } = img;
        const needsResize = width > maxDim || height > maxDim;
        const needsReencode = needsResize || file.size > 250 * 1024 || normalizedMime !== 'image/jpeg';

        if (!needsReencode) {
          finish({ base64: dataUrl, mimeType: 'image/jpeg' });
          return;
        }

        if (needsResize) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish({ base64: dataUrl, mimeType: normalizedMime });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        finish({ base64: compressed, mimeType: 'image/jpeg' });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
