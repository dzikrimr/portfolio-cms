'use server';

import { redirect } from 'next/navigation';
import { verifyCredentials, createSession, destroySession } from '@/lib/auth';

const failedLogins = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

export async function login(_: unknown, formData: FormData) {
  const rawEmail = formData.get('email');
  const password = formData.get('password');

  if (typeof rawEmail !== 'string' || typeof password !== 'string' || !rawEmail || !password) {
    return { error: 'Email dan password wajib diisi.' };
  }

  const email = rawEmail.trim().toLowerCase();
  const now = Date.now();
  const record = failedLogins.get(email);

  if (record && now < record.resetAt && record.count >= MAX_ATTEMPTS) {
    return { error: 'Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit.' };
  }

  const user = await verifyCredentials(email, password);
  if (!user) {
    if (!record || now > record.resetAt) {
      failedLogins.set(email, { count: 1, resetAt: now + WINDOW_MS });
    } else {
      record.count += 1;
    }
    return { error: 'Email atau password salah.' };
  }

  failedLogins.delete(email);
  await createSession(user.email);
  redirect('/dashboard');
}

export async function logout() {
  await destroySession();
  redirect('/login');
}
