"use client"

import { useState, useEffect, createContext, useContext, type ReactNode } from "react"
import { NotificationService, type Notification } from "@/lib/notification-service"
import { usePreferences } from "@/hooks/use-preferences"

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "read">) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  deleteNotification: (id: string) => void
  clearAll: () => void
  requestPermission: () => Promise<boolean>
  isSupported: boolean
  permission: NotificationPermission
  stats: {
    total: number
    unread: number
    byCategory: Record<string, number>
    byType: Record<string, number>
  }
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const { preferences } = usePreferences()

  useEffect(() => {
    // Load initial notifications
    const initialNotifications = NotificationService.getNotifications()
    setNotifications(initialNotifications)

    // Set initial permission state
    setPermission(NotificationService.getNotificationPermission())

    // Listen for notification changes
    const unsubscribe = NotificationService.addListener((updatedNotifications) => {
      setNotifications(updatedNotifications)
    })

    // Schedule wellness reminders based on preferences
    NotificationService.scheduleWellnessReminders(preferences)

    return unsubscribe
  }, [preferences])

  const addNotification = (notification: Omit<Notification, "id" | "timestamp" | "read">) => {
    NotificationService.addNotification(notification)
  }

  const markAsRead = (id: string) => {
    NotificationService.markAsRead(id)
  }

  const markAllAsRead = () => {
    NotificationService.markAllAsRead()
  }

  const deleteNotification = (id: string) => {
    NotificationService.deleteNotification(id)
  }

  const clearAll = () => {
    NotificationService.clearAllNotifications()
  }

  const requestPermission = async () => {
    const granted = await NotificationService.requestPermission()
    setPermission(NotificationService.getNotificationPermission())
    return granted
  }

  const unreadCount = notifications.filter((n) => !n.read).length
  const isSupported = NotificationService.isNotificationSupported()
  const stats = NotificationService.getNotificationStats()

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAll,
        requestPermission,
        isSupported,
        permission,
        stats,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider")
  }
  return context
}
