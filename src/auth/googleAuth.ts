import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const GOOGLE_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
] as const;

const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const firebaseAuth = getAuth(firebaseApp);

const googleProvider = new GoogleAuthProvider();
for (const scope of GOOGLE_OAUTH_SCOPES) {
  googleProvider.addScope(scope);
}
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Keep Google OAuth access token strictly in memory (never localStorage/sessionStorage)
let cachedGoogleAccessToken: string | null = null;
let isSigningInWithGoogle = false;

onAuthStateChanged(firebaseAuth, (user: User | null) => {
  if (!user && !isSigningInWithGoogle) {
    cachedGoogleAccessToken = null;
  }
});

export interface GoogleSignInOutcome {
  accessToken: string;
  email: string | null;
  displayName: string | null;
}

export async function signInWithGooglePopup(): Promise<GoogleSignInOutcome> {
  isSigningInWithGoogle = true;
  try {
    const result = await signInWithPopup(firebaseAuth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken;

    if (!accessToken) {
      throw new Error('Google did not return an authorization token. Please try again.');
    }

    cachedGoogleAccessToken = accessToken;
    return {
      accessToken,
      email: result.user.email,
      displayName: result.user.displayName,
    };
  } catch (error: unknown) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Google sign-in was cancelled before completion.');
    }
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'Popups are blocked in your browser. Please allow popups for this site and try Continue with Google again.'
      );
    }
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      throw new Error(
        `Google sign-in is not yet enabled for ${host}. Add ${host} under Firebase Authentication > Settings > Authorized domains, or sign in with your email and password.`
      );
    }
    if (error instanceof Error && error.message) {
      throw error;
    }
    throw new Error('Unable to complete Google sign-in right now. Please try again.');
  } finally {
    isSigningInWithGoogle = false;
  }
}

export function getCachedGoogleAccessToken(): string | null {
  return cachedGoogleAccessToken;
}

export async function googleSignOut(): Promise<void> {
  cachedGoogleAccessToken = null;
  try {
    if (firebaseAuth.currentUser) {
      await signOut(firebaseAuth);
    }
  } catch {
    // Ignore client sign-out cleanup errors
  }
}
