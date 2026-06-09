import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database'; // Realtime DB
import { getFirestore } from 'firebase/firestore'; // Firestore
import { getMessaging, isSupported } from 'firebase/messaging';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { getRemoteConfig, fetchAndActivate, getAll } from 'firebase/remote-config';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const rtdb = getDatabase(app);
export const db = getFirestore(app);

// Export messaging setup safely for SSR environments
export const messaging = async () => {
  const supported = await isSupported();
  if (supported) {
    return getMessaging(app);
  }
  return null;
};

// Export Analytics safely for SSR
export const analytics = async () => {
  const supported = await isAnalyticsSupported();
  if (supported) {
    return getAnalytics(app);
  }
  return null;
};

// Export Remote Config setup
export const remoteConfig = () => {
  if (typeof window !== 'undefined') {
    const rc = getRemoteConfig(app);
    rc.settings.minimumFetchIntervalMillis = 3600000; // Fetch once per hour
    // Set default values
    rc.defaultConfig = {
      holiday_theme_enabled: false,
      new_chat_ui_enabled: true
    };
    return rc;
  }
  return null;
};

export const fetchRemoteConfig = async () => {
  const rc = remoteConfig();
  if (rc) {
    await fetchAndActivate(rc);
    return getAll(rc);
  }
  return null;
};

export default app;
