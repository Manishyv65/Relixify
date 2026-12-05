"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send, Mic, MicOff } from "lucide-react"
import { cn } from "@/lib/utils"

interface ChatInputProps {
  onSendMessage: (message: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
}

export function ChatInput({
  onSendMessage,
  disabled,
  placeholder = "Share what's on your mind...",
  className,
}: ChatInputProps) {
  const [message, setMessage] = useState("")
  const [isListening, setIsListening] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !disabled) {
      onSendMessage(message.trim())
      setMessage("")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const toggleVoiceInput = () => {
    setIsListening(!isListening)
    // Voice input functionality would be implemented here
  }

  return (
    <form onSubmit={handleSubmit} className={cn("flex gap-2 items-end", className)}>
      <div className="flex-1 relative">
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          disabled={disabled}
          className="min-h-[60px] max-h-[120px] resize-none bg-card/40 backdrop-blur-md border-border/50 focus:border-primary/50 transition-colors pr-12"
          rows={2}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={toggleVoiceInput}
          className={cn(
            "absolute right-2 top-2 h-8 w-8 p-0 transition-colors",
            isListening ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </Button>
      </div>
      <Button
        type="submit"
        disabled={!message.trim() || disabled}
        className="h-[60px] px-6 bg-primary/80 hover:bg-primary backdrop-blur-md"
      >
        <Send className="h-4 w-4" />
      </Button>
    </form>
  )
}
