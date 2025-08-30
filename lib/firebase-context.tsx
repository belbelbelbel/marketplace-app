"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"

// Firebase configuration interface
interface FirebaseConfig {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
}

// Firebase context interface
interface FirebaseContextType {
  isInitialized: boolean
  isReady: boolean
  config: FirebaseConfig | null
  error: string | null
  // Firebase services will be added here
  auth: any
  firestore: any
  storage: any
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined)

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false)
  const [config, setConfig] = useState<FirebaseConfig | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [auth, setAuth] = useState<any>(null)
  const [firestore, setFirestore] = useState<any>(null)
  const [storage, setStorage] = useState<any>(null)

  useEffect(() => {
    const initializeFirebase = async () => {
      try {
        // Check for Firebase environment variables
        const firebaseConfig = {
          apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
          authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
          storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
          messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
          appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
        }

        // Check if all required config values are present
        const hasAllConfig = Object.values(firebaseConfig).every((value) => value !== "")

        if (!hasAllConfig) {
          console.warn("[Firebase] Environment variables not configured. Using mock data for development.")
          setError("Firebase not configured - using mock data")
          setIsInitialized(true)
          return
        }

        // Dynamic import Firebase SDK to avoid SSR issues
        const { initializeApp } = await import("firebase/app")
        const { getAuth } = await import("firebase/auth")
        const { getFirestore } = await import("firebase/firestore")
        const { getStorage } = await import("firebase/storage")

        // Initialize Firebase
        const app = initializeApp(firebaseConfig)
        const authInstance = getAuth(app)
        const firestoreInstance = getFirestore(app)
        const storageInstance = getStorage(app)

        setConfig(firebaseConfig)
        setAuth(authInstance)
        setFirestore(firestoreInstance)
        setStorage(storageInstance)
        setIsInitialized(true)

        console.log("[Firebase] Successfully initialized")
      } catch (err) {
        console.error("[Firebase] Initialization error:", err)
        setError(err instanceof Error ? err.message : "Firebase initialization failed")
        setIsInitialized(true) // Still set to true to allow app to continue with mock data
      }
    }

    initializeFirebase()
  }, [])

  const value = {
    isInitialized,
    isReady: isInitialized,
    config,
    error,
    auth,
    firestore,
    storage,
  }

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>
}

export function useFirebase() {
  const context = useContext(FirebaseContext)
  if (context === undefined) {
    throw new Error("useFirebase must be used within a FirebaseProvider")
  }
  return context
}

// Utility hook for Firebase services
export function useFirebaseServices() {
  const { auth, firestore, storage, isInitialized, error } = useFirebase()

  return {
    auth,
    firestore,
    storage,
    isReady: isInitialized && !error,
    isConfigured: isInitialized && !error,
    error,
  }
}
