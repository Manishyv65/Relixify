"use client"

import { useState, useEffect, createContext, useContext, type ReactNode } from "react"
import { PreferencesService, type UserPreferences } from "@/lib/preferences-service"

interface PreferencesContextType {
  preferences: UserPreferences
  updatePreferences: <K extends keyof UserPreferences>(category: K, updates: Partial<UserPreferences[K]>) => void
  resetPreferences: () => void
  exportPreferences: () => string
  importPreferences: (data: string) => boolean
  isLoading: boolean
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(PreferencesService.getPreferences())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load preferences on mount
    const loadedPreferences = PreferencesService.getPreferences()
    setPreferences(loadedPreferences)
    setIsLoading(false)

    // Listen for preference changes from other tabs/windows
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "relixify_preferences" && e.newValue) {
        try {
          const newPreferences = JSON.parse(e.newValue)
          setPreferences(newPreferences)
        } catch (error) {
          console.error("Failed to parse preferences from storage:", error)
        }
      }
    }

    // Listen for custom preference change events
    const handlePreferencesChange = (e: CustomEvent<UserPreferences>) => {
      setPreferences(e.detail)
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("preferencesChanged", handlePreferencesChange as EventListener)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("preferencesChanged", handlePreferencesChange as EventListener)
    }
  }, [])

  const updatePreferences = <K extends keyof UserPreferences>(category: K, updates: Partial<UserPreferences[K]>) => {
    const newPreferences = {
      ...preferences,
      [category]: {
        ...preferences[category],
        ...updates,
      },
    }

    setPreferences(newPreferences)
    PreferencesService.savePreferences(newPreferences)

    // Schedule notifications if wellness preferences changed
    if (category === "wellness") {
      PreferencesService.scheduleNotifications(newPreferences)
    }
  }

  const resetPreferences = () => {
    PreferencesService.resetToDefaults()
    const defaultPreferences = PreferencesService.getPreferences()
    setPreferences(defaultPreferences)
  }

  const exportPreferences = () => {
    return PreferencesService.exportPreferences()
  }

  const importPreferences = (data: string) => {
    const success = PreferencesService.importPreferences(data)
    if (success) {
      const newPreferences = PreferencesService.getPreferences()
      setPreferences(newPreferences)
    }
    return success
  }

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        updatePreferences,
        resetPreferences,
        exportPreferences,
        importPreferences,
        isLoading,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (context === undefined) {
    throw new Error("usePreferences must be used within a PreferencesProvider")
  }
  return context
}
