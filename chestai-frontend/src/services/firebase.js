// Firebase SDK Integration for ChestAI Clinical Portal
import { initializeApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyChX-brGNoQxWGqhg5kD7eFSY8silYADsw",
  authDomain: "login-page-31f74.firebaseapp.com",
  projectId: "login-page-31f74",
  storageBucket: "login-page-31f74.firebasestorage.app",
  messagingSenderId: "156291469594",
  appId: "1:156291469594:web:65a072bf59296cd4f89ca3",
  measurementId: "G-RVWPZYMDSD"
}

// Initialize Firebase App & Authentication
export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
// Force account selection so users can choose which Google account to log in with
googleProvider.setCustomParameters({
  prompt: 'select_account'
})

// Initialize Analytics safely
export let analytics = null
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app)
    }
  }).catch(() => {})
}

// Authentication Helpers
export const firebaseAuthService = {
  // Sign in with Email & Password
  loginWithEmail: async (email, password) => {
    return await signInWithEmailAndPassword(auth, email, password)
  },

  // Register new clinician account
  registerWithEmail: async (email, password) => {
    return await createUserWithEmailAndPassword(auth, email, password)
  },

  // Google Popup Authentication
  loginWithGoogle: async () => {
    return await signInWithPopup(auth, googleProvider)
  },

  // Sign out
  logout: async () => {
    return await signOut(auth)
  },

  // Password reset email
  resetPassword: async (email) => {
    return await sendPasswordResetEmail(auth, email)
  },

  // Auth state listener
  onAuthChange: (callback) => {
    return onAuthStateChanged(auth, callback)
  }
}
