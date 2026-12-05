"use client"

import { useState } from "react"
import type { JournalEntry } from "@/lib/journal-data"
import { moodEmojis, journalPrompts } from "@/lib/journal-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { GlassCard } from "@/components/ui/glass-card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Save, X, Plus, Lightbulb, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface JournalEditorProps {
  entry?: JournalEntry
  onSave: (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => void
  onCancel: () => void
  className?: string
}

export function JournalEditor({ entry, onSave, onCancel, className }: JournalEditorProps) {
  const [title, setTitle] = useState(entry?.title || "")
  const [content, setContent] = useState(entry?.content || "")
  const [mood, setMood] = useState<JournalEntry["mood"]>(entry?.mood || "neutral")
  const [tags, setTags] = useState<string[]>(entry?.tags || [])
  const [newTag, setNewTag] = useState("")
  const [isPrivate, setIsPrivate] = useState(entry?.isPrivate ?? true)
  const [gratitude, setGratitude] = useState<string[]>(entry?.gratitude || ["", "", ""])
  const [goals, setGoals] = useState<string[]>(entry?.goals || ["", ""])
  const [reflections, setReflections] = useState(entry?.reflections || "")
  const [showPrompts, setShowPrompts] = useState(false)

  const moods: Array<{ value: JournalEntry["mood"]; label: string }> = [
    { value: "very-happy", label: "Very Happy" },
    { value: "happy", label: "Happy" },
    { value: "excited", label: "Excited" },
    { value: "neutral", label: "Neutral" },
    { value: "anxious", label: "Anxious" },
    { value: "sad", label: "Sad" },
    { value: "angry", label: "Angry" },
    { value: "very-sad", label: "Very Sad" },
  ]

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return

    onSave({
      title: title.trim(),
      content: content.trim(),
      mood,
      tags,
      isPrivate,
      gratitude: gratitude.filter((g) => g.trim()),
      goals: goals.filter((g) => g.trim()),
      reflections: reflections.trim() || undefined,
    })
  }

  const wordCount = content.split(/\s+/).filter((word) => word.length > 0).length

  const usePrompt = (prompt: string) => {
    if (content.trim()) {
      setContent(content + "\n\n" + prompt)
    } else {
      setContent(prompt)
    }
    setShowPrompts(false)
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{entry ? "Edit Entry" : "New Journal Entry"}</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!title.trim() || !content.trim()}>
            <Save className="h-4 w-4 mr-2" />
            Save Entry
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="p-6">
            {/* Title */}
            <div className="mb-4">
              <Label htmlFor="title" className="text-sm font-medium mb-2 block">
                Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your entry a title..."
                className="bg-background/50"
              />
            </div>

            {/* Writing Prompts */}
            <div className="mb-4">
              <Button variant="outline" size="sm" onClick={() => setShowPrompts(!showPrompts)} className="mb-3">
                <Lightbulb className="h-4 w-4 mr-2" />
                {showPrompts ? "Hide" : "Show"} Writing Prompts
              </Button>

              {showPrompts && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                  {journalPrompts.slice(0, 6).map((prompt) => (
                    <button
                      key={prompt.id}
                      onClick={() => {
                        if (content.trim()) {
                          setContent(content + "\n\n" + prompt.prompt)
                        } else {
                          setContent(prompt.prompt)
                        }
                        setShowPrompts(false)
                      }}
                      className="text-left p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-sm"
                    >
                      <span className="mr-2">{prompt.icon}</span>
                      {prompt.prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="content" className="text-sm font-medium">
                  Your thoughts
                </Label>
                <span className="text-xs text-muted-foreground">{wordCount} words</span>
              </div>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind today? Write freely about your thoughts, feelings, experiences..."
                className="min-h-[300px] bg-background/50 resize-none"
              />
            </div>

            {/* Reflections */}
            <div>
              <Label htmlFor="reflections" className="text-sm font-medium mb-2 block">
                Key Reflections <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="reflections"
                value={reflections}
                onChange={(e) => setReflections(e.target.value)}
                placeholder="What insights or realizations did you have today?"
                className="min-h-[100px] bg-background/50"
              />
            </div>
          </GlassCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Mood Selection */}
          <GlassCard className="p-4">
            <Label className="text-sm font-medium mb-3 block">How are you feeling?</Label>
            <div className="grid grid-cols-2 gap-2">
              {moods.map((moodOption) => (
                <button
                  key={moodOption.value}
                  onClick={() => setMood(moodOption.value)}
                  className={cn(
                    "p-3 rounded-lg border transition-all text-sm",
                    mood === moodOption.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/50 hover:bg-muted/50",
                  )}
                >
                  <div className="text-lg mb-1">{moodEmojis[moodOption.value]}</div>
                  <div className="text-xs">{moodOption.label}</div>
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Gratitude */}
          <GlassCard className="p-4">
            <Label className="text-sm font-medium mb-3 block flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-yellow-500" />
              Gratitude List
            </Label>
            <div className="space-y-2">
              {gratitude.map((item, index) => (
                <Input
                  key={index}
                  value={item}
                  onChange={(e) => {
                    const newGratitude = [...gratitude]
                    newGratitude[index] = e.target.value
                    setGratitude(newGratitude)
                  }}
                  placeholder={`Something you're grateful for...`}
                  className="bg-background/50 text-sm"
                />
              ))}
            </div>
          </GlassCard>

          {/* Goals */}
          <GlassCard className="p-4">
            <Label className="text-sm font-medium mb-3 block">Today's Goals</Label>
            <div className="space-y-2">
              {goals.map((goal, index) => (
                <Input
                  key={index}
                  value={goal}
                  onChange={(e) => {
                    const newGoals = [...goals]
                    newGoals[index] = e.target.value
                    setGoals(newGoals)
                  }}
                  placeholder={`Goal ${index + 1}...`}
                  className="bg-background/50 text-sm"
                />
              ))}
            </div>
          </GlassCard>

          {/* Tags */}
          <GlassCard className="p-4">
            <Label className="text-sm font-medium mb-3 block">Tags</Label>
            <div className="flex gap-2 mb-3">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addTag()}
                placeholder="Add a tag..."
                className="bg-background/50 text-sm"
              />
              <Button size="sm" onClick={addTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                  {tag} ×
                </Badge>
              ))}
            </div>
          </GlassCard>

          {/* Privacy */}
          <GlassCard className="p-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="private" className="text-sm font-medium">
                Private Entry
              </Label>
              <Switch id="private" checked={isPrivate} onCheckedChange={setIsPrivate} />
            </div>
            <p className="text-xs text-muted-foreground mt-2">Private entries are only visible to you</p>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
