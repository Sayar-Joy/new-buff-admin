import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDXNWHWJ-8U4OXAnNuzTnukqnB75dQeBNQ",
  authDomain: "buff-b325e.firebaseapp.com",
  projectId: "buff-b325e",
  storageBucket: "buff-b325e.firebasestorage.app",
  messagingSenderId: "1070141306553",
  appId: "1:1070141306553:web:dd5b1f928401e9992a8d68",
  measurementId: "G-54Q2XBKDVR",
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
