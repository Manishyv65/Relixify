export interface JournalEntry {
  id: string
  title: string
  content: string
  mood: "very-happy" | "happy" | "neutral" | "sad" | "very-sad" | "anxious" | "angry" | "excited"
  tags: string[]
  createdAt: Date
  updatedAt: Date
  isPrivate: boolean
  gratitude?: string[]
  goals?: string[]
  reflections?: string
}

export interface JournalPrompt {
  id: string
  category: "gratitude" | "reflection" | "goals" | "emotions" | "relationships" | "growth"
  prompt: string
  icon: string
}

export const journalPrompts: JournalPrompt[] = [
  {
    id: "1",
    category: "gratitude",
    prompt: "What are three things you're grateful for today?",
    icon: "🙏",
  },
  {
    id: "2",
    category: "reflection",
    prompt: "What was the highlight of your day and why?",
    icon: "✨",
  },
  {
    id: "3",
    category: "emotions",
    prompt: "How are you feeling right now, and what might be causing these emotions?",
    icon: "💭",
  },
  {
    id: "4",
    category: "goals",
    prompt: "What's one small step you can take tomorrow toward your goals?",
    icon: "🎯",
  },
  {
    id: "5",
    category: "relationships",
    prompt: "How did your interactions with others make you feel today?",
    icon: "👥",
  },
  {
    id: "6",
    category: "growth",
    prompt: "What did you learn about yourself today?",
    icon: "🌱",
  },
  {
    id: "7",
    category: "gratitude",
    prompt: "Who in your life are you most thankful for and why?",
    icon: "❤️",
  },
  {
    id: "8",
    category: "reflection",
    prompt: "What challenge did you face today and how did you handle it?",
    icon: "💪",
  },
]

export const moodColors = {
  "very-happy": "from-yellow-400 to-orange-400",
  happy: "from-green-400 to-blue-400",
  neutral: "from-gray-400 to-gray-500",
  sad: "from-blue-400 to-indigo-500",
  "very-sad": "from-indigo-500 to-purple-600",
  anxious: "from-orange-400 to-red-400",
  angry: "from-red-500 to-red-600",
  excited: "from-pink-400 to-purple-500",
}

export const moodEmojis = {
  "very-happy": "😄",
  happy: "😊",
  neutral: "😐",
  sad: "😢",
  "very-sad": "😭",
  anxious: "😰",
  angry: "😠",
  excited: "🤩",
}

export const createJournalEntry = (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">): JournalEntry => ({
  ...entry,
  id: crypto.randomUUID(),
  createdAt: new Date(),
  updatedAt: new Date(),
})

export const saveJournalEntry = (entry: JournalEntry): void => {
  const entries = getJournalEntries()
  const existingIndex = entries.findIndex((e) => e.id === entry.id)

  if (existingIndex >= 0) {
    entries[existingIndex] = { ...entry, updatedAt: new Date() }
  } else {
    entries.unshift(entry)
  }

  localStorage.setItem("journal-entries", JSON.stringify(entries))
}

export const getJournalEntries = (): JournalEntry[] => {
  if (typeof window === "undefined") return []
  const entries = localStorage.getItem("journal-entries")
  return entries ? JSON.parse(entries) : []
}

export const deleteJournalEntry = (id: string): void => {
  const entries = getJournalEntries().filter((entry) => entry.id !== id)
  localStorage.setItem("journal-entries", JSON.stringify(entries))
}

export const getJournalStats = () => {
  const entries = getJournalEntries()
  const totalEntries = entries.length
  const currentStreak = calculateStreak(entries)
  const moodDistribution = entries.reduce(
    (acc, entry) => {
      acc[entry.mood] = (acc[entry.mood] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  return {
    totalEntries,
    currentStreak,
    moodDistribution,
    averageWordsPerEntry: Math.round(
      entries.reduce((acc, entry) => acc + entry.content.split(" ").length, 0) / totalEntries || 0,
    ),
  }
}

const calculateStreak = (entries: JournalEntry[]): number => {
  if (entries.length === 0) return 0

  const sortedEntries = entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  let streak = 0
  const currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)

  for (const entry of sortedEntries) {
    const entryDate = new Date(entry.createdAt)
    entryDate.setHours(0, 0, 0, 0)

    const daysDiff = Math.floor((currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24))

    if (daysDiff === streak) {
      streak++
      currentDate.setDate(currentDate.getDate() - 1)
    } else if (daysDiff > streak) {
      break
    }
  }

  return streak
}
