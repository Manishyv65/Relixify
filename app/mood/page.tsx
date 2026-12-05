"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/ui/sidebar"
import { DashboardCard } from "@/components/ui/dashboard-card"
import { MoodChart } from "@/components/ui/mood-chart"
import { MoodEntryForm } from "@/components/ui/mood-entry-form"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { GlassCard } from "@/components/ui/glass-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { MoodService, moodTypes, type MoodEntry, type DetailedMoodStats } from "@/lib/mood-data"
import {
  Heart,
  TrendingUp,
  Calendar,
  Target,
  Plus,
  Clock,
  BarChart3,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Tag,
  Sun,
  Moon,
  Sunrise,
  Sunset,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function MoodPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [showEntryForm, setShowEntryForm] = useState(false)
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([])
  const [detailedStats, setDetailedStats] = useState<DetailedMoodStats | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth")
      return
    }

    // Load mood entries and detailed stats
    setMoodEntries(MoodService.getMoodEntries())
    setDetailedStats(MoodService.getDetailedMoodStats())
  }, [user, isLoading, router])

  const handleMoodSubmit = async (data: { mood: string; intensity: number; note?: string; tags?: string[] }) => {
    setIsSubmitting(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newEntry = MoodService.saveMoodEntry(data)
      setMoodEntries((prev) => [newEntry, ...prev])
      setDetailedStats(MoodService.getDetailedMoodStats())
      setShowEntryForm(false)

      toast({
        title: "Mood logged!",
        description: "Your mood entry has been saved successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save mood entry. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading mood tracker...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const stats = detailedStats || MoodService.getMoodStats()
  const chartData = MoodService.getMoodChartData(7)
  const todayEntries = moodEntries.filter((entry) => {
    const entryDate = new Date(entry.timestamp)
    const today = new Date()
    return entryDate.toDateString() === today.toDateString()
  })

  const getTimeIcon = (timeOfDay: string) => {
    switch (timeOfDay) {
      case "Morning":
        return <Sunrise className="w-4 h-4" />
      case "Afternoon":
        return <Sun className="w-4 h-4" />
      case "Evening":
        return <Sunset className="w-4 h-4" />
      case "Night":
        return <Moon className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex">
      <Sidebar />

      <main className="flex-1 p-6 overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Mood Tracker</h1>
            <p className="text-muted-foreground">Track and understand your emotional patterns</p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={() => setShowEntryForm(true)} className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Log Mood
            </Button>
            <ThemeToggle />
          </div>
        </div>

        {/* Entry Form Modal */}
        {showEntryForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
              <MoodEntryForm
                onSubmit={handleMoodSubmit}
                onCancel={() => setShowEntryForm(false)}
                isLoading={isSubmitting}
              />
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-4 max-w-lg">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <DashboardCard
                title="Today's Entries"
                subtitle={`${todayEntries.length} logged`}
                icon={<Calendar className="w-6 h-6" />}
              >
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{todayEntries.length}</div>
                  {todayEntries.length === 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 bg-transparent"
                      onClick={() => setShowEntryForm(true)}
                    >
                      Log First Entry
                    </Button>
                  )}
                </div>
              </DashboardCard>

              <DashboardCard
                title="Current Streak"
                subtitle={`${stats.streak} days`}
                icon={<Target className="w-6 h-6" />}
              >
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{stats.streak}</div>
                  <p className="text-xs text-muted-foreground mt-1">Keep it up!</p>
                </div>
              </DashboardCard>

              <DashboardCard
                title="Weekly Trend"
                subtitle={stats.weeklyTrend >= 0 ? "Improving" : "Declining"}
                icon={<TrendingUp className="w-6 h-6" />}
              >
                <div className="text-center">
                  <div className={`text-2xl font-bold ${stats.weeklyTrend >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {stats.weeklyTrend >= 0 ? "+" : ""}
                    {Math.round(stats.weeklyTrend)}%
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">vs last week</p>
                </div>
              </DashboardCard>

              <DashboardCard title="Most Common" subtitle="This week" icon={<Heart className="w-6 h-6" />}>
                <div className="text-center">
                  {(() => {
                    const moodType = moodTypes.find((m) => m.value === stats.mostCommonMood)
                    return (
                      <div>
                        <div className="text-2xl mb-1">{moodType?.emoji || "😐"}</div>
                        <p className="text-sm font-medium">{moodType?.label || "Okay"}</p>
                      </div>
                    )
                  })()}
                </div>
              </DashboardCard>
            </div>

            {/* Chart */}
            <div className="mb-8">
              <MoodChart data={chartData} />
            </div>

            {/* Recent Entries */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Recent Entries</h2>
              {moodEntries.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No mood entries yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start tracking your mood to see patterns and insights over time.
                  </p>
                  <Button onClick={() => setShowEntryForm(true)}>
                    <Plus className="w-4 w-4 mr-2" />
                    Log Your First Mood
                  </Button>
                </GlassCard>
              ) : (
                <div className="space-y-4">
                  {moodEntries.slice(0, 10).map((entry) => {
                    const moodType = moodTypes.find((m) => m.value === entry.mood)
                    return (
                      <GlassCard key={entry.id} className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="text-2xl">{moodType?.emoji || "😐"}</div>
                            <div>
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="font-medium">{moodType?.label || "Unknown"}</span>
                                <Badge variant="outline" className="text-xs">
                                  {entry.intensity}/10
                                </Badge>
                              </div>
                              {entry.note && <p className="text-sm text-muted-foreground mb-2">{entry.note}</p>}
                              {entry.tags && entry.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {entry.tags.map((tag) => (
                                    <Badge key={tag} variant="secondary" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center text-xs text-muted-foreground">
                              <Clock className="w-3 h-3 mr-1" />
                              {new Date(entry.timestamp).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </GlassCard>
                    )
                  })}

                  {moodEntries.length > 10 && (
                    <div className="text-center">
                      <Button variant="outline" className="bg-transparent">
                        Load More Entries
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {detailedStats && (
              <>
                {/* Mood Distribution */}
                <GlassCard className="p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Mood Distribution
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(detailedStats.moodDistribution).map(([mood, count]) => {
                      const moodType = moodTypes.find((m) => m.value === mood)
                      const percentage = (count / detailedStats.totalEntries) * 100
                      return (
                        <div key={mood} className="flex items-center gap-3">
                          <div className="flex items-center gap-2 w-24">
                            <span className="text-lg">{moodType?.emoji}</span>
                            <span className="text-sm font-medium">{moodType?.label}</span>
                          </div>
                          <div className="flex-1">
                            <Progress value={percentage} className="h-2" />
                          </div>
                          <div className="text-sm text-muted-foreground w-16 text-right">
                            {count} ({Math.round(percentage)}%)
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </GlassCard>

                {/* Monthly Trend */}
                {detailedStats.monthlyTrend.length > 0 && (
                  <GlassCard className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Monthly Trend</h3>
                    <div className="space-y-2">
                      {detailedStats.monthlyTrend.map((month) => (
                        <div key={month.month} className="flex items-center justify-between">
                          <span className="text-sm font-medium">{month.month}</span>
                          <div className="flex items-center gap-2">
                            <Progress value={(month.average / 5) * 100} className="w-24 h-2" />
                            <span className="text-sm text-muted-foreground w-12 text-right">
                              {month.average.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                )}

                {/* Best and Worst Days */}
                {(detailedStats.bestDay || detailedStats.worstDay) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {detailedStats.bestDay && (
                      <GlassCard className="p-6">
                        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2 text-green-600">
                          <CheckCircle className="w-5 h-5" />
                          Best Day
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {new Date(detailedStats.bestDay.date).toLocaleDateString()}
                        </p>
                        <div className="text-2xl font-bold text-green-600">
                          {detailedStats.bestDay.mood.toFixed(1)}/5
                        </div>
                      </GlassCard>
                    )}

                    {detailedStats.worstDay && (
                      <GlassCard className="p-6">
                        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2 text-red-600">
                          <AlertTriangle className="w-5 h-5" />
                          Challenging Day
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {new Date(detailedStats.worstDay.date).toLocaleDateString()}
                        </p>
                        <div className="text-2xl font-bold text-red-600">
                          {detailedStats.worstDay.mood.toFixed(1)}/5
                        </div>
                      </GlassCard>
                    )}
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="patterns" className="space-y-6">
            {detailedStats && (
              <>
                {/* Time Patterns */}
                {detailedStats.timePatterns.length > 0 && (
                  <GlassCard className="p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Time of Day Patterns
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {detailedStats.timePatterns.map((pattern) => {
                        const moodType = moodTypes.find((m) => m.value === pattern.mostCommonMood)
                        return (
                          <div key={pattern.timeOfDay} className="text-center p-4 rounded-lg bg-muted/50">
                            <div className="flex items-center justify-center gap-2 mb-2">
                              {getTimeIcon(pattern.timeOfDay)}
                              <span className="font-medium">{pattern.timeOfDay}</span>
                            </div>
                            <div className="text-2xl mb-1">{moodType?.emoji || "😐"}</div>
                            <div className="text-sm text-muted-foreground">Avg: {pattern.averageMood.toFixed(1)}/5</div>
                            <div className="text-xs text-muted-foreground">{pattern.count} entries</div>
                          </div>
                        )
                      })}
                    </div>
                  </GlassCard>
                )}

                {/* Tag Correlations */}
                {detailedStats.tagCorrelations.length > 0 && (
                  <GlassCard className="p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Tag className="w-5 h-5" />
                      Tag Correlations
                    </h3>
                    <div className="space-y-3">
                      {detailedStats.tagCorrelations.slice(0, 8).map((correlation) => (
                        <div key={correlation.tag} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{correlation.tag}</Badge>
                            <span className="text-sm text-muted-foreground">{correlation.count} entries</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-sm font-medium">{correlation.averageMood.toFixed(1)}/5</div>
                            <Badge
                              variant={
                                correlation.trend === "improving"
                                  ? "default"
                                  : correlation.trend === "declining"
                                    ? "destructive"
                                    : "secondary"
                              }
                              className="text-xs"
                            >
                              {correlation.trend}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            {detailedStats?.insights && detailedStats.insights.length > 0 ? (
              <div className="space-y-4">
                {detailedStats.insights.map((insight, index) => (
                  <GlassCard key={index} className="p-6">
                    <div className="flex items-start gap-4">
                      <div
                        className={`p-2 rounded-lg ${
                          insight.type === "warning"
                            ? "bg-red-100 text-red-600"
                            : insight.type === "achievement"
                              ? "bg-green-100 text-green-600"
                              : insight.type === "correlation"
                                ? "bg-blue-100 text-blue-600"
                                : "bg-purple-100 text-purple-600"
                        }`}
                      >
                        {insight.type === "warning" && <AlertTriangle className="w-5 h-5" />}
                        {insight.type === "achievement" && <CheckCircle className="w-5 h-5" />}
                        {insight.type === "correlation" && <BarChart3 className="w-5 h-5" />}
                        {insight.type === "pattern" && <Lightbulb className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{insight.title}</h3>
                          <Badge
                            variant={
                              insight.severity === "high"
                                ? "destructive"
                                : insight.severity === "medium"
                                  ? "default"
                                  : "secondary"
                            }
                          >
                            {insight.severity}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mb-2">{insight.description}</p>
                        {insight.actionable && <p className="text-sm font-medium text-primary">{insight.actionable}</p>}
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            ) : (
              <GlassCard className="p-8 text-center">
                <Lightbulb className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Insights Yet</h3>
                <p className="text-muted-foreground">
                  Keep logging your mood entries to unlock personalized insights about your emotional patterns.
                </p>
              </GlassCard>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
