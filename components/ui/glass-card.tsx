import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface GlassCardProps {
  children: ReactNode
  className?: string
  variant?: "default" | "strong"
  mood?: "calm" | "energetic" | "peaceful" | "stressed"
}

export function GlassCard({ children, className, variant = "default", mood }: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl shadow-lg transition-all duration-300",
        variant === "default"
          ? "glass"
          : "backdrop-blur-lg bg-card/90 border border-border/30 transition-all duration-300",
        mood && `mood-${mood}`,
        className,
      )}
    >
      {children}
    </div>
  )
}
