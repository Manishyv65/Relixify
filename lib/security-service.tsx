export interface SecuritySession {
  id: string
  deviceName: string
  browser: string
  os: string
  location: string
  ipAddress: string
  lastActive: string
  isCurrent: boolean
  createdAt: string
}

export interface SecurityEvent {
  id: string
  type: "login" | "logout" | "password_change" | "2fa_enabled" | "2fa_disabled" | "suspicious_activity"
  description: string
  timestamp: string
  ipAddress: string
  location: string
  deviceInfo: string
  severity: "low" | "medium" | "high"
}

export interface TwoFactorSetup {
  secret: string
  qrCode: string
  backupCodes: string[]
}

export class SecurityService {
  private static readonly SESSIONS_KEY = "relixify_sessions"
  private static readonly SECURITY_EVENTS_KEY = "relixify_security_events"
  private static readonly TWO_FACTOR_KEY = "relixify_2fa"

  // Session Management
  static getSessions(): SecuritySession[] {
    if (typeof window === "undefined") return []

    try {
      const stored = localStorage.getItem(this.SESSIONS_KEY)
      if (!stored) return this.getDefaultSessions()

      return JSON.parse(stored)
    } catch (error) {
      console.error("Failed to load sessions:", error)
      return this.getDefaultSessions()
    }
  }

  static revokeSession(sessionId: string): boolean {
    try {
      const sessions = this.getSessions()
      const updatedSessions = sessions.filter((session) => session.id !== sessionId)

      localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(updatedSessions))

      // Log security event
      this.logSecurityEvent({
        type: "logout",
        description: "Session revoked manually",
        severity: "low",
      })

      return true
    } catch (error) {
      console.error("Failed to revoke session:", error)
      return false
    }
  }

  static revokeAllSessions(): boolean {
    try {
      const sessions = this.getSessions()
      const currentSession = sessions.find((s) => s.isCurrent)

      // Keep only current session
      const updatedSessions = currentSession ? [currentSession] : []

      localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(updatedSessions))

      this.logSecurityEvent({
        type: "logout",
        description: "All sessions revoked",
        severity: "medium",
      })

      return true
    } catch (error) {
      console.error("Failed to revoke all sessions:", error)
      return false
    }
  }

  // Security Events
  static getSecurityEvents(): SecurityEvent[] {
    if (typeof window === "undefined") return []

    try {
      const stored = localStorage.getItem(this.SECURITY_EVENTS_KEY)
      if (!stored) return this.getDefaultSecurityEvents()

      return JSON.parse(stored)
    } catch (error) {
      console.error("Failed to load security events:", error)
      return this.getDefaultSecurityEvents()
    }
  }

  static logSecurityEvent(
    event: Omit<SecurityEvent, "id" | "timestamp" | "ipAddress" | "location" | "deviceInfo">,
  ): void {
    try {
      const events = this.getSecurityEvents()
      const newEvent: SecurityEvent = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        ipAddress: "192.168.1.100", // Mock IP
        location: "San Francisco, CA",
        deviceInfo: this.getDeviceInfo(),
        ...event,
      }

      events.unshift(newEvent)

      // Keep only last 50 events
      const trimmedEvents = events.slice(0, 50)

      localStorage.setItem(this.SECURITY_EVENTS_KEY, JSON.stringify(trimmedEvents))
    } catch (error) {
      console.error("Failed to log security event:", error)
    }
  }

  // Two-Factor Authentication
  static setupTwoFactor(): TwoFactorSetup {
    const secret = this.generateSecret()
    const qrCode = this.generateQRCode(secret)
    const backupCodes = this.generateBackupCodes()

    return {
      secret,
      qrCode,
      backupCodes,
    }
  }

  static enableTwoFactor(secret: string, verificationCode: string): boolean {
    // In a real app, verify the code against the secret
    if (this.verifyTOTP(secret, verificationCode)) {
      const twoFactorData = {
        enabled: true,
        secret,
        backupCodes: this.generateBackupCodes(),
        enabledAt: new Date().toISOString(),
      }

      localStorage.setItem(this.TWO_FACTOR_KEY, JSON.stringify(twoFactorData))

      this.logSecurityEvent({
        type: "2fa_enabled",
        description: "Two-factor authentication enabled",
        severity: "low",
      })

      return true
    }

    return false
  }

  static disableTwoFactor(): boolean {
    try {
      localStorage.removeItem(this.TWO_FACTOR_KEY)

      this.logSecurityEvent({
        type: "2fa_disabled",
        description: "Two-factor authentication disabled",
        severity: "medium",
      })

      return true
    } catch (error) {
      console.error("Failed to disable 2FA:", error)
      return false
    }
  }

  static isTwoFactorEnabled(): boolean {
    try {
      const stored = localStorage.getItem(this.TWO_FACTOR_KEY)
      if (!stored) return false

      const data = JSON.parse(stored)
      return data.enabled === true
    } catch (error) {
      return false
    }
  }

  static getTwoFactorBackupCodes(): string[] {
    try {
      const stored = localStorage.getItem(this.TWO_FACTOR_KEY)
      if (!stored) return []

      const data = JSON.parse(stored)
      return data.backupCodes || []
    } catch (error) {
      return []
    }
  }

  static regenerateBackupCodes(): string[] {
    try {
      const stored = localStorage.getItem(this.TWO_FACTOR_KEY)
      if (!stored) return []

      const data = JSON.parse(stored)
      const newBackupCodes = this.generateBackupCodes()

      data.backupCodes = newBackupCodes
      localStorage.setItem(this.TWO_FACTOR_KEY, JSON.stringify(data))

      this.logSecurityEvent({
        type: "2fa_enabled",
        description: "Backup codes regenerated",
        severity: "low",
      })

      return newBackupCodes
    } catch (error) {
      console.error("Failed to regenerate backup codes:", error)
      return []
    }
  }

  // Password Security
  static checkPasswordStrength(password: string): {
    score: number
    feedback: string[]
    isStrong: boolean
  } {
    const feedback: string[] = []
    let score = 0

    if (password.length >= 8) score++
    else feedback.push("Use at least 8 characters")

    if (/[A-Z]/.test(password)) score++
    else feedback.push("Include uppercase letters")

    if (/[a-z]/.test(password)) score++
    else feedback.push("Include lowercase letters")

    if (/[0-9]/.test(password)) score++
    else feedback.push("Include numbers")

    if (/[^A-Za-z0-9]/.test(password)) score++
    else feedback.push("Include special characters")

    if (password.length >= 12) score++

    // Check for common patterns
    if (/(.)\1{2,}/.test(password)) {
      feedback.push("Avoid repeated characters")
      score = Math.max(0, score - 1)
    }

    if (/123|abc|qwe/i.test(password)) {
      feedback.push("Avoid common sequences")
      score = Math.max(0, score - 1)
    }

    return {
      score,
      feedback,
      isStrong: score >= 4,
    }
  }

  static isPasswordCompromised(password: string): Promise<boolean> {
    // In a real app, check against Have I Been Pwned API
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock check - in reality, hash the password and check against breach database
        const commonPasswords = ["password", "123456", "password123", "admin", "qwerty"]
        resolve(commonPasswords.includes(password.toLowerCase()))
      }, 500)
    })
  }

  // Private helper methods
  private static getDefaultSessions(): SecuritySession[] {
    return [
      {
        id: "current",
        deviceName: "MacBook Pro",
        browser: "Chrome 120",
        os: "macOS 14.1",
        location: "San Francisco, CA",
        ipAddress: "192.168.1.100",
        lastActive: new Date().toISOString(),
        isCurrent: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
      },
      {
        id: "mobile",
        deviceName: "iPhone 15 Pro",
        browser: "Safari Mobile",
        os: "iOS 17.1",
        location: "San Francisco, CA",
        ipAddress: "192.168.1.101",
        lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        isCurrent: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
      },
      {
        id: "work",
        deviceName: "Work Laptop",
        browser: "Firefox 119",
        os: "Windows 11",
        location: "San Francisco, CA",
        ipAddress: "10.0.0.50",
        lastActive: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
        isCurrent: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3 days ago
      },
    ]
  }

  private static getDefaultSecurityEvents(): SecurityEvent[] {
    return [
      {
        id: "1",
        type: "login",
        description: "Successful login",
        timestamp: new Date().toISOString(),
        ipAddress: "192.168.1.100",
        location: "San Francisco, CA",
        deviceInfo: "Chrome on macOS",
        severity: "low",
      },
      {
        id: "2",
        type: "password_change",
        description: "Password changed successfully",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        ipAddress: "192.168.1.100",
        location: "San Francisco, CA",
        deviceInfo: "Chrome on macOS",
        severity: "medium",
      },
    ]
  }

  private static generateSecret(): string {
    // Generate a base32 secret for TOTP
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
    let secret = ""
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return secret
  }

  private static generateQRCode(secret: string): string {
    // In a real app, generate actual QR code
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="white"/>
        <text x="100" y="100" text-anchor="middle" font-family="monospace" font-size="12">
          QR Code for: ${secret.slice(0, 8)}...
        </text>
      </svg>
    `)}`
  }

  private static generateBackupCodes(): string[] {
    const codes: string[] = []
    for (let i = 0; i < 10; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase()
      codes.push(code)
    }
    return codes
  }

  private static verifyTOTP(secret: string, code: string): boolean {
    // Mock verification - in a real app, use a proper TOTP library
    return code.length === 6 && /^\d{6}$/.test(code)
  }

  private static getDeviceInfo(): string {
    if (typeof window === "undefined") return "Unknown Device"

    const ua = navigator.userAgent
    let browser = "Unknown Browser"
    let os = "Unknown OS"

    // Detect browser
    if (ua.includes("Chrome")) browser = "Chrome"
    else if (ua.includes("Firefox")) browser = "Firefox"
    else if (ua.includes("Safari")) browser = "Safari"
    else if (ua.includes("Edge")) browser = "Edge"

    // Detect OS
    if (ua.includes("Mac")) os = "macOS"
    else if (ua.includes("Windows")) os = "Windows"
    else if (ua.includes("Linux")) os = "Linux"
    else if (ua.includes("iPhone")) os = "iOS"
    else if (ua.includes("Android")) os = "Android"

    return `${browser} on ${os}`
  }
}
