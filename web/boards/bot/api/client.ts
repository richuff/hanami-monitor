import {boardFetch} from '../../client.js'
import { toast } from '../../../vendor/richuff-ui/react/index.js';

const UNAUTHORIZED_TOAST_COOLDOWN_MS = 8000;

declare global {
  interface Window {
    __hakimiLast401ToastAt?: number;
  }
}

export function notifyUnauthorizedOnce(message = '花见登录已过期'): void {
  const now = Date.now();
  const last = typeof window !== 'undefined' ? (window.__hakimiLast401ToastAt ?? 0) : 0;
  if (now - last < UNAUTHORIZED_TOAST_COOLDOWN_MS) {
    return;
  }
  if (typeof window !== 'undefined') {
    window.__hakimiLast401ToastAt = now;
  }
  toast.error(message);
}

export function resetUnauthorizedToastCooldown(): void {
  if (typeof window !== 'undefined') {
    window.__hakimiLast401ToastAt = 0;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  silentError?: boolean;
}

export function parseApiKeysInput(raw: string): string[] {
  return Array.from(
    new Set(
      (raw || '')
        .split(/[\r\n,，;；]+/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

export function parseFallbackModelsInput(raw: string): string[] {
  return Array.from(
    new Set(
      (raw || '')
        .split(/[,，\r\n]+/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

export async function apiRequest<T>(url: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  let bodyPayload: string | undefined;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    bodyPayload = JSON.stringify(options.body);
  }

  const resp = await boardFetch("bot"+url, {
    method: options.method ?? 'GET',
    headers,
    body: bodyPayload,
  });

  if (resp.status === 401) {
    if (!options.silentError) {
      notifyUnauthorizedOnce('花见登录已过期');
    }

    throw new Error('Unauthorized');
  }

  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const errJson = (await resp.json()) as { detail?: string; message?: string };
      if (errJson.detail) detail = errJson.detail;
      else if (errJson.message) detail = errJson.message;
    } catch {
      // ignore parse failure
    }
    if (!options.silentError) {
      toast.error(detail);
    }
    throw new Error(detail);
  }

  return (await resp.json()) as T;
}
