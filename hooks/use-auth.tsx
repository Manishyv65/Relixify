"use client"

import { useState, useEffect, createContext, useContext, type ReactNode } from "react"
import { AuthService, type User, type Session } from "@/lib/auth"

interface AuthContextType {
  user: User | null
  session: Session | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<void>
  signInWithOAuth: (provider: "google" | "github") => Promise<void>
  logout: () => void
  sendPasswordReset: (email: string) => Promise<void>
  sendPhoneOtp: (phone: string) => Promise<void>
  verifyPhoneOtp: (phone: string, code: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session on mount
    const existingSession = AuthService.getSession()
    if (existingSession) {
      setSession(existingSession)
      // In a real app, you'd fetch user data from the session
      const users = AuthService.getUsers()
      const userData = users.find((u) => u.id === existingSession.userId)
      if (userData) {
        setUser(userData)
      }
    }
    setIsLoading(false)

    function refreshAuthState() {
      const current = AuthService.getCurrentUser()
      const sess = AuthService.getSession()
      setUser(current)
      setSession(sess)
    }

    // Handle custom profile update events
    const onUserUpdated = () => {
      refreshAuthState()
    }

    // Handle cross-tab updates (users/session changed)
    const onStorage = (e: StorageEvent) => {
      if (!e.key) return
      if (e.key === "relixify-users" || e.key === "relixify-session") {
        refreshAuthState()
      }
    }

    // Visibility change safety net (if a tab was backgrounded)
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshAuthState()
      }
    }

    window.addEventListener("user:updated", onUserUpdated as EventListener)
    window.addEventListener("storage", onStorage)
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      window.removeEventListener("user:updated", onUserUpdated as EventListener)
      window.removeEventListener("storage", onStorage)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const userData = await AuthService.signInWithEmail(email, password)
      const newSession = AuthService.getSession()
      setUser(userData)
      setSession(newSession)
    } finally {
      setIsLoading(false)
    }
  }

  const signUp = async (name: string, email: string, password: string) => {
    setIsLoading(true)
    try {
      const userData = await AuthService.signUpWithEmail(name, email, password)
      const newSession = AuthService.getSession()
      setUser(userData)
      setSession(newSession)
    } finally {
      setIsLoading(false)
    }
  }

  const signInWithOAuth = async (provider: "google" | "github") => {
    setIsLoading(true)
    try {
      const userData = await AuthService.signInWithOAuth(provider)
      const newSession = AuthService.getSession()
      setUser(userData)
      setSession(newSession)
    } finally {
      setIsLoading(false)
    }
  }

  const sendPasswordReset = async (email: string) => {
    setIsLoading(true)
    try {
      await AuthService.sendPasswordReset(email)
    } finally {
      setIsLoading(false)
    }
  }

  const sendPhoneOtp = async (phone: string) => {
    setIsLoading(true)
    try {
      await AuthService.requestPhoneOtp(phone)
    } finally {
      setIsLoading(false)
    }
  }

  const verifyPhoneOtp = async (phone: string, code: string) => {
    setIsLoading(true)
    try {
      const userData = await AuthService.verifyPhoneOtp(phone, code)
      const newSession = AuthService.getSession()
      setUser(userData)
      setSession(newSession)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    AuthService.logout()
    setUser(null)
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        signIn,
        signUp,
        signInWithOAuth,
        logout,
        sendPasswordReset,
        sendPhoneOtp,
        verifyPhoneOtp,
      }}
    >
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
