import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBRP804_qq0gCjs8mSBkN47mLJ6uS4-Crk",
  authDomain: "clinic-appointment-syste-dd2e2.firebaseapp.com",
  projectId: "clinic-appointment-syste-dd2e2",
  storageBucket: "clinic-appointment-syste-dd2e2.firebasestorage.app",
  messagingSenderId: "574136668651",
  appId: "1:574136668651:web:54bdf663cb76ab994249ae",
};

export const auth = getAuth(initializeApp(firebaseConfig));