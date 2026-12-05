"use client"

import type { ReactNode } from "react"
import { GlassCard } from "@/components/ui/glass-card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface PreferenceCardProps {
  title: string
  description?: string
  badge?: string
  badgeVariant?: "default" | "secondary" | "destructive" | "outline"
  children: ReactNode
  className?: string
}

export function PreferenceCard({
  title,
  description,
  badge,
  badgeVariant = "secondary",
  children,
  className,
}: PreferenceCardProps) {
  return (
    <GlassCard className={cn("p-6", className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-medium text-foreground">{title}</h3>
          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
        </div>
        {badge && <Badge variant={badgeVariant}>{badge}</Badge>}
      </div>
      {children}
    </GlassCard>
  )
}
