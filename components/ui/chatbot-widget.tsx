"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MessageCircle, X, Send, Minimize2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface ChatMessage {
  id: string
  content: string
  sender: "user" | "ai"
  timestamp: Date
}

export function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      content: "Hi! I'm Mr Relax. How can I support you today?",
      sender: "ai",
      timestamp: new Date(),
    },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const router = useRouter()

  const generateQuickResponse = async (userMessage: string): Promise<string> => {
    await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200))

    const lowerMessage = userMessage.toLowerCase()

    if (lowerMessage.includes("anxious") || lowerMessage.includes("anxiety")) {
      return "I understand you're feeling anxious. Try taking three deep breaths with me. For more support, let's continue in the full therapy session."
    }

    if (lowerMessage.includes("sad") || lowerMessage.includes("down")) {
      return "I hear that you're going through a difficult time. Your feelings are valid. Would you like to talk more in our private therapy space?"
    }

    if (lowerMessage.includes("stressed") || lowerMessage.includes("overwhelmed")) {
      return "It sounds like you're carrying a lot right now. Let's work through this together in a full session where I can better support you."
    }

    const quickResponses = [
      "I'm here to listen. Would you like to continue our conversation in the full therapy session?",
      "Thank you for reaching out. Let's move to our private space where I can provide better support.",
      "I appreciate you sharing with me. For a more comprehensive conversation, shall we go to the therapy room?",
    ]

    return quickResponses[Math.floor(Math.random() * quickResponses.length)]
  }

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputMessage("")
    setIsTyping(true)

    try {
      const aiResponse = await generateQuickResponse(inputMessage)

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        sender: "ai",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error("Error generating response:", error)
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const openFullTherapy = () => {
    router.push("/ai-therapy")
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-300 bg-primary hover:bg-primary/90"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Card
        className={`w-80 transition-all duration-300 ${isMinimized ? "h-14" : "h-96"} backdrop-blur-lg bg-card/90 border border-border/30 border-primary/20`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-border/20">
          <div className="flex items-center space-x-2">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-primary/20 text-primary text-xs">MR</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">Mr Relax</p>
              <p className="text-xs text-muted-foreground">AI Assistant</p>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm" onClick={() => setIsMinimized(!isMinimized)} className="h-8 w-8 p-0">
              <Minimize2 className="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="h-8 w-8 p-0">
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 h-64">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] p-2 rounded-lg text-xs ${
                      message.sender === "ai" ? "bg-primary/10 text-foreground" : "bg-secondary/10 text-foreground"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-primary rounded-full animate-bounce" />
                      <div
                        className="w-1 h-1 bg-primary rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      />
                      <div
                        className="w-1 h-1 bg-primary rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border/20">
              <div className="flex items-center space-x-2 mb-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Quick message..."
                  className="text-xs h-8"
                  disabled={isTyping}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isTyping}
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <Send className="w-3 h-3" />
                </Button>
              </div>

              <Button
                onClick={openFullTherapy}
                variant="outline"
                size="sm"
                className="w-full text-xs h-7 bg-transparent"
              >
                Open Full Therapy Session
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
