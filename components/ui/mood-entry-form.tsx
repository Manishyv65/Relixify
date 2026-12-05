"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "./button"
import { Textarea } from "./textarea"
import { Label } from "./label"
import { GlassCard } from "./glass-card"
import { MoodSelector } from "./mood-selector"
import { moodTags } from "@/lib/mood-data"
import { Badge } from "./badge"
import { X } from "lucide-react"

interface MoodEntryFormProps {
  onSubmit: (data: { mood: string; intensity: number; note?: string; tags?: string[] }) => void
  onCancel?: () => void
  isLoading?: boolean
}

export function MoodEntryForm({ onSubmit, onCancel, isLoading }: MoodEntryFormProps) {
  const [selectedMood, setSelectedMood] = useState("")
  const [intensity, setIntensity] = useState(5)
  const [note, setNote] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMood) return

    onSubmit({
      mood: selectedMood,
      intensity,
      note: note.trim() || undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
    })

    // Reset form
    setSelectedMood("")
    setIntensity(5)
    setNote("")
    setSelectedTags([])
  }

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-semibold mb-4">How are you feeling?</h3>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Mood Selection */}
        <div>
          <Label className="text-sm font-medium mb-3 block">Select your mood</Label>
          <MoodSelector onMoodSelect={setSelectedMood} selectedMood={selectedMood} />
        </div>

        {/* Intensity Slider */}
        <div>
          <Label className="text-sm font-medium mb-3 block">Intensity: {intensity}/10</Label>
          <input
            type="range"
            min="1"
            max="10"
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Mild</span>
            <span>Intense</span>
          </div>
        </div>

        {/* Tags */}
        <div>
          <Label className="text-sm font-medium mb-3 block">What's influencing your mood? (optional)</Label>
          <div className="flex flex-wrap gap-2 mb-3">
            {moodTags.map((tag) => (
              <Badge
                key={tag}
                variant={selectedTags.includes(tag) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary/10 transition-colors"
                onClick={() => toggleTag(tag)}
              >
                {tag}
                {selectedTags.includes(tag) && <X className="w-3 h-3 ml-1" />}
              </Badge>
            ))}
          </div>
        </div>

        {/* Note */}
        <div>
          <Label htmlFor="note" className="text-sm font-medium mb-3 block">
            Add a note (optional)
          </Label>
          <Textarea
            id="note"
            placeholder="What's on your mind? How was your day?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <Button type="submit" disabled={!selectedMood || isLoading} className="flex-1">
            {isLoading ? "Saving..." : "Save Entry"}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} className="bg-transparent">
              Cancel
            </Button>
          )}
        </div>
      </form>
    </GlassCard>
  )
}
