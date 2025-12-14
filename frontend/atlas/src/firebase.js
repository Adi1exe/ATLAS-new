// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from "firebase/auth";

// Paste your specific keys here from the Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyB_ArLGqB3II0_sx6MrOWSFnE1oBVvNAeM",
  authDomain: "atlasauth-f6172.firebaseapp.com",
  projectId: "atlasauth-f6172",
  storageBucket: "atlasauth-f6172.firebasestorage.app",
  messagingSenderId: "911818000146",
  appId: "1:911818000146:web:6491c286c423a87c9855cb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth and Providers to use in other files
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();