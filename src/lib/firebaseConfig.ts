/**
 * Firebase Configuration Template (100% Free Spark Plan)
 *
 * Security Engineer Note:
 * Never hardcode API keys in source code. Add these values to a `.env.local` file
 * in the project root (and add `.env.local` to `.gitignore`).
 *
 * Required .env.local variables:
 *   VITE_FIREBASE_API_KEY=your_api_key
 *   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
 *   VITE_FIREBASE_PROJECT_ID=your_project_id
 *   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
 *   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
 *   VITE_FIREBASE_APP_ID=your_app_id
 */

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);
