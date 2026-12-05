export interface UserPreferences {
  theme: "light" | "dark" | "system" | "vercel" | "zen" | "professional" | "games"
  notifications: {
    email: boolean
    push: boolean
    sms: boolean
    marketing: boolean
    security: boolean
    updates: boolean
    moodReminders: boolean
    journalReminders: boolean
    weeklyReports: boolean
    achievements: boolean
  }
  privacy: {
    profileVisibility: "public" | "private" | "friends"
    dataSharing: boolean
    analytics: boolean
    activityStatus: boolean
    showOnlineStatus: boolean
    allowDirectMessages: boolean
  }
  accessibility: {
    reducedMotion: boolean
    highContrast: boolean
    fontSize: "small" | "medium" | "large" | "xl"
    screenReader: boolean
    keyboardNavigation: boolean
    colorBlindSupport: boolean
  }
  wellness: {
    dailyMoodReminder: boolean
    moodReminderTime: string
    journalReminder: boolean
    journalReminderTime: string
    meditationGoal: number
    therapySessionReminders: boolean
    weeklyReports: boolean
    streakNotifications: boolean
  }
  ui: {
    sidebarCollapsed: boolean
    compactMode: boolean
    showAnimations: boolean
    autoSave: boolean
    confirmActions: boolean
    showTooltips: boolean
  }
  data: {
    autoBackup: boolean
    backupFrequency: "daily" | "weekly" | "monthly"
    dataRetention: "1year" | "2years" | "forever"
    exportFormat: "json" | "csv" | "pdf"
  }
}

export class PreferencesService {
  private static readonly STORAGE_KEY = "relixify_preferences"
  private static readonly DEFAULT_PREFERENCES: UserPreferences = {
    theme: "vercel",
    notifications: {
      email: true,
      push: true,
      sms: false,
      marketing: false,
      security: true,
      updates: true,
      moodReminders: true,
      journalReminders: true,
      weeklyReports: true,
      achievements: true,
    },
    privacy: {
      profileVisibility: "private",
      dataSharing: false,
      analytics: true,
      activityStatus: true,
      showOnlineStatus: false,
      allowDirectMessages: true,
    },
    accessibility: {
      reducedMotion: false,
      highContrast: false,
      fontSize: "medium",
      screenReader: false,
      keyboardNavigation: false,
      colorBlindSupport: false,
    },
    wellness: {
      dailyMoodReminder: true,
      moodReminderTime: "09:00",
      journalReminder: true,
      journalReminderTime: "21:00",
      meditationGoal: 20,
      therapySessionReminders: true,
      weeklyReports: true,
      streakNotifications: true,
    },
    ui: {
      sidebarCollapsed: false,
      compactMode: false,
      showAnimations: true,
      autoSave: true,
      confirmActions: true,
      showTooltips: true,
    },
    data: {
      autoBackup: true,
      backupFrequency: "weekly",
      dataRetention: "2years",
      exportFormat: "json",
    },
  }

  static getPreferences(): UserPreferences {
    if (typeof window === "undefined") {
      return this.DEFAULT_PREFERENCES
    }

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      if (!stored) {
        return this.DEFAULT_PREFERENCES
      }

      const parsed = JSON.parse(stored)
      // Merge with defaults to handle new preference additions
      return this.mergeWithDefaults(parsed)
    } catch (error) {
      console.error("Failed to load preferences:", error)
      return this.DEFAULT_PREFERENCES
    }
  }

  static savePreferences(preferences: UserPreferences): void {
    if (typeof window === "undefined") {
      return
    }

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(preferences))

      // Apply theme immediately
      this.applyTheme(preferences.theme)

      // Apply accessibility settings
      this.applyAccessibilitySettings(preferences.accessibility)

      // Dispatch custom event for other components to listen
      window.dispatchEvent(new CustomEvent("preferencesChanged", { detail: preferences }))
    } catch (error) {
      console.error("Failed to save preferences:", error)
    }
  }

  static updatePreference<K extends keyof UserPreferences>(category: K, updates: Partial<UserPreferences[K]>): void {
    const current = this.getPreferences()
    const updated = {
      ...current,
      [category]: {
        ...current[category],
        ...updates,
      },
    }
    this.savePreferences(updated)
  }

  static resetToDefaults(): void {
    this.savePreferences(this.DEFAULT_PREFERENCES)
  }

  static exportPreferences(): string {
    const preferences = this.getPreferences()
    return JSON.stringify(preferences, null, 2)
  }

  static importPreferences(data: string): boolean {
    try {
      const parsed = JSON.parse(data)
      const merged = this.mergeWithDefaults(parsed)
      this.savePreferences(merged)
      return true
    } catch (error) {
      console.error("Failed to import preferences:", error)
      return false
    }
  }

  private static mergeWithDefaults(preferences: any): UserPreferences {
    const merged = { ...this.DEFAULT_PREFERENCES }

    for (const [category, values] of Object.entries(preferences)) {
      if (category in merged && typeof values === "object" && values !== null) {
        merged[category as keyof UserPreferences] = {
          ...merged[category as keyof UserPreferences],
          ...values,
        }
      }
    }

    return merged
  }

  private static applyTheme(theme: UserPreferences["theme"]): void {
    document.documentElement.setAttribute("data-theme", theme)
  }

  private static applyAccessibilitySettings(accessibility: UserPreferences["accessibility"]): void {
    const root = document.documentElement

    // Apply reduced motion
    if (accessibility.reducedMotion) {
      root.style.setProperty("--animation-duration", "0.01ms")
    } else {
      root.style.removeProperty("--animation-duration")
    }

    // Apply font size
    const fontSizeMap = {
      small: "14px",
      medium: "16px",
      large: "18px",
      xl: "20px",
    }
    root.style.setProperty("--base-font-size", fontSizeMap[accessibility.fontSize])

    // Apply high contrast
    if (accessibility.highContrast) {
      root.classList.add("high-contrast")
    } else {
      root.classList.remove("high-contrast")
    }
  }

  static scheduleNotifications(preferences: UserPreferences): void {
    // In a real app, this would integrate with a notification service
    if (preferences.wellness.dailyMoodReminder) {
      console.log(`Mood reminder scheduled for ${preferences.wellness.moodReminderTime}`)
    }

    if (preferences.wellness.journalReminder) {
      console.log(`Journal reminder scheduled for ${preferences.wellness.journalReminderTime}`)
    }
  }

  static validatePreferences(preferences: any): boolean {
    try {
      // Basic validation - in a real app, use a schema validator like Zod
      return (
        typeof preferences === "object" &&
        preferences !== null &&
        "theme" in preferences &&
        "notifications" in preferences &&
        "privacy" in preferences &&
        "accessibility" in preferences
      )
    } catch {
      return false
    }
  }
}
