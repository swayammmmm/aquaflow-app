// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "aquaflow-oj17n",
  "appId": "1:649135596886:web:235bf5bfb97e51bd4f62f7",
  "storageBucket": "aquaflow-oj17n.firebasestorage.app",
  "apiKey": "AIzaSyB1Asfipx06fQy9grpwWkfTIg7jEXlWgrM",
  "authDomain": "aquaflow-oj17n.firebaseapp.com",
  "messagingSenderId": "649135596886"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
