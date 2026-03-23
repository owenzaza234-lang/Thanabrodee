import { initializeApp } from "firebase/app";
import * as firebaseAuth from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDup4_NTtZAsRY7YvXLjWbfDJD5URrpXms",
  authDomain: "thanabordee-43162.firebaseapp.com",
  projectId: "thanabordee-43162",
  storageBucket: "thanabordee-43162.firebasestorage.app",
  messagingSenderId: "572138404039",
  appId: "1:572138404039:web:14b035d9bcc2a6c61026e2",
  measurementId: "G-9L9X1RGGXT"
};

const app = initializeApp(firebaseConfig);
export const auth = firebaseAuth.getAuth(app);
export const googleProvider = new firebaseAuth.GoogleAuthProvider();
export const db = getFirestore(app);