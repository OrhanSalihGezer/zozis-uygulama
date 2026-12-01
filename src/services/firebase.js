// src/services/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBDwCu346Lh-rmqvN-iVtUL8X_aQCcH03M",
  authDomain: "gen-lang-client-0536701268.firebaseapp.com",
  projectId: "gen-lang-client-0536701268",
  storageBucket: "gen-lang-client-0536701268.firebasestorage.app",
  messagingSenderId: "114093339609",
  appId: "1:114093339609:web:384259b90887e3b1c15fc8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-ce75f3e8-8260-438e-a3ad-7233f286c275");
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});
