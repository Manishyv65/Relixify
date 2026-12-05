"use client"

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  phone?: string
  authMethod: "email" | "google" | "github" | "phone"
  createdAt: string
  lastLogin: string
  preferences?: {
    theme?: "light" | "dark" | "zen"
    notifications?: boolean
    moodReminders?: boolean
  }
}

export interface Session {
  userId: string
  email: string
  name: string
  authMethod: string
  createdAt: number
  expiresAt: number
}

// Mock OAuth providers - in production, use NextAuth.js or similar
export const authProviders = {
  google: {
    name: "Google",
    icon: "🔍",
    color: "bg-red-500 hover:bg-red-600",
  },
  github: {
    name: "GitHub",
    icon: "🐙",
    color: "bg-gray-800 hover:bg-gray-900",
  },
}

export class AuthService {
  private static readonly USERS_KEY = "relixify-users"
  private static readonly SESSION_KEY = "relixify-session"
  private static readonly OTP_KEY = "relixify-otp-codes"

  static getUsers(): User[] {
    if (typeof window === "undefined") return []
    return JSON.parse(localStorage.getItem(this.USERS_KEY) || "[]")
  }

  static saveUser(user: User): User {
    const users = this.getUsers()
    const existingIndex = users.findIndex((u) => u.email === user.email)

    if (existingIndex >= 0) {
      users[existingIndex] = { ...users[existingIndex], ...user }
    } else {
      user.id = `user_${Date.now()}`
      user.createdAt = new Date().toISOString()
      users.push(user)
    }

    localStorage.setItem(this.USERS_KEY, JSON.stringify(users))
    return user
  }

  static createSession(user: User): Session {
    const session: Session = {
      userId: user.id,
      email: user.email,
      name: user.name,
      authMethod: user.authMethod,
      createdAt: Date.now(),
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    }

    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session))
    return session
  }

  static getSession(): Session | null {
    if (typeof window === "undefined") return null
    const sessionData = localStorage.getItem(this.SESSION_KEY)
    if (!sessionData) return null

    const session = JSON.parse(sessionData)
    if (session.expiresAt <= Date.now()) {
      this.clearSession()
      return null
    }

    return session
  }

  static clearSession(): void {
    localStorage.removeItem(this.SESSION_KEY)
  }

  static async sendPasswordReset(email: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 800))
    const users = this.getUsers()
    const exists = users.some((u: any) => u.email?.toLowerCase() === email.toLowerCase())
    if (!exists) throw new Error("No account found with that email")
    // In a real app, send email with reset link
    return
  }

  private static getOtpStore(): Array<{ phone: string; code: string; expiresAt: number }> {
    if (typeof window === "undefined") return []
    return JSON.parse(localStorage.getItem(this.OTP_KEY) || "[]")
  }
  private static setOtpStore(data: Array<{ phone: string; code: string; expiresAt: number }>) {
    if (typeof window === "undefined") return
    localStorage.setItem(this.OTP_KEY, JSON.stringify(data))
  }

  static async requestPhoneOtp(phone: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 600))
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = Date.now() + 5 * 60 * 1000 // 5 minutes
    const store = this.getOtpStore().filter((x) => x.expiresAt > Date.now() && x.phone !== phone)
    store.push({ phone, code, expiresAt })
    this.setOtpStore(store)
    // Log for dev; in production, send via SMS provider
    console.log("[v0] OTP for", phone, "=", code)
  }

  static async verifyPhoneOtp(phone: string, code: string): Promise<User> {
    await new Promise((r) => setTimeout(r, 700))
    const store = this.getOtpStore().filter((x) => x.expiresAt > Date.now())
    const match = store.find((x) => x.phone === phone && x.code === code)
    if (!match) throw new Error("Invalid or expired OTP")

    // clear used code
    this.setOtpStore(store.filter((x) => !(x.phone === phone && x.code === code)))

    const users = this.getUsers()
    let user = users.find((u: any) => u.phone === phone || u.email === `${phone}@phone.local`)
    if (!user) {
      user = {
        id: "",
        name: "Phone User",
        email: `${phone}@phone.local`,
        phone,
        authMethod: "phone",
        lastLogin: new Date().toISOString(),
        preferences: { theme: "light", notifications: true, moodReminders: true },
      } as any
      user = this.saveUser(user)
    } else {
      user.lastLogin = new Date().toISOString()
      user.authMethod = "phone"
      this.saveUser(user)
    }
    this.createSession(user)
    return user
  }

  static async signInWithEmail(email: string, password: string): Promise<User> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const users = this.getUsers()
    const user = users.find((u) => u.email === email && u.password === password)

    if (!user) {
      throw new Error("Invalid email or password")
    }

    user.lastLogin = new Date().toISOString()
    this.saveUser(user)
    this.createSession(user)

    return user
  }

  static async signUpWithEmail(name: string, email: string, password: string): Promise<User> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const users = this.getUsers()
    if (users.find((u) => u.email === email)) {
      throw new Error("User with this email already exists")
    }

    const user: User = {
      id: "",
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      authMethod: "email",
      lastLogin: new Date().toISOString(),
      preferences: {
        theme: "light",
        notifications: true,
        moodReminders: true,
      },
    }

    const savedUser = this.saveUser(user)
    this.createSession(savedUser)

    return savedUser
  }

  static async signInWithOAuth(provider: "google" | "github"): Promise<User> {
    // Simulate OAuth flow
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Mock OAuth user data
    const mockUser: User = {
      id: "",
      name: provider === "google" ? "Google User" : "GitHub User",
      email: `user@${provider}.com`,
      avatar:
        provider === "google"
          ? "https://lh3.googleusercontent.com/a/default-user=s96-c"
          : "https://github.com/identicons/user.png",
      authMethod: provider,
      lastLogin: new Date().toISOString(),
      preferences: {
        theme: "light",
        notifications: true,
        moodReminders: true,
      },
    }

    const users = this.getUsers()
    const existingUser = users.find((u) => u.email === mockUser.email)

    if (existingUser) {
      existingUser.lastLogin = mockUser.lastLogin
      existingUser.authMethod = provider
      this.saveUser(existingUser)
      this.createSession(existingUser)
      return existingUser
    } else {
      const savedUser = this.saveUser(mockUser)
      this.createSession(savedUser)
      return savedUser
    }
  }

  static logout(): void {
    this.clearSession()
  }

  static getCurrentUser(): User | null {
    if (typeof window === "undefined") return null
    const session = this.getSession()
    if (!session) return null
    const users = this.getUsers()
    let user = users.find((u: any) => u.id === session.userId)
    if (!user) {
      user = users.find((u: any) => u.email === session.email)
    }
    return user || null
  }

  static updateUserById(
    userId: string,
    updates: Partial<Pick<User, "name" | "email" | "phone" | "avatar" | "preferences">>,
  ): User {
    if (typeof window === "undefined") throw new Error("Unavailable on server")
    const users = this.getUsers()
    const idx = users.findIndex((u: any) => u.id === userId)
    if (idx < 0) {
      throw new Error("User not found")
    }

    // Prevent duplicate emails if email is changing
    if (updates.email && updates.email !== users[idx].email) {
      const emailTaken = users.some(
        (u: any, i: number) => i !== idx && u.email?.toLowerCase() === updates.email?.toLowerCase(),
      )
      if (emailTaken) {
        throw new Error("Another account already uses this email")
      }
    }

    const updated: User = { ...users[idx], ...updates }
    users[idx] = updated
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users))
    return updated
  }

  static updateSessionAfterProfileChange(updatedUser: User): void {
    if (typeof window === "undefined") return
    const session = this.getSession()
    if (!session) return
    const newSession = {
      ...session,
      email: updatedUser.email,
      name: updatedUser.name,
    }
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(newSession))
  }
}
