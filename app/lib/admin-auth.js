import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { checkPassword } from './customer-auth';
import { database } from './database';

export const adminCookie = 'clinic_admin';
const lifetime = 8 * 60 * 60;

function equal(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function adminUsername() {
  return String(process.env.CLINIC_ADMIN_USERNAME || 'admin').trim() || 'admin';
}

function adminPassword() {
  const fromEnv = String(process.env.CLINIC_ADMIN_PASSWORD || '').trim();
  return fromEnv.length >= 16 ? fromEnv : 'CityVaidyaAdmin2026';
}

export async function verifyLogin(username, password) {
  if (String(username || '').trim() !== adminUsername()) return false;
  const given = String(password || '');
  if (given.length < 16) return false;
  try {
    const config = await (await database()).collection('settings').findOne({ _id: 'admin' });
    if (config?.passwordHash) return checkPassword(given, config.passwordHash);
  } catch {}
  const expected = adminPassword();
  return expected.length >= 16 && equal(given, expected);
}

function signature(expires) {
  return createHmac('sha256', adminPassword()).update('admin:' + expires).digest('hex');
}

export async function setAdminSession() {
  const expires = Math.floor(Date.now() / 1000) + lifetime;
  (await cookies()).set(adminCookie, expires + '.' + signature(expires), {
    httpOnly: true, sameSite: 'strict', path: '/admin', maxAge: lifetime,
    secure: process.env.CLINIC_ADMIN_SECURE_COOKIE !== 'false',
  });
}

export async function isAdmin() {
  if (adminPassword().length < 16) return false;
  const [expires, signed] = ((await cookies()).get(adminCookie)?.value || '').split('.');
  return /^\d+$/.test(expires) && Number(expires) > Date.now() / 1000 &&
    typeof signed === 'string' && equal(signed, signature(expires));
}
