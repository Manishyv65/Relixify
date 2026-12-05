export interface MeditationSession {
  id: string
  title: string
  description: string
  duration: number // in minutes
  category: string
  difficulty: "beginner" | "intermediate" | "advanced"
  audioUrl?: string
  imageUrl?: string
  tags: string[]
  instructor?: string
}

export interface MeditationProgress {
  sessionId: string
  completedAt: string
  duration: number
  rating?: number
  notes?: string
}

export interface MeditationStats {
  totalSessions: number
  totalMinutes: number
  currentStreak: number
  longestStreak: number
  favoriteCategory: string
  averageRating: number
}

export const meditationCategories = [
  { id: "mindfulness", name: "Mindfulness", color: "bg-blue-100 text-blue-800", icon: "🧘" },
  { id: "sleep", name: "Sleep", color: "bg-purple-100 text-purple-800", icon: "🌙" },
  { id: "stress", name: "Stress Relief", color: "bg-green-100 text-green-800", icon: "🌿" },
  { id: "anxiety", name: "Anxiety", color: "bg-yellow-100 text-yellow-800", icon: "☀️" },
  { id: "focus", name: "Focus", color: "bg-orange-100 text-orange-800", icon: "🎯" },
  { id: "gratitude", name: "Gratitude", color: "bg-pink-100 text-pink-800", icon: "💝" },
  { id: "breathing", name: "Breathing", color: "bg-teal-100 text-teal-800", icon: "💨" },
  { id: "body-scan", name: "Body Scan", color: "bg-indigo-100 text-indigo-800", icon: "🫧" },
]

export const meditationSessions: MeditationSession[] = [
  {
    id: "1",
    title: "Morning Mindfulness",
    description: "Start your day with clarity and intention through this gentle mindfulness practice.",
    duration: 10,
    category: "mindfulness",
    difficulty: "beginner",
    tags: ["morning", "mindfulness", "clarity"],
    instructor: "Sarah Chen",
    imageUrl: "/peaceful-morning-meditation.png",
  },
  {
    id: "2",
    title: "Deep Sleep Journey",
    description: "Drift into peaceful sleep with this calming guided meditation designed for bedtime.",
    duration: 20,
    category: "sleep",
    difficulty: "beginner",
    tags: ["sleep", "bedtime", "relaxation"],
    instructor: "Michael Rivers",
    imageUrl: "/peaceful-night-sky-meditation.png",
  },
  {
    id: "3",
    title: "Stress Release",
    description: "Let go of tension and stress with this powerful relaxation technique.",
    duration: 15,
    category: "stress",
    difficulty: "intermediate",
    tags: ["stress", "tension", "release"],
    instructor: "Emma Thompson",
    imageUrl: "/calm-forest-meditation.png",
  },
  {
    id: "4",
    title: "Anxiety Relief",
    description: "Find peace and calm your anxious mind with gentle breathing and visualization.",
    duration: 12,
    category: "anxiety",
    difficulty: "beginner",
    tags: ["anxiety", "calm", "breathing"],
    instructor: "David Park",
    imageUrl: "/peaceful-lake-meditation.jpg",
  },
  {
    id: "5",
    title: "Focus Enhancement",
    description: "Sharpen your concentration and mental clarity with this focused attention practice.",
    duration: 25,
    category: "focus",
    difficulty: "advanced",
    tags: ["focus", "concentration", "clarity"],
    instructor: "Lisa Wang",
    imageUrl: "/mountain-peak-meditation.jpg",
  },
  {
    id: "6",
    title: "Gratitude Practice",
    description: "Cultivate appreciation and positive emotions through guided gratitude meditation.",
    duration: 8,
    category: "gratitude",
    difficulty: "beginner",
    tags: ["gratitude", "appreciation", "positivity"],
    instructor: "James Miller",
    imageUrl: "/sunrise-gratitude-meditation.jpg",
  },
  {
    id: "7",
    title: "4-7-8 Breathing",
    description: "Master the powerful 4-7-8 breathing technique for instant calm and relaxation.",
    duration: 5,
    category: "breathing",
    difficulty: "beginner",
    tags: ["breathing", "technique", "quick"],
    instructor: "Anna Rodriguez",
    imageUrl: "/breathing-exercise-meditation.jpg",
  },
  {
    id: "8",
    title: "Full Body Scan",
    description: "Release tension throughout your entire body with this comprehensive body scan meditation.",
    duration: 30,
    category: "body-scan",
    difficulty: "intermediate",
    tags: ["body-scan", "tension", "awareness"],
    instructor: "Robert Kim",
    imageUrl: "/body-awareness-meditation.png",
  },
]

export class MeditationService {
  private static readonly PROGRESS_KEY = "relixify-meditation-progress"
  private static readonly FAVORITES_KEY = "relixify-meditation-favorites"

  static getProgress(): MeditationProgress[] {
    if (typeof window === "undefined") return []
    return JSON.parse(localStorage.getItem(this.PROGRESS_KEY) || "[]")
  }

  static saveProgress(progress: Omit<MeditationProgress, "completedAt">): MeditationProgress {
    const allProgress = this.getProgress()
    const newProgress: MeditationProgress = {
      ...progress,
      completedAt: new Date().toISOString(),
    }

    allProgress.push(newProgress)
    localStorage.setItem(this.PROGRESS_KEY, JSON.stringify(allProgress))
    return newProgress
  }

  static getFavorites(): string[] {
    if (typeof window === "undefined") return []
    return JSON.parse(localStorage.getItem(this.FAVORITES_KEY) || "[]")
  }

  static toggleFavorite(sessionId: string): boolean {
    const favorites = this.getFavorites()
    const isFavorite = favorites.includes(sessionId)

    if (isFavorite) {
      const updated = favorites.filter((id) => id !== sessionId)
      localStorage.setItem(this.FAVORITES_KEY, JSON.stringify(updated))
      return false
    } else {
      favorites.push(sessionId)
      localStorage.setItem(this.FAVORITES_KEY, JSON.stringify(favorites))
      return true
    }
  }

  static getStats(): MeditationStats {
    const progress = this.getProgress()

    if (progress.length === 0) {
      return {
        totalSessions: 0,
        totalMinutes: 0,
        currentStreak: 0,
        longestStreak: 0,
        favoriteCategory: "mindfulness",
        averageRating: 0,
      }
    }

    const totalSessions = progress.length
    const totalMinutes = progress.reduce((sum, p) => sum + p.duration, 0)

    // Calculate streaks
    const sortedProgress = progress
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .map((p) => new Date(p.completedAt).toDateString())

    const uniqueDates = [...new Set(sortedProgress)]
    let currentStreak = 0
    let longestStreak = 0
    let tempStreak = 0

    const today = new Date().toDateString()
    const checkDate = new Date()

    // Calculate current streak
    for (let i = 0; i < 30; i++) {
      const dateStr = checkDate.toDateString()
      if (uniqueDates.includes(dateStr)) {
        currentStreak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else if (i === 0 && dateStr !== today) {
        // If today has no session, check yesterday
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        break
      }
    }

    // Calculate longest streak
    for (const date of uniqueDates) {
      tempStreak++
      longestStreak = Math.max(longestStreak, tempStreak)
    }

    // Find favorite category
    const categoryCount: Record<string, number> = {}
    progress.forEach((p) => {
      const session = meditationSessions.find((s) => s.id === p.sessionId)
      if (session) {
        categoryCount[session.category] = (categoryCount[session.category] || 0) + 1
      }
    })

    const favoriteCategory =
      Object.entries(categoryCount).reduce((a, b) => (categoryCount[a[0]] > categoryCount[b[0]] ? a : b))[0] ||
      "mindfulness"

    // Calculate average rating
    const ratingsProgress = progress.filter((p) => p.rating !== undefined)
    const averageRating =
      ratingsProgress.length > 0
        ? ratingsProgress.reduce((sum, p) => sum + (p.rating || 0), 0) / ratingsProgress.length
        : 0

    return {
      totalSessions,
      totalMinutes,
      currentStreak,
      longestStreak,
      favoriteCategory,
      averageRating,
    }
  }

  static getSessionById(id: string): MeditationSession | undefined {
    return meditationSessions.find((session) => session.id === id)
  }

  static getSessionsByCategory(category: string): MeditationSession[] {
    return meditationSessions.filter((session) => session.category === category)
  }

  static searchSessions(query: string): MeditationSession[] {
    const lowercaseQuery = query.toLowerCase()
    return meditationSessions.filter(
      (session) =>
        session.title.toLowerCase().includes(lowercaseQuery) ||
        session.description.toLowerCase().includes(lowercaseQuery) ||
        session.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery)),
    )
  }
}
