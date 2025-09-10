import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDKzjIxwvRpmgMaNK9wwUkkPUxw_KqhDzE",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "exten-90c72.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "exten-90c72",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "exten-90c72.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "624304652362",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:624304652362:web:e818c80a8ed82d15c2a6b3",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-J704JQ2435"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
