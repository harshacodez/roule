import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase web configuration, read from the environment (see .env.example)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase (auth + firestore on critical path; analytics deferred)
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Defer analytics until after load to avoid blocking LCP / critical path
let _analytics: ReturnType<typeof getAnalytics> | null = null;
export function getAnalyticsDeferred() {
  if (_analytics) return _analytics;
  _analytics = getAnalytics(app);
  return _analytics;
}

function initAnalyticsWhenIdle() {
  const init = () => getAnalyticsDeferred();
  if (typeof requestIdleCallback !== "undefined") {
    requestIdleCallback(init, { timeout: 3000 });
  } else {
    setTimeout(init, 1000);
  }
}
if (typeof window !== "undefined") {
  if (document.readyState === "complete") {
    initAnalyticsWhenIdle();
  } else {
    window.addEventListener("load", initAnalyticsWhenIdle);
  }
}

export const getCurrentUser = () => {
  return new Promise<import("firebase/auth").User | null>((resolve) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      unsubscribe();
      resolve(user);
    });
  });
};
