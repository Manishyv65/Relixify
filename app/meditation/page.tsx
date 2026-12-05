"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/ui/sidebar"
import { MeditationCard } from "@/components/ui/meditation-card"
import { MeditationTimer } from "@/components/ui/meditation-timer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GlassCard } from "@/components/ui/glass-card"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  MeditationService,
  meditationSessions,
  meditationCategories,
  type MeditationSession,
} from "@/lib/meditation-data"
import {
  Brain,
  Clock,
  Target,
  Search,
  Star,
  Award,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Sparkles,
  Leaf,
  Moon,
  Sun,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function MeditationPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [activeSession, setActiveSession] = useState<MeditationSession | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [filteredSessions, setFilteredSessions] = useState(meditationSessions)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(0.7)
  const [isMuted, setIsMuted] = useState(false)
  const [selectedAmbience, setSelectedAmbience] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth")
      return
    }
  }, [user, isLoading, router])

  useEffect(() => {
    let filtered = meditationSessions

    // Filter by search query
    if (searchQuery) {
      filtered = MeditationService.searchSessions(searchQuery)
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter((session) => session.category === selectedCategory)
    }

    // Filter by favorites
    if (showFavoritesOnly) {
      const favorites = MeditationService.getFavorites()
      filtered = filtered.filter((session) => favorites.includes(session.id))
    }

    setFilteredSessions(filtered)
  }, [searchQuery, selectedCategory, showFavoritesOnly])

  const handleSessionComplete = () => {
    if (activeSession) {
      MeditationService.saveProgress({
        sessionId: activeSession.id,
        duration: activeSession.duration,
        rating: 5, // Default rating, in a real app this would be user input
      })

      toast({
        title: "Session Complete!",
        description: `Great job completing "${activeSession.title}". Keep up the practice!`,
      })

      setActiveSession(null)
    }
  }

  const handleSessionProgress = (elapsed: number, total: number) => {
    setCurrentTime(elapsed)
    // Could be used to save progress periodically
    console.log(`Progress: ${elapsed}/${total} seconds`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading meditation sessions...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const stats = MeditationService.getStats()
  const favorites = MeditationService.getFavorites()
  const weeklyGoal = 7 // sessions per week
  const weeklyProgress = Math.min((stats.currentStreak / weeklyGoal) * 100, 100)

  // If there's an active session, show the enhanced timer
  if (activeSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">
          <div className="flex justify-end mb-4">
            <ThemeToggle />
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full mb-4">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span className="text-white/80 text-sm">Now Playing</span>
              </div>
              <h1 className="text-4xl font-bold text-white mb-2">{activeSession.title}</h1>
              <p className="text-white/70 text-lg max-w-2xl mx-auto">{activeSession.description}</p>
              <div className="flex items-center justify-center gap-4 mt-4">
                <Badge className="bg-white/20 text-white border-white/30">{activeSession.category}</Badge>
                <Badge className="bg-white/20 text-white border-white/30">{activeSession.duration} min</Badge>
                <Badge className="bg-white/20 text-white border-white/30">{activeSession.difficulty}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              {/* Main timer */}
              <div className="lg:col-span-2">
                <GlassCard className="p-8 text-center">
                  <MeditationTimer
                    duration={activeSession.duration}
                    onComplete={handleSessionComplete}
                    onProgress={handleSessionProgress}
                    className="mb-6"
                  />

                  {/* Enhanced controls */}
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    >
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsMuted(!isMuted)}
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    >
                      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </Button>
                  </div>

                  {/* Progress indicator */}
                  <div className="w-full bg-white/20 rounded-full h-2 mb-4">
                    <div
                      className="bg-gradient-to-r from-blue-400 to-purple-400 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${(currentTime / (activeSession.duration * 60)) * 100}%` }}
                    />
                  </div>

                  <div className="text-white/70 text-sm">
                    {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, "0")} /{" "}
                    {activeSession.duration}:00
                  </div>
                </GlassCard>
              </div>

              {/* Ambience controls */}
              <div className="space-y-6">
                <GlassCard className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Ambient Sounds</h3>
                  <div className="space-y-3">
                    {[
                      { id: "rain", name: "Rain", icon: "🌧️" },
                      { id: "forest", name: "Forest", icon: "🌲" },
                      { id: "ocean", name: "Ocean", icon: "🌊" },
                      { id: "birds", name: "Birds", icon: "🐦" },
                      { id: "silence", name: "Silence", icon: "🤫" },
                    ].map((ambience) => (
                      <Button
                        key={ambience.id}
                        variant={selectedAmbience === ambience.id ? "default" : "outline"}
                        className={`w-full justify-start ${
                          selectedAmbience === ambience.id
                            ? "bg-white/20 text-white"
                            : "bg-white/10 border-white/20 text-white/70 hover:bg-white/20"
                        }`}
                        onClick={() => setSelectedAmbience(ambience.id)}
                      >
                        <span className="mr-2">{ambience.icon}</span>
                        {ambience.name}
                      </Button>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Session Stats</h3>
                  <div className="space-y-3 text-white/70">
                    <div className="flex justify-between">
                      <span>Sessions Today</span>
                      <span className="text-white">2</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Current Streak</span>
                      <span className="text-white">{stats.currentStreak} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Time</span>
                      <span className="text-white">
                        {Math.floor(stats.totalMinutes / 60)}h {stats.totalMinutes % 60}m
                      </span>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </div>

            <div className="text-center">
              <Button
                variant="outline"
                onClick={() => setActiveSession(null)}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                End Session
              </Button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex">
      <Sidebar />

      <main className="flex-1 p-6 overflow-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Meditation Studio</h1>
            <p className="text-muted-foreground text-lg">
              Transform your mind through guided meditation and mindfulness
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Brain className="w-8 h-8 text-blue-500" />
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Active</Badge>
            </div>
            <div className="text-2xl font-bold text-foreground">{stats.totalSessions}</div>
            <p className="text-sm text-muted-foreground">Total Sessions</p>
            <div className="mt-2 text-xs text-green-600">+3 this week</div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Clock className="w-8 h-8 text-purple-500" />
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Weekly Goal</div>
                <div className="text-xs font-medium">{Math.round(weeklyProgress)}%</div>
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground">{Math.floor(stats.totalMinutes / 60)}h</div>
            <p className="text-sm text-muted-foreground">{stats.totalMinutes % 60}m total time</p>
            <div className="mt-2 w-full bg-muted rounded-full h-2">
              <div
                className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${weeklyProgress}%` }}
              />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Target className="w-8 h-8 text-orange-500" />
              <div className="flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-medium">Streak</span>
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground">{stats.currentStreak}</div>
            <p className="text-sm text-muted-foreground">Days in a row</p>
            <div className="mt-2 text-xs text-orange-600">Keep it up!</div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Star className="w-8 h-8 text-yellow-500" />
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < Math.round(stats.averageRating) ? "text-yellow-400 fill-current" : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground">{stats.averageRating.toFixed(1)}</div>
            <p className="text-sm text-muted-foreground">Average Rating</p>
            <div className="mt-2 text-xs text-yellow-600">Excellent progress</div>
          </GlassCard>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-500" />
            Quick Start
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-blue-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sun className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">Morning Boost</h3>
                <p className="text-sm text-muted-foreground mb-4">Start your day with energy and focus</p>
                <Button size="sm" className="w-full">
                  5 min session
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-green-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Leaf className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Stress Relief</h3>
                <p className="text-sm text-muted-foreground mb-4">Release tension and find calm</p>
                <Button size="sm" className="w-full">
                  10 min session
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-purple-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Moon className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold mb-2">Sleep Prep</h3>
                <p className="text-sm text-muted-foreground mb-4">Prepare for restful sleep</p>
                <Button size="sm" className="w-full">
                  15 min session
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search meditations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant={showFavoritesOnly ? "default" : "outline"}
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={!showFavoritesOnly ? "bg-transparent" : ""}
            >
              <Star className="w-4 h-4 mr-2" />
              Favorites ({favorites.length})
            </Button>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
              className={selectedCategory !== null ? "bg-transparent" : ""}
            >
              All
            </Button>
            {meditationCategories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className={selectedCategory !== category.id ? "bg-transparent" : ""}
              >
                <span className="mr-1">{category.icon}</span>
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Sessions Grid */}
        {filteredSessions.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No sessions found</h3>
            <p className="text-muted-foreground mb-4">
              {showFavoritesOnly ? "You haven't favorited any sessions yet." : "Try adjusting your search or filters."}
            </p>
            {showFavoritesOnly && (
              <Button onClick={() => setShowFavoritesOnly(false)} variant="outline" className="bg-transparent">
                Browse All Sessions
              </Button>
            )}
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSessions.map((session) => (
              <MeditationCard key={session.id} session={session} onPlay={setActiveSession} />
            ))}
          </div>
        )}

        {stats.totalSessions > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
              <Award className="w-6 h-6 text-yellow-500" />
              Your Achievements
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stats.totalSessions >= 1 && (
                <GlassCard className="p-6 text-center border-2 border-yellow-200 dark:border-yellow-800">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Award className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">First Steps</h3>
                  <p className="text-sm text-muted-foreground">Completed your first meditation session</p>
                  <Badge className="mt-3 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                    Unlocked
                  </Badge>
                </GlassCard>
              )}
              {stats.currentStreak >= 7 && (
                <GlassCard className="p-6 text-center border-2 border-blue-200 dark:border-blue-800">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Week Warrior</h3>
                  <p className="text-sm text-muted-foreground">Maintained a 7-day meditation streak</p>
                  <Badge className="mt-3 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Unlocked</Badge>
                </GlassCard>
              )}
              {stats.totalMinutes >= 60 && (
                <GlassCard className="p-6 text-center border-2 border-green-200 dark:border-green-800">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Hour of Peace</h3>
                  <p className="text-sm text-muted-foreground">Meditated for over 1 hour total</p>
                  <Badge className="mt-3 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    Unlocked
                  </Badge>
                </GlassCard>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
