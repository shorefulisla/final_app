// Import required Firebase modules
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAd1CgAsQtZiGJ6LKYuJjruMyacVDevVv8",
  authDomain: "quickfix-8d7b6.firebaseapp.com",
  projectId: "quickfix-8d7b6",
  storageBucket: "quickfix-8d7b6.firebasestorage.app",
  messagingSenderId: "237450345449",
  appId: "1:237450345449:web:f31a667cbacd77b0d42978"
};
// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// ✅ Initialize Auth with persistent login (auto-login)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Initialize Firestore and Storage
const db = getFirestore(app);
const storage = getStorage(app);
export { app, auth, db, storage };
