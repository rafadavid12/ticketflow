import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC8VRpsqi40B44_9UOVfQQOKV6AYr1qqwk",
  authDomain: "ticketflow-d7c3d.firebaseapp.com",
  projectId: "ticketflow-d7c3d",
  storageBucket: "ticketflow-d7c3d.firebasestorage.app",
  messagingSenderId: "532483884542",
  appId: "1:532483884542:web:2818b73322f9b171ec6caf",
  measurementId: "G-MJZWKVJS84"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
