"use client"

import { useState, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"

type Media = { type: "image" | "video" | "audio"; src: string; alt?: string }

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSubmit: (content: string, tags: string[], media?: Media) => Promise<void> | void
  suggestedTags: string[]
}

export function NewPostModal({ open, onOpenChange, onSubmit, suggestedTags }: Props) {
  const [content, setContent] = useState("")
  const [media, setMedia] = useState<Media | undefined>(undefined)
  const [tagInput, setTagInput] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const fileRef = useRef<HTMLInputElement | null>(null)

  const addTag = (t: string) => {
    const v = t.trim().toLowerCase()
    if (!v) return
    if (tags.includes(v)) return
    setTags([...tags, v])
    setTagInput("")
  }

  const handleFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result)
      let type: Media["type"] = "image"
      if (file.type.startsWith("video")) type = "video"
      else if (file.type.startsWith("audio")) type = "audio"
      setMedia({ type, src, alt: file.name })
    }
    reader.readAsDataURL(file)
  }

  const submit = async () => {
    if (!content.trim()) return
    await onSubmit(content.trim(), tags, media)
    setContent("")
    setMedia(undefined)
    setTags([])
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Post</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Textarea
            placeholder="Share your thoughts, tips, or a question..."
            className="min-h-[120px]"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          <div className="space-y-2">
            <Label htmlFor="file">Attach media (optional)</Label>
            <Input
              id="file"
              type="file"
              ref={fileRef}
              accept="image/*,video/*,audio/*"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleFile(f)
              }}
            />
            {media && (
              <div className="text-sm text-muted-foreground">
                Attached: {media.alt} ({media.type})
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Add tags</Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. mindfulness"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addTag(tagInput)
                  }
                }}
              />
              <Button variant="secondary" onClick={() => addTag(tagInput)}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <Badge key={t} variant="secondary">
                  #{t}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {suggestedTags.map((t) => (
                <Button key={t} variant="outline" size="sm" onClick={() => addTag(t)}>
                  #{t}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={!content.trim()}>
              Post
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
