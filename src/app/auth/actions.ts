'use server';

import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { app as clientApp } from '@/lib/firebase/client'; // To initialize on client
import { getAuth as getClientAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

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

export async function login(prevState: any, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  try {
    const clientAuth = getClientAuth(clientApp);
    const userCredential = await signInWithEmailAndPassword(clientAuth, email, password);
    const idToken = await userCredential.user.getIdToken();
    
    // This part is tricky without a proper backend setup to create a session cookie.
    // We will set a client-side accessible cookie for demonstration purposes,
    // but this is NOT secure for production.
    cookies().set('session', idToken, {
        maxAge: 60 * 60 * 24 * 5, // 5 days
        path: '/',
    });

    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function signup(prevState: any, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  try {
    const clientAuth = getClientAuth(clientApp);
    const userCredential = await createUserWithEmailAndPassword(clientAuth, email, password);
    const idToken = await userCredential.user.getIdToken();

    cookies().set('session', idToken, {
        maxAge: 60 * 60 * 24 * 5, // 5 days
        path: '/',
    });

    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function logout() {
  cookies().delete('session');
}
