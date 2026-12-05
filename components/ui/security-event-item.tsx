"use client"

import { Badge } from "@/components/ui/badge"
import type { SecurityEvent } from "@/lib/security-service"
import { Shield, AlertTriangle, Info, LogOut, Key } from "lucide-react"

interface SecurityEventItemProps {
  event: SecurityEvent
}

export function SecurityEventItem({ event }: SecurityEventItemProps) {
  const getIcon = () => {
    switch (event.type) {
      case "login":
        return <LogOut className="w-4 h-4 text-green-500" />
      case "logout":
        return <LogOut className="w-4 h-4 text-orange-500" />
      case "password_change":
        return <Key className="w-4 h-4 text-blue-500" />
      case "2fa_enabled":
      case "2fa_disabled":
        return <Shield className="w-4 h-4 text-purple-500" />
      case "suspicious_activity":
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      default:
        return <Info className="w-4 h-4 text-gray-500" />
    }
  }

  const getSeverityColor = () => {
    switch (event.severity) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
      default:
        return "outline"
    }
  }

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border">
      <div className="mt-0.5">{getIcon()}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <p className="font-medium text-sm">{event.description}</p>
          <Badge variant={getSeverityColor()} className="text-xs">
            {event.severity}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground space-y-1">
          <p>{new Date(event.timestamp).toLocaleString()}</p>
          <p>
            {event.deviceInfo} • {event.location}
          </p>
          <p>IP: {event.ipAddress}</p>
        </div>
      </div>
    </div>
  )
}
