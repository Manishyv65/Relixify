"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Notification } from "@/lib/notification-service"
import { Heart, Shield, Award, Info, AlertTriangle, CheckCircle, X, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"

interface NotificationItemProps {
  notification: Notification
  onMarkAsRead: (id: string) => void
  onDelete: (id: string) => void
  onAction?: (url: string) => void
}

export function NotificationItem({ notification, onMarkAsRead, onDelete, onAction }: NotificationItemProps) {
  const getIcon = () => {
    switch (notification.type) {
      case "wellness":
        return <Heart className="w-4 h-4 text-pink-500" />
      case "security":
        return <Shield className="w-4 h-4 text-red-500" />
      case "achievement":
        return <Award className="w-4 h-4 text-yellow-500" />
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-orange-500" />
      case "error":
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      case "info":
      default:
        return <Info className="w-4 h-4 text-blue-500" />
    }
  }

  const getPriorityColor = () => {
    switch (notification.priority) {
      case "high":
        return "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20"
      case "medium":
        return "border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20"
      case "low":
      default:
        return "border-border bg-card"
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  const handleAction = () => {
    if (notification.actionUrl && onAction) {
      onAction(notification.actionUrl)
    }
    if (!notification.read) {
      onMarkAsRead(notification.id)
    }
  }

  const handleMarkAsRead = () => {
    if (!notification.read) {
      onMarkAsRead(notification.id)
    }
  }

  return (
    <div
      className={cn(
        "p-4 rounded-lg border transition-all duration-200",
        getPriorityColor(),
        !notification.read && "ring-1 ring-primary/20",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{getIcon()}</div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h4 className={cn("font-medium text-sm", !notification.read && "font-semibold")}>{notification.title}</h4>
              <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
            </div>

            <div className="flex items-center gap-1 ml-2">
              {!notification.read && <div className="w-2 h-2 bg-primary rounded-full" />}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(notification.id)}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {notification.category}
              </Badge>
              <span className="text-xs text-muted-foreground">{formatTimestamp(notification.timestamp)}</span>
            </div>

            <div className="flex items-center gap-2">
              {notification.actionUrl && (
                <Button variant="outline" size="sm" onClick={handleAction} className="h-7 text-xs bg-transparent">
                  {notification.actionLabel || "View"}
                  <ExternalLink className="w-3 h-3 ml-1" />
                </Button>
              )}

              {!notification.read && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleMarkAsRead}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                  Mark as read
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
