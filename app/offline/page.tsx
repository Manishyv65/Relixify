"use client"

import { useState, useEffect } from "react"
import { Download, BookOpen, Headphones, FileText, Heart, Wifi, WifiOff, Play, Pause, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeToggle } from "@/components/ui/theme-toggle"

interface OfflineContent {
  id: string
  title: string
  type: "article" | "audio" | "exercise" | "meditation"
  category: string
  duration?: number
  size: string
  downloaded: boolean
  downloadProgress?: number
  description: string
  content?: string
  audioUrl?: string
}

const offlineContentLibrary: OfflineContent[] = [
  {
    id: "1",
    title: "Understanding Anxiety: A Complete Guide",
    type: "article",
    category: "Mental Health",
    size: "2.1 MB",
    downloaded: true,
    description: "Comprehensive guide to understanding and managing anxiety disorders.",
    content: `# Understanding Anxiety: A Complete Guide

Anxiety is a natural human emotion that everyone experiences from time to time. However, when anxiety becomes persistent, excessive, and interferes with daily life, it may indicate an anxiety disorder.

## What is Anxiety?

Anxiety is your body's natural response to stress. It's a feeling of fear or apprehension about what's to come. The first day of school, going to a job interview, or giving a speech may cause most people to feel fearful and nervous.

## Types of Anxiety Disorders

1. **Generalized Anxiety Disorder (GAD)**: Persistent and excessive worry about various aspects of life
2. **Panic Disorder**: Recurrent panic attacks and fear of future attacks
3. **Social Anxiety Disorder**: Intense fear of social situations
4. **Specific Phobias**: Intense fear of specific objects or situations

## Symptoms of Anxiety

### Physical Symptoms:
- Rapid heartbeat
- Sweating
- Trembling or shaking
- Shortness of breath
- Muscle tension
- Fatigue

### Emotional Symptoms:
- Excessive worry
- Restlessness
- Irritability
- Difficulty concentrating
- Fear of losing control

## Coping Strategies

### 1. Deep Breathing Exercises
Practice slow, deep breathing to activate your body's relaxation response.

### 2. Progressive Muscle Relaxation
Systematically tense and relax different muscle groups to reduce physical tension.

### 3. Mindfulness and Meditation
Stay present and observe your thoughts without judgment.

### 4. Regular Exercise
Physical activity can help reduce anxiety symptoms and improve mood.

### 5. Healthy Sleep Habits
Maintain a consistent sleep schedule and create a relaxing bedtime routine.

## When to Seek Professional Help

Consider seeking professional help if:
- Anxiety interferes with daily activities
- You avoid situations due to anxiety
- Physical symptoms are severe
- You have thoughts of self-harm

Remember, anxiety is treatable, and with the right support and strategies, you can learn to manage it effectively.`,
  },
  {
    id: "2",
    title: "Guided Meditation for Sleep",
    type: "audio",
    category: "Sleep",
    duration: 20,
    size: "18.5 MB",
    downloaded: false,
    description: "A soothing 20-minute guided meditation to help you fall asleep peacefully.",
    audioUrl: "/placeholder-audio.mp3",
  },
  {
    id: "3",
    title: "5-Minute Breathing Exercise",
    type: "exercise",
    category: "Stress Relief",
    duration: 5,
    size: "1.2 MB",
    downloaded: true,
    description: "Quick breathing exercise for immediate stress relief and relaxation.",
  },
  {
    id: "4",
    title: "Mindfulness Body Scan",
    type: "meditation",
    category: "Mindfulness",
    duration: 15,
    size: "12.8 MB",
    downloaded: false,
    description: "Progressive body scan meditation for deep relaxation and awareness.",
  },
  {
    id: "5",
    title: "Cognitive Behavioral Therapy Basics",
    type: "article",
    category: "Therapy",
    size: "3.4 MB",
    downloaded: true,
    description: "Introduction to CBT techniques and how they can help with mental health.",
    content: `# Cognitive Behavioral Therapy Basics

Cognitive Behavioral Therapy (CBT) is a widely used and effective form of psychotherapy that focuses on identifying and changing negative thought patterns and behaviors.

## Core Principles of CBT

### 1. Thoughts, Feelings, and Behaviors are Connected
CBT is based on the idea that our thoughts, feelings, and behaviors are all interconnected. When we change one, it affects the others.

### 2. Focus on the Present
Rather than dwelling on past events, CBT focuses on current problems and practical solutions.

### 3. Problem-Solving Approach
CBT is goal-oriented and focuses on developing specific skills to solve problems.

## Key CBT Techniques

### Cognitive Restructuring
- Identify negative thought patterns
- Challenge irrational thoughts
- Replace them with more balanced, realistic thoughts

### Behavioral Activation
- Increase engagement in positive activities
- Break the cycle of avoidance and withdrawal
- Schedule pleasant activities

### Exposure Therapy
- Gradually face feared situations
- Reduce avoidance behaviors
- Build confidence through experience

### Thought Records
- Track negative thoughts and emotions
- Identify patterns and triggers
- Develop alternative perspectives

## Common Cognitive Distortions

1. **All-or-Nothing Thinking**: Seeing things in black and white
2. **Catastrophizing**: Expecting the worst possible outcome
3. **Mind Reading**: Assuming you know what others are thinking
4. **Fortune Telling**: Predicting negative future events
5. **Emotional Reasoning**: Believing feelings reflect reality

## Benefits of CBT

- Evidence-based and scientifically proven
- Relatively short-term treatment
- Teaches practical skills
- Effective for various mental health conditions
- Can be combined with other treatments

CBT empowers individuals to become their own therapists by teaching them skills they can use throughout their lives.`,
  },
  {
    id: "6",
    title: "Nature Sounds for Relaxation",
    type: "audio",
    category: "Relaxation",
    duration: 60,
    size: "55.2 MB",
    downloaded: false,
    description: "One hour of calming nature sounds including rain, ocean waves, and forest ambience.",
  },
]

export default function OfflinePage() {
  const [content, setContent] = useState<OfflineContent[]>(offlineContentLibrary)
  const [isOnline, setIsOnline] = useState(true)
  const [selectedContent, setSelectedContent] = useState<OfflineContent | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    setIsOnline(navigator.onLine)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  const handleDownload = (contentId: string) => {
    setContent((prev) => prev.map((item) => (item.id === contentId ? { ...item, downloadProgress: 0 } : item)))

    // Simulate download progress
    const interval = setInterval(() => {
      setContent((prev) =>
        prev.map((item) => {
          if (item.id === contentId && item.downloadProgress !== undefined) {
            const newProgress = item.downloadProgress + 10
            if (newProgress >= 100) {
              clearInterval(interval)
              return { ...item, downloaded: true, downloadProgress: undefined }
            }
            return { ...item, downloadProgress: newProgress }
          }
          return item
        }),
      )
    }, 200)
  }

  const handleRemove = (contentId: string) => {
    setContent((prev) =>
      prev.map((item) => (item.id === contentId ? { ...item, downloaded: false, downloadProgress: undefined } : item)),
    )
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "article":
        return <BookOpen className="h-5 w-5" />
      case "audio":
        return <Headphones className="h-5 w-5" />
      case "exercise":
        return <Heart className="h-5 w-5" />
      case "meditation":
        return <FileText className="h-5 w-5" />
      default:
        return <FileText className="h-5 w-5" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "article":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "audio":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "exercise":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "meditation":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const downloadedContent = content.filter((item) => item.downloaded)
  const availableContent = content.filter((item) => !item.downloaded)
  const totalSize = downloadedContent.reduce((acc, item) => acc + Number.parseFloat(item.size), 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Offline Content</h1>
            <p className="text-gray-600 dark:text-gray-300">Access your downloaded content anytime, anywhere</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {isOnline ? <Wifi className="h-5 w-5 text-green-600" /> : <WifiOff className="h-5 w-5 text-red-600" />}
              <span className="text-sm text-gray-600 dark:text-gray-400">{isOnline ? "Online" : "Offline"}</span>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Download className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{downloadedContent.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Downloaded</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <FileText className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">{totalSize.toFixed(1)} MB</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Storage Used</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold">{availableContent.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Available</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="downloaded" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="downloaded">Downloaded Content</TabsTrigger>
            <TabsTrigger value="available">Available for Download</TabsTrigger>
            <TabsTrigger value="reader">Content Reader</TabsTrigger>
          </TabsList>

          {/* Downloaded Content */}
          <TabsContent value="downloaded" className="space-y-4">
            {downloadedContent.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Download className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Downloaded Content</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Download content to access it offline</p>
                  <Button
                    onClick={() => {
                      const availableTab = document.querySelector('[value="available"]') as HTMLElement
                      availableTab?.click()
                    }}
                  >
                    Browse Available Content
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {downloadedContent.map((item) => (
                  <Card key={item.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(item.type)}
                            <Badge className={getTypeColor(item.type)}>{item.type}</Badge>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => handleRemove(item.id)}>
                            Remove
                          </Button>
                        </div>
                        <div>
                          <h3 className="font-semibold mb-2">{item.title}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{item.description}</p>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>{item.category}</span>
                            <span>{item.size}</span>
                            {item.duration && <span>{item.duration} min</span>}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button onClick={() => setSelectedContent(item)} className="flex-1">
                            {item.type === "audio" ? "Play" : "Read"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Available Content */}
          <TabsContent value="available" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableContent.map((item) => (
                <Card key={item.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(item.type)}
                        <Badge className={getTypeColor(item.type)}>{item.type}</Badge>
                      </div>
                      <div>
                        <h3 className="font-semibold mb-2">{item.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{item.description}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{item.category}</span>
                          <span>{item.size}</span>
                          {item.duration && <span>{item.duration} min</span>}
                        </div>
                      </div>
                      {item.downloadProgress !== undefined ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>Downloading...</span>
                            <span>{item.downloadProgress}%</span>
                          </div>
                          <Progress value={item.downloadProgress} />
                        </div>
                      ) : (
                        <Button onClick={() => handleDownload(item.id)} disabled={!isOnline} className="w-full">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Content Reader */}
          <TabsContent value="reader" className="space-y-4">
            {selectedContent ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{selectedContent.title}</CardTitle>
                      <CardDescription>{selectedContent.category}</CardDescription>
                    </div>
                    <Button variant="outline" onClick={() => setSelectedContent(null)}>
                      Close
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedContent.type === "audio" ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center space-x-4 p-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <Button variant="outline" size="lg" onClick={() => setIsPlaying(!isPlaying)}>
                          {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                        </Button>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>
                              {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, "0")}
                            </span>
                            <span>
                              {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, "0")}
                            </span>
                          </div>
                          <Progress value={(currentTime / duration) * 100 || 0} />
                        </div>
                        <Button variant="outline" size="sm">
                          <Volume2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="prose dark:prose-invert max-w-none">
                      <div className="whitespace-pre-wrap">
                        {selectedContent.content || "Content not available offline."}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Content Selected</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Select content from your downloaded items to read or listen
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
