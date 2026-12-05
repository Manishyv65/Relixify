"use client"

import type { JournalEntry } from "@/lib/journal-data"
import { moodColors, moodEmojis } from "@/lib/journal-data"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, Lock, Globe, Calendar, Tag } from "lucide-react"
import { cn } from "@/lib/utils"

interface JournalEntryCardProps {
  entry: JournalEntry
  onEdit: (entry: JournalEntry) => void
  onDelete: (id: string) => void
  className?: string
}

export function JournalEntryCard({ entry, onEdit, onDelete, className }: JournalEntryCardProps) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <GlassCard className={cn("p-6 hover:shadow-lg transition-all duration-300", className)}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div
              className={cn(
                "w-8 h-8 rounded-full bg-gradient-to-r flex items-center justify-center text-white text-sm",
                moodColors[entry.mood],
              )}
            >
              {moodEmojis[entry.mood]}
            </div>
            <div>
              <h3 className="font-semibold text-lg text-balance">{entry.title}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(entry.createdAt)}</span>
                <span>•</span>
                <span>{formatTime(entry.createdAt)}</span>
                {entry.isPrivate ? <Lock className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => onEdit(entry)} className="h-8 w-8 p-0">
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(entry.id)}
            className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Content Preview */}
      <div className="mb-4">
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{entry.content}</p>
      </div>

      {/* Gratitude */}
      {entry.gratitude && entry.gratitude.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-2 text-green-600 dark:text-green-400">Grateful for:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            {entry.gratitude.slice(0, 2).map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
            {entry.gratitude.length > 2 && <li className="text-xs opacity-60">+{entry.gratitude.length - 2} more</li>}
          </ul>
        </div>
      )}

      {/* Goals */}
      {entry.goals && entry.goals.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-2 text-blue-600 dark:text-blue-400">Goals:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            {entry.goals.slice(0, 2).map((goal, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>{goal}</span>
              </li>
            ))}
            {entry.goals.length > 2 && <li className="text-xs opacity-60">+{entry.goals.length - 2} more</li>}
          </ul>
        </div>
      )}

      {/* Tags */}
      {entry.tags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Tag className="h-3 w-3 text-muted-foreground" />
          {entry.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          {entry.tags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{entry.tags.length - 3}
            </Badge>
          )}
        </div>
      )}
    </GlassCard>
  )
}
