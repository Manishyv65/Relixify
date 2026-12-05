"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GlassCard } from "@/components/ui/glass-card"
import { JournalEntryCard } from "@/components/ui/journal-entry-card"
import { JournalEditor } from "@/components/ui/journal-editor"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sidebar } from "@/components/ui/sidebar"
import {
  type JournalEntry,
  getJournalEntries,
  saveJournalEntry,
  deleteJournalEntry,
  createJournalEntry,
  getJournalStats,
} from "@/lib/journal-data"
import {
  BookOpen,
  Plus,
  Search,
  TrendingUp,
  Target,
  Heart,
  Tag,
  BarChart3,
  Lightbulb,
  Star,
  Clock,
  CheckCircle,
  Archive,
  Download,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface JournalInsight {
  type: "pattern" | "achievement" | "suggestion" | "milestone"
  title: string
  description: string
  icon: React.ReactNode
  color: string
  date?: Date
}

export default function JournalPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMood, setSelectedMood] = useState<string>("all")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [dateRange, setDateRange] = useState<string>("all")
  const [isEditing, setIsEditing] = useState(false)
  const [editingEntry, setEditingEntry] = useState<JournalEntry | undefined>()
  const [stats, setStats] = useState<ReturnType<typeof getJournalStats>>()
  const [insights, setInsights] = useState<JournalInsight[]>([])
  const [activeView, setActiveView] = useState<"entries" | "analytics" | "insights">("entries")

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth")
      return
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (user) {
      loadEntries()
    }
  }, [user])

  useEffect(() => {
    filterEntries()
  }, [entries, searchQuery, selectedMood, selectedTags, dateRange])

  useEffect(() => {
    if (entries.length > 0) {
      generateInsights()
    }
  }, [entries])

  const loadEntries = () => {
    const loadedEntries = getJournalEntries()
    setEntries(loadedEntries)
    setStats(getJournalStats())
  }

  const filterEntries = () => {
    let filtered = entries

    if (searchQuery) {
      filtered = filtered.filter(
        (entry) =>
          entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    }

    if (selectedMood !== "all") {
      filtered = filtered.filter((entry) => entry.mood === selectedMood)
    }

    if (selectedTags.length > 0) {
      filtered = filtered.filter((entry) => selectedTags.some((tag) => entry.tags.includes(tag)))
    }

    if (dateRange !== "all") {
      const now = new Date()
      const filterDate = new Date()

      switch (dateRange) {
        case "today":
          filterDate.setHours(0, 0, 0, 0)
          break
        case "week":
          filterDate.setDate(now.getDate() - 7)
          break
        case "month":
          filterDate.setMonth(now.getMonth() - 1)
          break
        case "year":
          filterDate.setFullYear(now.getFullYear() - 1)
          break
      }

      if (dateRange !== "all") {
        filtered = filtered.filter((entry) => new Date(entry.createdAt) >= filterDate)
      }
    }

    setFilteredEntries(filtered)
  }

  const generateInsights = () => {
    const newInsights: JournalInsight[] = []
    const recentEntries = entries.slice(0, 10)
    const allTags = entries.flatMap((entry) => entry.tags)
    const tagCounts = allTags.reduce(
      (acc, tag) => {
        acc[tag] = (acc[tag] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    // Streak achievement
    if (stats?.currentStreak && stats.currentStreak >= 7) {
      newInsights.push({
        type: "achievement",
        title: `${stats.currentStreak} Day Streak!`,
        description: "You've been consistently journaling. Keep up the great work!",
        icon: <Star className="w-4 h-4" />,
        color: "text-yellow-500",
      })
    }

    // Mood pattern analysis
    const recentMoods = recentEntries.map((entry) => entry.mood)
    const positiveMoods = recentMoods.filter((mood) => ["very-happy", "happy", "excited"].includes(mood)).length

    if (positiveMoods >= recentMoods.length * 0.7) {
      newInsights.push({
        type: "pattern",
        title: "Positive Mood Trend",
        description: "You've been experiencing mostly positive emotions lately. That's wonderful!",
        icon: <TrendingUp className="w-4 h-4" />,
        color: "text-green-500",
      })
    }

    // Writing frequency suggestion
    const daysSinceLastEntry = Math.floor(
      (Date.now() - new Date(entries[0]?.createdAt || Date.now()).getTime()) / (1000 * 60 * 60 * 24),
    )

    if (daysSinceLastEntry > 3) {
      newInsights.push({
        type: "suggestion",
        title: "Time to Write",
        description: `It's been ${daysSinceLastEntry} days since your last entry. Consider writing about your recent experiences.`,
        icon: <Clock className="w-4 h-4" />,
        color: "text-blue-500",
      })
    }

    // Popular tags insight
    const mostUsedTag = Object.entries(tagCounts).sort(([, a], [, b]) => b - a)[0]
    if (mostUsedTag && mostUsedTag[1] >= 3) {
      newInsights.push({
        type: "pattern",
        title: `"${mostUsedTag[0]}" Theme`,
        description: `You've written about "${mostUsedTag[0]}" ${mostUsedTag[1]} times. This seems to be an important topic for you.`,
        icon: <Tag className="w-4 h-4" />,
        color: "text-purple-500",
      })
    }

    // Milestone achievements
    if (entries.length === 10) {
      newInsights.push({
        type: "milestone",
        title: "10 Entries Milestone!",
        description: "You've written 10 journal entries. You're building a great habit!",
        icon: <CheckCircle className="w-4 h-4" />,
        color: "text-green-500",
      })
    }

    if (entries.length === 50) {
      newInsights.push({
        type: "milestone",
        title: "50 Entries Milestone!",
        description: "Incredible! You've documented 50 moments of your life. Your future self will thank you.",
        icon: <Archive className="w-4 h-4" />,
        color: "text-gold-500",
      })
    }

    setInsights(newInsights)
  }

  const handleSaveEntry = (entryData: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => {
    let savedEntry: JournalEntry

    if (editingEntry) {
      savedEntry = {
        ...editingEntry,
        ...entryData,
        updatedAt: new Date(),
      }
      toast({
        title: "Entry Updated",
        description: "Your journal entry has been successfully updated.",
      })
    } else {
      savedEntry = createJournalEntry(entryData)
      toast({
        title: "Entry Saved",
        description: "Your new journal entry has been saved.",
      })
    }

    saveJournalEntry(savedEntry)
    loadEntries()
    setIsEditing(false)
    setEditingEntry(undefined)
  }

  const handleEditEntry = (entry: JournalEntry) => {
    setEditingEntry(entry)
    setIsEditing(true)
  }

  const handleDeleteEntry = (id: string) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      deleteJournalEntry(id)
      loadEntries()
      toast({
        title: "Entry Deleted",
        description: "Your journal entry has been deleted.",
        variant: "destructive",
      })
    }
  }

  const handleNewEntry = () => {
    setEditingEntry(undefined)
    setIsEditing(true)
  }

  const handleExportEntries = () => {
    const dataStr = JSON.stringify(entries, null, 2)
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr)

    const exportFileDefaultName = `journal-entries-${new Date().toISOString().split("T")[0]}.json`

    const linkElement = document.createElement("a")
    linkElement.setAttribute("href", dataUri)
    linkElement.setAttribute("download", exportFileDefaultName)
    linkElement.click()

    toast({
      title: "Export Complete",
      description: "Your journal entries have been exported successfully.",
    })
  }

  // Get all unique tags for filtering
  const allTags = Array.from(new Set(entries.flatMap((entry) => entry.tags)))

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your journal...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (isEditing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">
          <div className="flex justify-end mb-4">
            <ThemeToggle />
          </div>
          <JournalEditor
            entry={editingEntry}
            onSave={handleSaveEntry}
            onCancel={() => {
              setIsEditing(false)
              setEditingEntry(undefined)
            }}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex">
      <Sidebar />

      <main className="flex-1 p-6 overflow-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-balance">My Journal</h1>
                <p className="text-muted-foreground">Your personal space for reflection and growth</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleExportEntries} variant="outline" size="sm" className="bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button onClick={handleNewEntry} className="bg-primary/80 hover:bg-primary">
              <Plus className="h-4 w-4 mr-2" />
              New Entry
            </Button>
            <ThemeToggle />
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeView} onValueChange={(value) => setActiveView(value as any)} className="mb-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="entries" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Entries
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="entries" className="space-y-6">
            {/* Stats */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <GlassCard className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-600">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{stats.totalEntries}</div>
                      <div className="text-sm text-muted-foreground">Total Entries</div>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-500/20 text-green-600">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{stats.currentStreak}</div>
                      <div className="text-sm text-muted-foreground">Day Streak</div>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/20 text-purple-600">
                      <Target className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{stats.averageWordsPerEntry}</div>
                      <div className="text-sm text-muted-foreground">Avg Words</div>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-pink-500/20 text-pink-600">
                      <Heart className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">
                        {Object.keys(stats.moodDistribution).length > 0
                          ? Object.entries(stats.moodDistribution).reduce((a, b) => (a[1] > b[1] ? a : b))[0]
                          : "N/A"}
                      </div>
                      <div className="text-sm text-muted-foreground">Top Mood</div>
                    </div>
                  </div>
                </GlassCard>
              </div>
            )}

            {/* Enhanced Filters */}
            <GlassCard className="p-4">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search entries..."
                    className="pl-10"
                  />
                </div>

                <select
                  value={selectedMood}
                  onChange={(e) => setSelectedMood(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-background border border-border focus:border-primary focus:outline-none"
                >
                  <option value="all">All Moods</option>
                  <option value="very-happy">Very Happy</option>
                  <option value="happy">Happy</option>
                  <option value="excited">Excited</option>
                  <option value="neutral">Neutral</option>
                  <option value="anxious">Anxious</option>
                  <option value="sad">Sad</option>
                  <option value="angry">Angry</option>
                  <option value="very-sad">Very Sad</option>
                </select>

                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-background border border-border focus:border-primary focus:outline-none"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
              </div>

              {/* Tag filters */}
              {allTags.length > 0 && (
                <div className="mt-4">
                  <div className="text-sm font-medium mb-2">Filter by tags:</div>
                  <div className="flex flex-wrap gap-2">
                    {allTags.map((tag) => (
                      <Badge
                        key={tag}
                        variant={selectedTags.includes(tag) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => {
                          setSelectedTags((prev) =>
                            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
                          )
                        }}
                      >
                        <Tag className="h-3 w-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>

            {/* Entries */}
            <div className="space-y-6">
              {filteredEntries.length === 0 ? (
                <GlassCard className="p-12 text-center">
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {entries.length === 0 ? "Start Your Journey" : "No entries found"}
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    {entries.length === 0
                      ? "Begin documenting your thoughts, feelings, and experiences."
                      : "Try adjusting your search or filter criteria."}
                  </p>
                  {entries.length === 0 && (
                    <Button onClick={handleNewEntry} className="bg-primary/80 hover:bg-primary">
                      <Plus className="h-4 w-4 mr-2" />
                      Write Your First Entry
                    </Button>
                  )}
                </GlassCard>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredEntries.map((entry) => (
                    <JournalEntryCard
                      key={entry.id}
                      entry={entry}
                      onEdit={handleEditEntry}
                      onDelete={handleDeleteEntry}
                    />
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {/* Analytics content would go here */}
            <GlassCard className="p-8 text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Analytics Dashboard</h3>
              <p className="text-muted-foreground">
                Detailed analytics and visualizations of your journaling patterns coming soon.
              </p>
            </GlassCard>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            {insights.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {insights.map((insight, index) => (
                  <GlassCard key={index} className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${insight.color} bg-current/10`}>{insight.icon}</div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{insight.title}</h3>
                        <p className="text-sm text-muted-foreground">{insight.description}</p>
                        <Badge variant="outline" className="mt-2 text-xs">
                          {insight.type}
                        </Badge>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            ) : (
              <GlassCard className="p-8 text-center">
                <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Insights Yet</h3>
                <p className="text-muted-foreground">
                  Keep writing entries to unlock personalized insights about your journaling patterns and emotional
                  trends.
                </p>
              </GlassCard>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
