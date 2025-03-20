// firebase.js - Place this in your project root
import { initializeApp } from "firebase/app";
// Add any Firebase products you want to use
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBuXmBk9zTMuYEcTilBraaDHhzLVwyeKto",
  authDomain: "web3game-5d9aa.firebaseapp.com",
  projectId: "web3game-5d9aa",
  storageBucket: "web3game-5d9aa.firebasestorage.app",
  messagingSenderId: "1050892386223",
  appId: "1:1050892386223:web:12658c0945bc76afe4395a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const db = getFirestore(app);
const auth = getAuth(app);

// Export the services
export { app, db, auth };