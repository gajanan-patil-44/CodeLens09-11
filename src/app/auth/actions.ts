'use server';

import { cookies } from 'next/headers';

// This is a mock implementation. In a real app, you would use a secure way
// to sign tokens on the server. For this prototype, we'll simulate it.
async function createSessionCookie(idToken: string) {
    // In a real app, you would verify the ID token and create a session cookie.
    // For now, we'll just store the idToken in a cookie.
    cookies().set('session', idToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 5, // 5 days
        path: '/',
    });
}

export async function setSessionCookie(idToken: string) {
    cookies().set('session', idToken, {
        maxAge: 60 * 60 * 24 * 5, // 5 days
        path: '/',
    });
    return { success: true };
}


export async function logout() {
  cookies().delete('session');
}
