// Firebase Admin SDK for server-side authentication
import { initializeApp, cert, getApps, type ServiceAccount } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";

let firebaseAuth: Auth | null = null;

// Initialize Firebase Admin if credentials are available
if (getApps().length === 0 && process.env.VITE_FIREBASE_PROJECT_ID) {
  try {
    // For development, we'll use environment variables
    // In production, you should use a service account JSON file
    const serviceAccount = {
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    };

    initializeApp({
      credential: cert(serviceAccount as ServiceAccount),
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    });

    firebaseAuth = getAuth();
    console.log("Firebase Admin initialized successfully");
  } catch (error) {
    console.warn("Firebase Admin initialization failed - auth will not work:", error);
  }
} else if (!process.env.VITE_FIREBASE_PROJECT_ID) {
  console.warn("Firebase credentials not found - authentication disabled. Add VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID, and VITE_FIREBASE_API_KEY to enable auth.");
}

export const auth = firebaseAuth!;
