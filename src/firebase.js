// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// replace with your actual config from Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDajqBWb4t6u4uAJM6WtchqGHouDboVREo",
  authDomain: "event-20389.firebaseapp.com",
  projectId: "event-20389",
  storageBucket: "event-20389.firebasestorage.app",
  messagingSenderId: "577497276144",
  appId: "1:577497276144:web:caeea2c5f30944ee9c2c35"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
