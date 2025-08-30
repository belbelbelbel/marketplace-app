"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useFirebaseServices } from "./firebase-context"

export type UserRole = "seller" | "buyer" | "admin"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  isOnboarded: boolean
  createdAt: Date
  lastLoginAt: Date
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isInitializing: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>
  logout: () => void
  updateUser: (updates: Partial<User>) => void
  resetPassword: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isInitializing, setIsInitializing] = useState(true)
  const { auth, firestore, isReady } = useFirebaseServices()

  useEffect(() => {
    if (!isReady) return

    // If Firebase is not configured, use mock data
    if (!auth) {
      const savedUser = localStorage.getItem("marketplace-user")
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser)
        setUser({
          ...parsedUser,
          createdAt: new Date(parsedUser.createdAt),
          lastLoginAt: new Date(parsedUser.lastLoginAt),
        })
      }
      setIsInitializing(false)
      return
    }

    if (auth) {
      const unsubscribe = auth.onAuthStateChanged(async (firebaseUser: any) => {
        if (firebaseUser) {
          // Get additional user data from Firestore
          try {
            const { doc, getDoc } = await import("firebase/firestore")
            const userDoc = await getDoc(doc(firestore, "users", firebaseUser.uid))

            if (userDoc.exists()) {
              const userData = userDoc.data()
              setUser({
                id: firebaseUser.uid,
                name: userData.name || firebaseUser.displayName || "",
                email: firebaseUser.email || "",
                role: userData.role || "buyer",
                avatar: userData.avatar || firebaseUser.photoURL,
                isOnboarded: userData.isOnboarded || false,
                createdAt: userData.createdAt?.toDate() || new Date(),
                lastLoginAt: new Date(),
              })
            }
          } catch (error) {
            console.error("[Auth] Error fetching user data:", error)
          }
        } else {
          setUser(null)
        }
        setIsInitializing(false)
      })

      return () => unsubscribe()
    }
  }, [auth, firestore, isReady])

  const login = async (email: string, password: string) => {
    setIsLoading(true)

    try {
      if (auth) {
        const { signInWithEmailAndPassword } = await import("firebase/auth")
        const { doc, updateDoc } = await import("firebase/firestore")

        const userCredential = await signInWithEmailAndPassword(auth, email, password)

        // Update last login time
        await updateDoc(doc(firestore, "users", userCredential.user.uid), {
          lastLoginAt: new Date(),
        })
      } else {
        // Mock authentication for development
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const mockUser: User = {
          id: `user-${Date.now()}`,
          name: email.includes("admin") ? "Admin User" : email.includes("seller") ? "Seller User" : "Buyer User",
          email,
          role: email.includes("admin") ? "admin" : email.includes("seller") ? "seller" : "buyer",
          isOnboarded: true,
          createdAt: new Date(),
          lastLoginAt: new Date(),
        }

        setUser(mockUser)
        localStorage.setItem("marketplace-user", JSON.stringify(mockUser))
      }
    } catch (error: any) {
      console.error("[Auth] Login error:", error)
      throw new Error(error.message || "Login failed")
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (name: string, email: string, password: string, role: UserRole) => {
    setIsLoading(true)

    try {
      if (auth) {
        const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth")
        const { doc, setDoc } = await import("firebase/firestore")

        const userCredential = await createUserWithEmailAndPassword(auth, email, password)

        // Update Firebase Auth profile
        await updateProfile(userCredential.user, { displayName: name })

        // Create user document in Firestore
        const userData = {
          name,
          email,
          role,
          isOnboarded: false,
          createdAt: new Date(),
          lastLoginAt: new Date(),
        }

        await setDoc(doc(firestore, "users", userCredential.user.uid), userData)
      } else {
        // Mock registration for development
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const newUser: User = {
          id: `user-${Date.now()}`,
          name,
          email,
          role,
          isOnboarded: true,
          createdAt: new Date(),
          lastLoginAt: new Date(),
        }

        setUser(newUser)
        localStorage.setItem("marketplace-user", JSON.stringify(newUser))
      }
    } catch (error: any) {
      console.error("[Auth] Registration error:", error)
      throw new Error(error.message || "Registration failed")
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      if (auth) {
        const { signOut } = await import("firebase/auth")
        await signOut(auth)
      } else {
        setUser(null)
        localStorage.removeItem("marketplace-user")
      }
    } catch (error) {
      console.error("[Auth] Logout error:", error)
    }
  }

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return

    try {
      if (auth && firestore) {
        const { doc, updateDoc } = await import("firebase/firestore")
        await updateDoc(doc(firestore, "users", user.id), updates)
      } else {
        const updatedUser = { ...user, ...updates }
        setUser(updatedUser)
        localStorage.setItem("marketplace-user", JSON.stringify(updatedUser))
      }
    } catch (error) {
      console.error("[Auth] Update user error:", error)
    }
  }

  const resetPassword = async (email: string) => {
    if (auth) {
      const { sendPasswordResetEmail } = await import("firebase/auth")
      await sendPasswordResetEmail(auth, email)
    } else {
      // Mock password reset for development
      console.log("[Auth] Password reset email sent to:", email)
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, isInitializing, login, register, logout, updateUser, resetPassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
