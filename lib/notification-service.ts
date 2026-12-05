export interface Notification {
  id: string
  title: string
  message: string
  type: "info" | "success" | "warning" | "error" | "wellness" | "security" | "achievement"
  category: "system" | "wellness" | "security" | "social" | "billing" | "updates"
  timestamp: string
  read: boolean
  actionUrl?: string
  actionLabel?: string
  priority: "low" | "medium" | "high"
  persistent?: boolean
  expiresAt?: string
}

export interface NotificationPreferences {
  email: boolean
  push: boolean
  sms: boolean
  marketing: boolean
  security: boolean
  updates: boolean
  wellness: boolean
  achievements: boolean
  social: boolean
  billing: boolean
}

export class NotificationService {
  private static readonly NOTIFICATIONS_KEY = "relixify_notifications"
  private static readonly PREFERENCES_KEY = "relixify_notification_preferences"
  private static listeners: ((notifications: Notification[]) => void)[] = []

  // Core notification management
  static getNotifications(): Notification[] {
    if (typeof window === "undefined") return []

    try {
      const stored = localStorage.getItem(this.NOTIFICATIONS_KEY)
      if (!stored) return this.getDefaultNotifications()

      const notifications = JSON.parse(stored)

      // Filter out expired notifications
      const now = new Date()
      const validNotifications = notifications.filter((n: Notification) => !n.expiresAt || new Date(n.expiresAt) > now)

      // Save filtered notifications back
      if (validNotifications.length !== notifications.length) {
        this.saveNotifications(validNotifications)
      }

      return validNotifications
    } catch (error) {
      console.error("Failed to load notifications:", error)
      return this.getDefaultNotifications()
    }
  }

  static addNotification(notification: Omit<Notification, "id" | "timestamp" | "read">): void {
    const newNotification: Notification = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification,
    }

    const notifications = this.getNotifications()
    notifications.unshift(newNotification)

    // Keep only last 100 notifications
    const trimmedNotifications = notifications.slice(0, 100)

    this.saveNotifications(trimmedNotifications)
    this.notifyListeners(trimmedNotifications)

    // Show browser notification if enabled
    this.showBrowserNotification(newNotification)
  }

  static markAsRead(notificationId: string): void {
    const notifications = this.getNotifications()
    const notification = notifications.find((n) => n.id === notificationId)

    if (notification) {
      notification.read = true
      this.saveNotifications(notifications)
      this.notifyListeners(notifications)
    }
  }

  static markAllAsRead(): void {
    const notifications = this.getNotifications()
    notifications.forEach((n) => (n.read = true))
    this.saveNotifications(notifications)
    this.notifyListeners(notifications)
  }

  static deleteNotification(notificationId: string): void {
    const notifications = this.getNotifications()
    const filteredNotifications = notifications.filter((n) => n.id !== notificationId)
    this.saveNotifications(filteredNotifications)
    this.notifyListeners(filteredNotifications)
  }

  static clearAllNotifications(): void {
    this.saveNotifications([])
    this.notifyListeners([])
  }

  // Notification scheduling and wellness reminders
  static scheduleWellnessReminders(preferences: any): void {
    // Clear existing reminders
    this.clearScheduledReminders()

    if (preferences.wellness?.dailyMoodReminder) {
      this.scheduleDailyReminder(
        "mood",
        preferences.wellness.moodReminderTime || "09:00",
        "Time for your daily mood check-in",
        "How are you feeling today? Take a moment to log your mood.",
        "/mood-tracker",
      )
    }

    if (preferences.wellness?.journalReminder) {
      this.scheduleDailyReminder(
        "journal",
        preferences.wellness.journalReminderTime || "21:00",
        "Journal reminder",
        "Take a few minutes to reflect on your day and write in your journal.",
        "/journal",
      )
    }

    if (preferences.wellness?.weeklyReports) {
      this.scheduleWeeklyReport()
    }
  }

  static sendWellnessNotification(type: "mood" | "journal" | "meditation" | "achievement", data?: any): void {
    const notifications = {
      mood: {
        title: "Daily Mood Check-in",
        message: "How are you feeling today? Take a moment to log your mood.",
        actionUrl: "/mood-tracker",
        actionLabel: "Log Mood",
      },
      journal: {
        title: "Journal Time",
        message: "Reflect on your day and capture your thoughts in your journal.",
        actionUrl: "/journal",
        actionLabel: "Write Entry",
      },
      meditation: {
        title: "Meditation Reminder",
        message: `You're ${data?.streak || 0} days into your meditation streak. Keep it going!`,
        actionUrl: "/meditation",
        actionLabel: "Meditate Now",
      },
      achievement: {
        title: "Achievement Unlocked!",
        message: data?.message || "You've reached a new milestone in your wellness journey.",
        actionUrl: "/achievements",
        actionLabel: "View Achievement",
      },
    }

    const notification = notifications[type]
    if (notification) {
      this.addNotification({
        ...notification,
        type: "wellness",
        category: "wellness",
        priority: "medium",
      })
    }
  }

  static sendSecurityNotification(type: "login" | "password_change" | "2fa" | "suspicious", data?: any): void {
    const notifications = {
      login: {
        title: "New Login Detected",
        message: `Someone signed in to your account from ${data?.location || "unknown location"}.`,
        priority: "high" as const,
      },
      password_change: {
        title: "Password Changed",
        message: "Your password was successfully changed. If this wasn't you, contact support immediately.",
        priority: "high" as const,
      },
      "2fa": {
        title: "Two-Factor Authentication",
        message: data?.enabled ? "2FA has been enabled on your account." : "2FA has been disabled on your account.",
        priority: "medium" as const,
      },
      suspicious: {
        title: "Suspicious Activity Detected",
        message: "We detected unusual activity on your account. Please review your recent activity.",
        priority: "high" as const,
        actionUrl: "/settings?tab=security",
        actionLabel: "Review Activity",
      },
    }

    const notification = notifications[type]
    if (notification) {
      this.addNotification({
        ...notification,
        type: "security",
        category: "security",
      })
    }
  }

  // Browser notification support
  static async requestPermission(): Promise<boolean> {
    if (!("Notification" in window)) {
      return false
    }

    if (Notification.permission === "granted") {
      return true
    }

    if (Notification.permission === "denied") {
      return false
    }

    const permission = await Notification.requestPermission()
    return permission === "granted"
  }

  static isNotificationSupported(): boolean {
    return "Notification" in window
  }

  static getNotificationPermission(): NotificationPermission {
    if (!("Notification" in window)) {
      return "denied"
    }
    return Notification.permission
  }

  // Event listeners
  static addListener(callback: (notifications: Notification[]) => void): () => void {
    this.listeners.push(callback)

    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback)
      if (index > -1) {
        this.listeners.splice(index, 1)
      }
    }
  }

  // Statistics
  static getNotificationStats(): {
    total: number
    unread: number
    byCategory: Record<string, number>
    byType: Record<string, number>
  } {
    const notifications = this.getNotifications()

    const stats = {
      total: notifications.length,
      unread: notifications.filter((n) => !n.read).length,
      byCategory: {} as Record<string, number>,
      byType: {} as Record<string, number>,
    }

    notifications.forEach((n) => {
      stats.byCategory[n.category] = (stats.byCategory[n.category] || 0) + 1
      stats.byType[n.type] = (stats.byType[n.type] || 0) + 1
    })

    return stats
  }

  // Private helper methods
  private static saveNotifications(notifications: Notification[]): void {
    try {
      localStorage.setItem(this.NOTIFICATIONS_KEY, JSON.stringify(notifications))
    } catch (error) {
      console.error("Failed to save notifications:", error)
    }
  }

  private static notifyListeners(notifications: Notification[]): void {
    this.listeners.forEach((callback) => {
      try {
        callback(notifications)
      } catch (error) {
        console.error("Notification listener error:", error)
      }
    })
  }

  private static showBrowserNotification(notification: Notification): void {
    if (Notification.permission !== "granted") return

    try {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: "/icon-192x192.png",
        badge: "/icon-192x192.png",
        tag: notification.id,
        requireInteraction: notification.priority === "high",
        silent: notification.priority === "low",
      })

      browserNotification.onclick = () => {
        window.focus()
        if (notification.actionUrl) {
          window.location.href = notification.actionUrl
        }
        browserNotification.close()
      }

      // Auto-close after 5 seconds for non-persistent notifications
      if (!notification.persistent) {
        setTimeout(() => browserNotification.close(), 5000)
      }
    } catch (error) {
      console.error("Failed to show browser notification:", error)
    }
  }

  private static scheduleDailyReminder(
    type: string,
    time: string,
    title: string,
    message: string,
    actionUrl?: string,
  ): void {
    // In a real app, this would integrate with a proper scheduling service
    console.log(`Scheduled daily ${type} reminder for ${time}`)

    // For demo purposes, we'll simulate a reminder
    setTimeout(() => {
      this.addNotification({
        title,
        message,
        type: "wellness",
        category: "wellness",
        priority: "medium",
        actionUrl,
        actionLabel: "Take Action",
      })
    }, 5000) // Show after 5 seconds for demo
  }

  private static scheduleWeeklyReport(): void {
    console.log("Scheduled weekly wellness report")

    // Simulate weekly report
    setTimeout(() => {
      this.addNotification({
        title: "Your Weekly Wellness Report",
        message: "Your wellness summary for this week is ready. See how you're progressing!",
        type: "info",
        category: "wellness",
        priority: "low",
        actionUrl: "/reports",
        actionLabel: "View Report",
      })
    }, 10000) // Show after 10 seconds for demo
  }

  private static clearScheduledReminders(): void {
    // In a real app, clear any existing scheduled notifications
    console.log("Cleared existing scheduled reminders")
  }

  private static getDefaultNotifications(): Notification[] {
    return [
      {
        id: "welcome",
        title: "Welcome to Relixify!",
        message: "Your mental wellness journey starts here. Explore our features and start tracking your mood.",
        type: "info",
        category: "system",
        timestamp: new Date().toISOString(),
        read: false,
        priority: "medium",
        actionUrl: "/dashboard",
        actionLabel: "Get Started",
      },
      {
        id: "mood-reminder",
        title: "Daily Mood Check-in",
        message: "How are you feeling today? Take a moment to log your mood.",
        type: "wellness",
        category: "wellness",
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
        read: false,
        priority: "medium",
        actionUrl: "/mood-tracker",
        actionLabel: "Log Mood",
      },
    ]
  }
}
