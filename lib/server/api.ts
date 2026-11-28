import 'server-only';
import { NextResponse } from 'next/server';
import { isAuthenticated } from './auth';
import { ConfigError } from './db';

export const noStore = { 'Cache-Control': 'no-store' };

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: noStore });
}

export function fail(message: string, status = 400) {
  return json({ error: message }, status);
}

type Handler<C> = (req: Request, ctx: C) => Promise<Response>;

/** Yalnızca giriş yapmış yöneticiye izin verir; hataları anlaşılır mesaja çevirir. */
export function admin<C = unknown>(handler: Handler<C>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    if (!isAuthenticated(req)) return fail('Oturum geçersiz. Lütfen yeniden giriş yapın.', 401);
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ConfigError) return fail(err.message, 503);
      console.error('[admin api]', err);
      return fail(err instanceof Error ? err.message : 'Beklenmeyen hata', 500);
    }
  };
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
