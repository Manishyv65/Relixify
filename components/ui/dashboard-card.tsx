"use client"

import { cn } from "@/lib/utils"
import { GlassCard } from "./glass-card"
import type { ReactNode } from "react"

interface DashboardCardProps {
  title: string
  subtitle?: string
  icon?: ReactNode
  children: ReactNode
  className?: string
  mood?: "calm" | "energetic" | "peaceful" | "stressed"
  onClick?: () => void
}

export function DashboardCard({ title, subtitle, icon, children, className, mood, onClick }: DashboardCardProps) {
  return (
    <GlassCard
      className={cn(
        "p-6 hover:scale-105 transition-all duration-300 cursor-pointer",
        onClick && "hover:shadow-lg",
        className,
      )}
      mood={mood}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-card-foreground mb-1">{title}</h3>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {icon && <div className="text-primary ml-4">{icon}</div>}
      </div>
      {children}
    </GlassCard>
  )
}
