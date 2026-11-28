import { NextResponse } from 'next/server';
import {
  COOKIE_NAME, adminConfigured, clearFailures, clientKey, createSessionToken,
  isLockedOut, passwordMatches, recordFailure,
} from '@/lib/server/auth';
import { fail, readJson, str } from '@/lib/server/api';

export async function POST(req: Request) {
  if (!adminConfigured()) {
    return fail('ADMIN_PASSWORD ayarlanmamış. Barındırma panelinden bu ortam değişkenini ekleyin.', 503);
  }
  const key = clientKey(req);
  if (isLockedOut(key)) return fail('Çok fazla hatalı deneme. 5 dakika sonra tekrar deneyin.', 429);

  const body = await readJson(req);
  if (!passwordMatches(str(body.password, 200))) {
    recordFailure(key);
    return fail('Hatalı şifre! Lütfen tekrar deneyin.', 401);
  }
  clearFailures(key);

  const { value, maxAge } = createSessionToken();
  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  res.cookies.set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  });
  return res;
}
