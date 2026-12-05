"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { ChatMessageComponent } from "@/components/ui/chat-message"
import { ChatInput } from "@/components/ui/chat-input"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Sidebar } from "@/components/ui/sidebar"
import { Progress } from "@/components/ui/progress"
import {
  type ChatMessage,
  type TherapySession,
  createNewSession,
  generateTherapyResponse,
  saveChatMessage,
} from "@/lib/ai-therapy"
import {
  Brain,
  MessageCircle,
  Clock,
  BookOpen,
  Shield,
  Heart,
  Lightbulb,
  Target,
  TrendingUp,
  Zap,
  Smile,
  Frown,
  Meh,
  AlertTriangle,
  Star,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

interface MoodEntry {
  id: string
  mood: "great" | "good" | "neutral" | "low" | "struggling"
  intensity: number
  timestamp: Date
  sessionId: string
}

interface SessionInsight {
  type: "progress" | "pattern" | "suggestion" | "achievement"
  title: string
  description: string
  icon: React.ReactNode
  color: string
}

export default function TherapyPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [currentSession, setCurrentSession] = useState<TherapySession | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isTyping, setIsTyping] = useState(false)
  const [sessions, setSessions] = useState<TherapySession[]>([])
  const [currentMood, setCurrentMood] = useState<MoodEntry | null>(null)
  const [sessionInsights, setSessionInsights] = useState<SessionInsight[]>([])
  const [showMoodCheck, setShowMoodCheck] = useState(false)
  const [sessionProgress, setSessionProgress] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth")
      return
    }
  }, [user, isLoading, router])

  useEffect(() => {
    // Load existing sessions
    const savedSessions = JSON.parse(localStorage.getItem("therapy-sessions") || "[]")
    setSessions(savedSessions)

    // Start a new session if none exists
    if (!currentSession && user) {
      const newSession = createNewSession()
      setCurrentSession(newSession)

      // Add welcome message
      const welcomeMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `Hello ${user.name || "there"}! I'm your AI therapy companion. I'm here to provide a safe, supportive space for you to explore your thoughts and feelings. Everything you share here is confidential. Before we begin, would you like to do a quick mood check-in?`,
        timestamp: new Date(),
        sessionId: newSession.id,
      }
      setMessages([welcomeMessage])
      setShowMoodCheck(true)
    }
  }, [currentSession, user])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    if (messages.length > 2) {
      const userMessages = messages.filter((m) => m.role === "user")
      setSessionProgress(Math.min((userMessages.length / 10) * 100, 100))

      // Generate insights based on conversation
      if (userMessages.length % 3 === 0) {
        generateSessionInsights()
      }
    }
  }, [messages])

  const generateSessionInsights = () => {
    const insights: SessionInsight[] = []
    const userMessages = messages.filter((m) => m.role === "user")

    if (userMessages.length >= 3) {
      insights.push({
        type: "progress",
        title: "Great Engagement",
        description: "You're actively participating in this session. Keep sharing!",
        icon: <TrendingUp className="w-4 h-4" />,
        color: "text-green-500",
      })
    }

    if (currentMood && currentMood.intensity < 5) {
      insights.push({
        type: "suggestion",
        title: "Coping Strategy",
        description: "Try the 4-7-8 breathing technique when feeling overwhelmed.",
        icon: <Lightbulb className="w-4 h-4" />,
        color: "text-blue-500",
      })
    }

    if (userMessages.length >= 5) {
      insights.push({
        type: "achievement",
        title: "Milestone Reached",
        description: "You've shared thoughtfully in this session. That takes courage!",
        icon: <Star className="w-4 h-4" />,
        color: "text-yellow-500",
      })
    }

    setSessionInsights(insights)
  }

  const handleMoodSelection = (mood: MoodEntry["mood"], intensity: number) => {
    if (!currentSession) return

    const moodEntry: MoodEntry = {
      id: crypto.randomUUID(),
      mood,
      intensity,
      timestamp: new Date(),
      sessionId: currentSession.id,
    }

    setCurrentMood(moodEntry)
    setShowMoodCheck(false)

    // Save mood to localStorage
    const savedMoods = JSON.parse(localStorage.getItem("mood-entries") || "[]")
    savedMoods.push(moodEntry)
    localStorage.setItem("mood-entries", JSON.stringify(savedMoods))

    // Add AI response based on mood
    const moodResponse = generateMoodResponse(mood, intensity)
    const aiMessage = saveChatMessage(currentSession.id, {
      role: "assistant",
      content: moodResponse,
    })
    setMessages((prev) => [...prev, aiMessage])

    toast({
      title: "Mood Recorded",
      description: `Thank you for sharing how you're feeling. Let's explore this together.`,
    })
  }

  const generateMoodResponse = (mood: MoodEntry["mood"], intensity: number): string => {
    const responses = {
      great: [
        "That's wonderful to hear! I'm glad you're feeling great today. What's contributing to this positive mood?",
        "It's beautiful that you're in such a good space. Would you like to explore what's working well for you right now?",
      ],
      good: [
        "I'm happy to hear you're feeling good. What aspects of your day or life are bringing you joy?",
        "That's lovely! Good days are worth celebrating. What would you like to talk about today?",
      ],
      neutral: [
        "Thank you for sharing. Neutral feelings are completely valid. Sometimes we just exist in the middle, and that's okay. What's on your mind?",
        "I appreciate your honesty. Feeling neutral can sometimes mean we're processing things. What would be helpful to explore today?",
      ],
      low: [
        "I hear that you're feeling low, and I want you to know that's completely understandable. You're not alone in this. What's been weighing on you?",
        "Thank you for trusting me with how you're feeling. Low moods can be difficult. Would you like to talk about what's contributing to these feelings?",
      ],
      struggling: [
        "I'm really glad you reached out, especially when you're struggling. That takes strength. You don't have to carry this alone. What's been most challenging for you?",
        "Thank you for being so brave in sharing this with me. Struggling is hard, but you're here, and that matters. How can we work through this together?",
      ],
    }

    const moodResponses = responses[mood]
    return moodResponses[Math.floor(Math.random() * moodResponses.length)]
  }

  const handleSendMessage = async (content: string) => {
    if (!currentSession) return

    // Add user message
    const userMessage = saveChatMessage(currentSession.id, {
      role: "user",
      content,
    })
    setMessages((prev) => [...prev, userMessage])

    // Show typing indicator
    setIsTyping(true)

    // Enhanced AI response with mood context
    setTimeout(async () => {
      const moodContext = currentMood
        ? `User's current mood: ${currentMood.mood} (intensity: ${currentMood.intensity}/10)`
        : ""
      const response = await generateTherapyResponse(
        [...messages, userMessage],
        currentMood?.mood || "neutral",
        moodContext,
      )

      const aiMessage = saveChatMessage(currentSession.id, {
        role: "assistant",
        content: response,
      })

      setMessages((prev) => [...prev, aiMessage])
      setIsTyping(false)
    }, 1500)
  }

  const startNewSession = () => {
    const newSession = createNewSession()
    setCurrentSession(newSession)
    setMessages([])
    setCurrentMood(null)
    setSessionInsights([])
    setSessionProgress(0)

    // Add welcome message
    const welcomeMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "Welcome back! I'm glad you're here. How would you like to start today's session?",
      timestamp: new Date(),
      sessionId: newSession.id,
    }
    setMessages([welcomeMessage])
    setShowMoodCheck(true)
  }

  const quickTools = [
    {
      name: "Breathing Exercise",
      description: "4-7-8 breathing technique",
      action: () => handleSendMessage("Can you guide me through a breathing exercise?"),
      icon: <Heart className="w-4 h-4" />,
      color: "bg-red-500/10 text-red-600",
    },
    {
      name: "Gratitude Practice",
      description: "Focus on positive aspects",
      action: () => handleSendMessage("I'd like to practice gratitude. Can you help me?"),
      icon: <Star className="w-4 h-4" />,
      color: "bg-yellow-500/10 text-yellow-600",
    },
    {
      name: "Thought Challenge",
      description: "Examine negative thoughts",
      action: () => handleSendMessage("I'm having some negative thoughts. Can you help me challenge them?"),
      icon: <Zap className="w-4 h-4" />,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      name: "Goal Setting",
      description: "Set achievable goals",
      action: () => handleSendMessage("I'd like help setting some personal goals."),
      icon: <Target className="w-4 h-4" />,
      color: "bg-green-500/10 text-green-600",
    },
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading therapy session...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex">
      <Sidebar />

      <main className="flex-1 p-6 overflow-auto">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-balance">AI Therapy Chat</h1>
                <p className="text-muted-foreground">Your confidential space for emotional support</p>
              </div>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-500" />
                <span>Confidential & Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-red-500" />
                <span>Judgment-Free Zone</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span>Available 24/7</span>
              </div>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Enhanced Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Current Mood Display */}
            {currentMood && (
              <GlassCard className="p-4">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Current Mood
                </h3>
                <div className="flex items-center gap-3">
                  {currentMood.mood === "great" && <Smile className="h-6 w-6 text-green-500" />}
                  {currentMood.mood === "good" && <Smile className="h-6 w-6 text-blue-500" />}
                  {currentMood.mood === "neutral" && <Meh className="h-6 w-6 text-gray-500" />}
                  {currentMood.mood === "low" && <Frown className="h-6 w-6 text-orange-500" />}
                  {currentMood.mood === "struggling" && <AlertTriangle className="h-6 w-6 text-red-500" />}
                  <div>
                    <div className="font-medium capitalize">{currentMood.mood}</div>
                    <div className="text-sm text-muted-foreground">Intensity: {currentMood.intensity}/10</div>
                  </div>
                </div>
              </GlassCard>
            )}

            {/* Session Progress */}
            <GlassCard className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Session Progress
              </h3>
              <Progress value={sessionProgress} className="mb-2" />
              <p className="text-sm text-muted-foreground">{Math.round(sessionProgress)}% complete</p>
            </GlassCard>

            {/* Quick Tools */}
            <GlassCard className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Quick Tools
              </h3>
              <div className="space-y-2">
                {quickTools.map((tool) => (
                  <Button
                    key={tool.name}
                    variant="ghost"
                    size="sm"
                    onClick={tool.action}
                    className="w-full justify-start h-auto p-3"
                    disabled={isTyping}
                  >
                    <div className={`p-2 rounded-lg mr-3 ${tool.color}`}>{tool.icon}</div>
                    <div className="text-left">
                      <div className="font-medium text-sm">{tool.name}</div>
                      <div className="text-xs text-muted-foreground">{tool.description}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </GlassCard>

            {/* Session Insights */}
            {sessionInsights.length > 0 && (
              <GlassCard className="p-4">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Insights
                </h3>
                <div className="space-y-3">
                  {sessionInsights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className={`p-1 rounded ${insight.color}`}>{insight.icon}</div>
                      <div>
                        <div className="font-medium text-sm">{insight.title}</div>
                        <div className="text-xs text-muted-foreground">{insight.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* Sessions */}
            <GlassCard className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Sessions
              </h3>
              <Button onClick={startNewSession} className="w-full mb-3 bg-primary/80 hover:bg-primary">
                New Session
              </Button>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {sessions.slice(0, 5).map((session) => (
                  <button
                    key={session.id}
                    onClick={() => {
                      setCurrentSession(session)
                      setMessages(session.messages)
                    }}
                    className={cn(
                      "w-full text-left p-2 rounded-lg text-sm transition-colors",
                      currentSession?.id === session.id ? "bg-primary/20 text-primary" : "hover:bg-muted/50",
                    )}
                  >
                    <div className="font-medium truncate">{session.title}</div>
                    <div className="text-xs opacity-60">{session.startTime.toLocaleDateString()}</div>
                  </button>
                ))}
              </div>
            </GlassCard>

            {/* Resources */}
            <GlassCard className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Resources
              </h3>
              <div className="space-y-2 text-sm">
                <a href="#" className="block text-blue-600 hover:text-blue-700 dark:text-blue-400">
                  Crisis Support
                </a>
                <a href="#" className="block text-blue-600 hover:text-blue-700 dark:text-blue-400">
                  Coping Strategies
                </a>
                <a href="#" className="block text-blue-600 hover:text-blue-700 dark:text-blue-400">
                  Mindfulness Exercises
                </a>
                <a href="#" className="block text-blue-600 hover:text-blue-700 dark:text-blue-400">
                  Professional Help
                </a>
              </div>
            </GlassCard>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3">
            <GlassCard className="h-[700px] flex flex-col">
              {/* Mood Check Modal */}
              {showMoodCheck && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
                  <GlassCard className="p-6 max-w-md mx-4">
                    <h3 className="text-lg font-semibold mb-4">How are you feeling right now?</h3>
                    <div className="grid grid-cols-5 gap-3 mb-4">
                      {[
                        {
                          mood: "great" as const,
                          icon: <Smile className="w-6 h-6" />,
                          color: "text-green-500",
                          label: "Great",
                        },
                        {
                          mood: "good" as const,
                          icon: <Smile className="w-6 h-6" />,
                          color: "text-blue-500",
                          label: "Good",
                        },
                        {
                          mood: "neutral" as const,
                          icon: <Meh className="w-6 h-6" />,
                          color: "text-gray-500",
                          label: "Neutral",
                        },
                        {
                          mood: "low" as const,
                          icon: <Frown className="w-6 h-6" />,
                          color: "text-orange-500",
                          label: "Low",
                        },
                        {
                          mood: "struggling" as const,
                          icon: <AlertTriangle className="w-6 h-6" />,
                          color: "text-red-500",
                          label: "Struggling",
                        },
                      ].map(({ mood, icon, color, label }) => (
                        <Button
                          key={mood}
                          variant="outline"
                          className="h-16 flex flex-col gap-1 bg-transparent"
                          onClick={() => handleMoodSelection(mood, 5)}
                        >
                          <div className={color}>{icon}</div>
                          <span className="text-xs">{label}</span>
                        </Button>
                      ))}
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setShowMoodCheck(false)} className="w-full">
                      Skip for now
                    </Button>
                  </GlassCard>
                </div>
              )}

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message) => (
                  <ChatMessageComponent key={message.id} message={message} />
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] rounded-2xl px-4 py-3 glass border border-border/50 mr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm font-medium">
                          AI
                        </div>
                        <div className="flex gap-1">
                          <div
                            className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce"
                            style={{ animationDelay: "0ms" }}
                          />
                          <div
                            className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce"
                            style={{ animationDelay: "150ms" }}
                          />
                          <div
                            className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-bounce"
                            style={{ animationDelay: "300ms" }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="border-t border-border/50 p-4">
                <ChatInput
                  onSendMessage={handleSendMessage}
                  disabled={isTyping}
                  placeholder="Share what's on your mind... Press Enter to send, Shift+Enter for new line"
                />
              </div>
            </GlassCard>
          </div>
        </div>
      </main>
    </div>
  )
}
