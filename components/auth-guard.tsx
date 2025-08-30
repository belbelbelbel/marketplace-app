"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

interface AuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
  requiredRole?: "seller" | "buyer" | "admin"
  redirectTo?: string
}

export function AuthGuard({ children, requireAuth = true, requiredRole, redirectTo = "/auth/login" }: AuthGuardProps) {
  const { user, isLoading, isInitializing } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isInitializing) {
      if (requireAuth && !user) {
        router.push(redirectTo)
        return
      }

      if (user && requiredRole && user.role !== requiredRole) {
        // Redirect to appropriate dashboard based on user role
        if (user.role === "admin") {
          router.push("/admin/support")
        } else if (user.role === "seller") {
          router.push("/seller/dashboard")
        } else {
          router.push("/buyer/dashboard")
        }
        return
      }

      if (user && !user.isOnboarded && !window.location.pathname.includes("/onboarding")) {
        router.push("/onboarding")
        return
      }
    }
  }, [user, isInitializing, requireAuth, requiredRole, redirectTo, router])

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (requireAuth && !user) {
    return null
  }

  if (user && requiredRole && user.role !== requiredRole) {
    return null
  }

  return <>{children}</>
}
