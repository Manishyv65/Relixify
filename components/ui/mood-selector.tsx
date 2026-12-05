"use client"

import { useState } from "react"
import { Button } from "./button"
import { cn } from "@/lib/utils"

const moods = [
  { emoji: "😊", label: "Great", value: "great", color: "text-green-500" },
  { emoji: "🙂", label: "Good", value: "good", color: "text-blue-500" },
  { emoji: "😐", label: "Okay", value: "okay", color: "text-yellow-500" },
  { emoji: "😟", label: "Not Good", value: "not-good", color: "text-orange-500" },
  { emoji: "😢", label: "Bad", value: "bad", color: "text-red-500" },
]

interface MoodSelectorProps {
  onMoodSelect: (mood: string) => void
  selectedMood?: string
  className?: string
}

export function MoodSelector({ onMoodSelect, selectedMood, className }: MoodSelectorProps) {
  const [hoveredMood, setHoveredMood] = useState<string | null>(null)

  return (
    <div className={cn("flex justify-center space-x-2", className)}>
      {moods.map((mood) => (
        <Button
          key={mood.value}
          variant={selectedMood === mood.value ? "default" : "outline"}
          size="lg"
          className={cn(
            "flex flex-col items-center p-4 h-auto transition-all duration-200",
            selectedMood === mood.value && "bg-primary text-primary-foreground",
            hoveredMood === mood.value && "scale-110",
          )}
          onClick={() => onMoodSelect(mood.value)}
          onMouseEnter={() => setHoveredMood(mood.value)}
          onMouseLeave={() => setHoveredMood(null)}
        >
          <span className="text-2xl mb-1">{mood.emoji}</span>
          <span className="text-xs">{mood.label}</span>
        </Button>
      ))}
    </div>
  )
}
