import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  type Auth,
  type UserCredential,
} from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

function clean(value: string | undefined): string {
  return (value || "").trim().replace(/^["']|["']$/g, "");
}

const firebaseConfig = {
  apiKey: clean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  authDomain: clean(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN),
  projectId: clean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  storageBucket: clean(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: clean(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
  appId: clean(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.apiKey !== "your-firebase-api-key" &&
    firebaseConfig.projectId !== "your-project-id"
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});

let activePopupPromise: Promise<UserCredential | null> | null = null;

export async function signInWithGoogle(): Promise<UserCredential | null> {
  if (!auth) {
    throw new Error(
      "Firebase is not configured yet. Please add your NEXT_PUBLIC_FIREBASE_* keys to Vercel / .env.local."
    );
  }

  // Prevent duplicate concurrent popups (fixes auth/cancelled-popup-request)
  if (activePopupPromise) {
    return activePopupPromise;
  }

  activePopupPromise = (async () => {
    try {
      await setPersistence(auth!, browserLocalPersistence);
      return await signInWithPopup(auth!, googleProvider);
    } finally {
      activePopupPromise = null;
    }
  })();

  return activePopupPromise;
}

export { app, auth, db, getRedirectResult };
