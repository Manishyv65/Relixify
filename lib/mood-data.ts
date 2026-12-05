export interface MoodEntry {
  id: string
  mood: string
  intensity: number
  note?: string
  timestamp: string
  tags?: string[]
}

export interface MoodStats {
  averageMood: number
  totalEntries: number
  streak: number
  mostCommonMood: string
  weeklyTrend: number
}

export interface MoodCorrelation {
  tag: string
  averageMood: number
  count: number
  trend: "improving" | "declining" | "stable"
}

export interface MoodPattern {
  timeOfDay: string
  averageMood: number
  count: number
  mostCommonMood: string
}

export interface MoodInsight {
  type: "pattern" | "correlation" | "achievement" | "warning"
  title: string
  description: string
  severity: "low" | "medium" | "high"
  actionable?: string
}

export interface DetailedMoodStats extends MoodStats {
  moodDistribution: Record<string, number>
  tagCorrelations: MoodCorrelation[]
  timePatterns: MoodPattern[]
  insights: MoodInsight[]
  monthlyTrend: Array<{ month: string; average: number }>
  bestDay: { date: string; mood: number } | null
  worstDay: { date: string; mood: number } | null
}

export const moodTypes = [
  { value: "great", label: "Great", emoji: "😊", color: "text-green-500", bgColor: "bg-green-100" },
  { value: "good", label: "Good", emoji: "🙂", color: "text-blue-500", bgColor: "bg-blue-100" },
  { value: "okay", label: "Okay", emoji: "😐", color: "text-yellow-500", bgColor: "bg-yellow-100" },
  { value: "not-good", label: "Not Good", emoji: "😟", color: "text-orange-500", bgColor: "bg-orange-100" },
  { value: "bad", label: "Bad", emoji: "😢", color: "text-red-500", bgColor: "bg-red-100" },
]

export const moodTags = [
  "Work",
  "Family",
  "Health",
  "Sleep",
  "Exercise",
  "Social",
  "Weather",
  "Stress",
  "Anxiety",
  "Joy",
  "Gratitude",
  "Energy",
]

export class MoodService {
  private static readonly MOOD_ENTRIES_KEY = "relixify-mood-entries"

  static getMoodEntries(): MoodEntry[] {
    if (typeof window === "undefined") return []
    return JSON.parse(localStorage.getItem(this.MOOD_ENTRIES_KEY) || "[]")
  }

  static saveMoodEntry(entry: Omit<MoodEntry, "id" | "timestamp">): MoodEntry {
    const entries = this.getMoodEntries()
    const newEntry: MoodEntry = {
      ...entry,
      id: `mood_${Date.now()}`,
      timestamp: new Date().toISOString(),
    }

    entries.unshift(newEntry) // Add to beginning for chronological order
    localStorage.setItem(this.MOOD_ENTRIES_KEY, JSON.stringify(entries))
    return newEntry
  }

  static getMoodStats(): MoodStats {
    const entries = this.getMoodEntries()
    if (entries.length === 0) {
      return {
        averageMood: 0,
        totalEntries: 0,
        streak: 0,
        mostCommonMood: "okay",
        weeklyTrend: 0,
      }
    }

    // Calculate average mood (convert mood to numeric value)
    const moodValues = entries.map((entry) => {
      const moodIndex = moodTypes.findIndex((m) => m.value === entry.mood)
      return moodIndex >= 0 ? moodIndex + 1 : 3 // Default to "okay" if not found
    })
    const averageMood = moodValues.reduce((sum, val) => sum + val, 0) / moodValues.length

    // Find most common mood
    const moodCounts = entries.reduce(
      (acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )
    const mostCommonMood =
      Object.entries(moodCounts).reduce((a, b) => (moodCounts[a[0]] > moodCounts[b[0]] ? a : b))[0] || "okay"

    // Calculate streak (consecutive days with entries)
    const today = new Date()
    let streak = 0
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(today.getDate() - i)
      const hasEntry = entries.some((entry) => {
        const entryDate = new Date(entry.timestamp)
        return entryDate.toDateString() === checkDate.toDateString()
      })
      if (hasEntry) {
        streak++
      } else if (i > 0) {
        break // Stop counting if we hit a day without an entry (except today)
      }
    }

    // Calculate weekly trend (compare this week to last week)
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(today.getDate() - 7)
    const twoWeeksAgo = new Date()
    twoWeeksAgo.setDate(today.getDate() - 14)

    const thisWeekEntries = entries.filter((entry) => new Date(entry.timestamp) >= oneWeekAgo)
    const lastWeekEntries = entries.filter((entry) => {
      const entryDate = new Date(entry.timestamp)
      return entryDate >= twoWeeksAgo && entryDate < oneWeekAgo
    })

    const thisWeekAvg =
      thisWeekEntries.length > 0
        ? thisWeekEntries.reduce((sum, entry) => {
            const moodIndex = moodTypes.findIndex((m) => m.value === entry.mood)
            return sum + (moodIndex >= 0 ? moodIndex + 1 : 3)
          }, 0) / thisWeekEntries.length
        : 0

    const lastWeekAvg =
      lastWeekEntries.length > 0
        ? lastWeekEntries.reduce((sum, entry) => {
            const moodIndex = moodTypes.findIndex((m) => m.value === entry.mood)
            return sum + (moodIndex >= 0 ? moodIndex + 1 : 3)
          }, 0) / lastWeekEntries.length
        : 0

    const weeklyTrend = lastWeekAvg > 0 ? ((thisWeekAvg - lastWeekAvg) / lastWeekAvg) * 100 : 0

    return {
      averageMood,
      totalEntries: entries.length,
      streak,
      mostCommonMood,
      weeklyTrend,
    }
  }

  static getMoodChartData(days = 7): Array<{ date: string; mood: number; label: string }> {
    const entries = this.getMoodEntries()
    const chartData = []
    const today = new Date()

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)

      const dayEntries = entries.filter((entry) => {
        const entryDate = new Date(entry.timestamp)
        return entryDate.toDateString() === date.toDateString()
      })

      if (dayEntries.length > 0) {
        const avgMood =
          dayEntries.reduce((sum, entry) => {
            const moodIndex = moodTypes.findIndex((m) => m.value === entry.mood)
            return sum + (moodIndex >= 0 ? moodIndex + 1 : 3)
          }, 0) / dayEntries.length

        chartData.push({
          date: date.toISOString().split("T")[0],
          mood: avgMood,
          label: date.toLocaleDateString("en-US", { weekday: "short" }),
        })
      } else {
        chartData.push({
          date: date.toISOString().split("T")[0],
          mood: 0,
          label: date.toLocaleDateString("en-US", { weekday: "short" }),
        })
      }
    }

    return chartData
  }

  static getDetailedMoodStats(): DetailedMoodStats {
    const entries = this.getMoodEntries()
    const basicStats = this.getMoodStats()

    if (entries.length === 0) {
      return {
        ...basicStats,
        moodDistribution: {},
        tagCorrelations: [],
        timePatterns: [],
        insights: [],
        monthlyTrend: [],
        bestDay: null,
        worstDay: null,
      }
    }

    // Calculate mood distribution
    const moodDistribution = entries.reduce(
      (acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    // Calculate tag correlations
    const tagStats = entries.reduce(
      (acc, entry) => {
        if (entry.tags) {
          entry.tags.forEach((tag) => {
            if (!acc[tag]) {
              acc[tag] = { moods: [], count: 0 }
            }
            const moodIndex = moodTypes.findIndex((m) => m.value === entry.mood)
            acc[tag].moods.push(moodIndex >= 0 ? moodIndex + 1 : 3)
            acc[tag].count++
          })
        }
        return acc
      },
      {} as Record<string, { moods: number[]; count: number }>,
    )

    const tagCorrelations: MoodCorrelation[] = Object.entries(tagStats)
      .map(([tag, data]) => {
        const averageMood = data.moods.reduce((sum, mood) => sum + mood, 0) / data.moods.length

        // Calculate trend by comparing first half vs second half of entries
        const halfPoint = Math.floor(data.moods.length / 2)
        const firstHalf = data.moods.slice(0, halfPoint)
        const secondHalf = data.moods.slice(halfPoint)

        const firstAvg = firstHalf.length > 0 ? firstHalf.reduce((sum, mood) => sum + mood, 0) / firstHalf.length : 0
        const secondAvg =
          secondHalf.length > 0 ? secondHalf.reduce((sum, mood) => sum + mood, 0) / secondHalf.length : 0

        let trend: "improving" | "declining" | "stable" = "stable"
        if (secondAvg > firstAvg + 0.3) trend = "improving"
        else if (secondAvg < firstAvg - 0.3) trend = "declining"

        return {
          tag,
          averageMood,
          count: data.count,
          trend,
        }
      })
      .sort((a, b) => b.count - a.count)

    // Calculate time patterns
    const timeStats = entries.reduce(
      (acc, entry) => {
        const hour = new Date(entry.timestamp).getHours()
        let timeOfDay: string

        if (hour >= 5 && hour < 12) timeOfDay = "Morning"
        else if (hour >= 12 && hour < 17) timeOfDay = "Afternoon"
        else if (hour >= 17 && hour < 21) timeOfDay = "Evening"
        else timeOfDay = "Night"

        if (!acc[timeOfDay]) {
          acc[timeOfDay] = { moods: [], entries: [] }
        }

        const moodIndex = moodTypes.findIndex((m) => m.value === entry.mood)
        acc[timeOfDay].moods.push(moodIndex >= 0 ? moodIndex + 1 : 3)
        acc[timeOfDay].entries.push(entry)

        return acc
      },
      {} as Record<string, { moods: number[]; entries: MoodEntry[] }>,
    )

    const timePatterns: MoodPattern[] = Object.entries(timeStats).map(([timeOfDay, data]) => {
      const averageMood = data.moods.reduce((sum, mood) => sum + mood, 0) / data.moods.length
      const moodCounts = data.entries.reduce(
        (acc, entry) => {
          acc[entry.mood] = (acc[entry.mood] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )
      const mostCommonMood = Object.entries(moodCounts).reduce((a, b) => (a[1] > b[1] ? a : b))[0]

      return {
        timeOfDay,
        averageMood,
        count: data.entries.length,
        mostCommonMood,
      }
    })

    // Generate insights
    const insights: MoodInsight[] = []

    // Low mood warning
    const recentEntries = entries.slice(0, 7)
    const recentLowMoods = recentEntries.filter((entry) => ["bad", "not-good"].includes(entry.mood))
    if (recentLowMoods.length >= 3) {
      insights.push({
        type: "warning",
        title: "Concerning Mood Pattern",
        description: `You've logged ${recentLowMoods.length} low mood entries in the past week.`,
        severity: "high",
        actionable: "Consider reaching out to a mental health professional or trusted friend.",
      })
    }

    // Streak achievement
    if (basicStats.streak >= 7) {
      insights.push({
        type: "achievement",
        title: `${basicStats.streak} Day Streak!`,
        description:
          "You've been consistently tracking your mood. This self-awareness is valuable for your mental health.",
        severity: "low",
      })
    }

    // Tag correlation insights
    const negativeCorrelations = tagCorrelations.filter((tc) => tc.averageMood < 2.5 && tc.count >= 3)
    if (negativeCorrelations.length > 0) {
      const worstTag = negativeCorrelations[0]
      insights.push({
        type: "correlation",
        title: `"${worstTag.tag}" Impact`,
        description: `Your mood tends to be lower when "${worstTag.tag}" is involved (avg: ${worstTag.averageMood.toFixed(1)}/5).`,
        severity: "medium",
        actionable: `Consider strategies to better manage situations involving "${worstTag.tag}".`,
      })
    }

    // Time pattern insights
    const bestTime = timePatterns.reduce((best, current) => (current.averageMood > best.averageMood ? current : best))
    const worstTime = timePatterns.reduce((worst, current) =>
      current.averageMood < worst.averageMood ? current : worst,
    )

    if (timePatterns.length >= 2 && bestTime.averageMood - worstTime.averageMood > 0.5) {
      insights.push({
        type: "pattern",
        title: "Time-Based Mood Pattern",
        description: `Your mood is typically best in the ${bestTime.timeOfDay.toLowerCase()} and lowest in the ${worstTime.timeOfDay.toLowerCase()}.`,
        severity: "low",
        actionable: `Schedule important activities during your ${bestTime.timeOfDay.toLowerCase()} peak.`,
      })
    }

    // Calculate monthly trend
    const monthlyTrend = this.getMonthlyTrend(entries)

    // Find best and worst days
    const dailyAverages = this.getDailyAverages(entries)
    const bestDay =
      dailyAverages.length > 0
        ? dailyAverages.reduce((best, current) => (current.mood > best.mood ? current : best))
        : null
    const worstDay =
      dailyAverages.length > 0
        ? dailyAverages.reduce((worst, current) => (current.mood < worst.mood ? current : worst))
        : null

    return {
      ...basicStats,
      moodDistribution,
      tagCorrelations,
      timePatterns,
      insights,
      monthlyTrend,
      bestDay,
      worstDay,
    }
  }

  private static getMonthlyTrend(entries: MoodEntry[]): Array<{ month: string; average: number }> {
    const monthlyData = entries.reduce(
      (acc, entry) => {
        const date = new Date(entry.timestamp)
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

        if (!acc[monthKey]) {
          acc[monthKey] = { moods: [], month: date.toLocaleDateString("en-US", { month: "short", year: "numeric" }) }
        }

        const moodIndex = moodTypes.findIndex((m) => m.value === entry.mood)
        acc[monthKey].moods.push(moodIndex >= 0 ? moodIndex + 1 : 3)

        return acc
      },
      {} as Record<string, { moods: number[]; month: string }>,
    )

    return Object.entries(monthlyData)
      .map(([key, data]) => ({
        month: data.month,
        average: data.moods.reduce((sum, mood) => sum + mood, 0) / data.moods.length,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6) // Last 6 months
  }

  private static getDailyAverages(entries: MoodEntry[]): Array<{ date: string; mood: number }> {
    const dailyData = entries.reduce(
      (acc, entry) => {
        const date = new Date(entry.timestamp).toDateString()

        if (!acc[date]) {
          acc[date] = []
        }

        const moodIndex = moodTypes.findIndex((m) => m.value === entry.mood)
        acc[date].push(moodIndex >= 0 ? moodIndex + 1 : 3)

        return acc
      },
      {} as Record<string, number[]>,
    )

    return Object.entries(dailyData).map(([date, moods]) => ({
      date,
      mood: moods.reduce((sum, mood) => sum + mood, 0) / moods.length,
    }))
  }

  static getMoodEntriesForJournal(): Array<{ date: string; mood: string; intensity: number }> {
    const entries = this.getMoodEntries()
    return entries.map((entry) => ({
      date: entry.timestamp,
      mood: entry.mood,
      intensity: entry.intensity,
    }))
  }

  static getMoodInsightsForDashboard(): MoodInsight[] {
    const stats = this.getDetailedMoodStats()
    return stats.insights.slice(0, 3) // Return top 3 insights for dashboard
  }

  static correlateMoodWithJournal(journalEntries: Array<{ date: Date; mood?: string; tags: string[] }>): Array<{
    date: string
    journalMood?: string
    trackedMood?: string
    correlation: "match" | "mismatch" | "no-data"
    tags: string[]
  }> {
    const moodEntries = this.getMoodEntries()

    return journalEntries.map((journalEntry) => {
      const journalDate = journalEntry.date.toDateString()
      const matchingMoodEntry = moodEntries.find(
        (moodEntry) => new Date(moodEntry.timestamp).toDateString() === journalDate,
      )

      let correlation: "match" | "mismatch" | "no-data" = "no-data"

      if (matchingMoodEntry && journalEntry.mood) {
        correlation = matchingMoodEntry.mood === journalEntry.mood ? "match" : "mismatch"
      }

      return {
        date: journalDate,
        journalMood: journalEntry.mood,
        trackedMood: matchingMoodEntry?.mood,
        correlation,
        tags: journalEntry.tags,
      }
    })
  }
}
