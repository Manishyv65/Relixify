"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { SecuritySession } from "@/lib/security-service"
import { Monitor, Smartphone, Laptop, X } from "lucide-react"

interface SessionItemProps {
  session: SecuritySession
  onRevoke: (sessionId: string) => void
}

export function SessionItem({ session, onRevoke }: SessionItemProps) {
  const getDeviceIcon = () => {
    if (session.deviceName.toLowerCase().includes("iphone") || session.deviceName.toLowerCase().includes("android")) {
      return <Smartphone className="w-4 h-4" />
    }
    if (session.deviceName.toLowerCase().includes("laptop") || session.deviceName.toLowerCase().includes("macbook")) {
      return <Laptop className="w-4 h-4" />
    }
    return <Monitor className="w-4 h-4" />
  }

  const formatLastActive = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  return (
    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
      <div className="flex items-center gap-3">
        <div className="text-muted-foreground">{getDeviceIcon()}</div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="font-medium">{session.deviceName}</p>
            {session.isCurrent && (
              <Badge variant="secondary" className="text-xs">
                Current
              </Badge>
            )}
          </div>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>
              {session.browser} • {session.os}
            </p>
            <p>
              {session.location} • {session.ipAddress}
            </p>
            <p>Last active: {formatLastActive(session.lastActive)}</p>
          </div>
        </div>
      </div>

      {!session.isCurrent && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onRevoke(session.id)}
          className="text-destructive hover:text-destructive"
        >
          <X className="w-4 h-4 mr-1" />
          Revoke
        </Button>
      )}
    </div>
  )
}
