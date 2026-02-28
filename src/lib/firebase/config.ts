// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  "projectId": "studio-7599596130-38b35",
  "appId": "1:326017271933:web:d4a1ca7e195e11293a0914",
  "apiKey": "AIzaSyBg6DFAyaNssLGlbJUXV2T3Hx7hMXteu38",
  "authDomain": "studio-7599596130-38b35.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "326017271933"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
