'use server';

import { cookies } from 'next/headers';

export async function login(email: string) {
  // In a real app, you would validate the user's credentials.
  // For this mock, we'll just create a session for any email.
  const mockUser = { email };
  const sessionData = JSON.stringify(mockUser);

  cookies().set('session', sessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 5, // 5 days
    path: '/',
  });

  return { success: true };
}

export async function signup(email: string) {
  // This mock function is the same as login for simplicity.
  return await login(email);
}


export async function logout() {
  cookies().delete('session');
}

export async function getSession() {
    const sessionCookie = cookies().get('session');
    if (sessionCookie) {
        try {
            return JSON.parse(sessionCookie.value);
        } catch {
            return null;
        }
    }
    return null;
}
