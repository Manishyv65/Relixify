"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/ui/sidebar"
import { DashboardCard } from "@/components/ui/dashboard-card"
import { MoodSelector } from "@/components/ui/mood-selector"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ChatbotWidget } from "@/components/ui/chatbot-widget"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import {
  Heart,
  Brain,
  MessageCircle,
  BookOpen,
  Calendar,
  Users,
  Target,
  TrendingUp,
  Play,
  Award,
  Clock,
  Zap,
} from "lucide-react"

export default function DashboardPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [greeting, setGreeting] = useState("Good day")
  const [selectedMood, setSelectedMood] = useState<string>("")
  const [todaysGoals, setTodaysGoals] = useState([
    { id: 1, text: "Meditation (10 min)", completed: true },
    { id: 2, text: "Journal Entry", completed: false },
    { id: 3, text: "Gratitude Practice", completed: false },
  ])

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth")
      return
    }

    // Set dynamic greeting
    const hour = new Date().getHours()
    if (hour < 12) setGreeting("Good morning")
    else if (hour < 17) setGreeting("Good afternoon")
    else setGreeting("Good evening")
  }, [user, isLoading, router])

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood)
    // In a real app, this would save to backend
    console.log("Mood selected:", mood)
  }

  const toggleGoal = (goalId: number) => {
    setTodaysGoals((prev) => prev.map((goal) => (goal.id === goalId ? { ...goal, completed: !goal.completed } : goal)))
  }

  const completedGoals = todaysGoals.filter((goal) => goal.completed).length
  const goalProgress = (completedGoals / todaysGoals.length) * 100

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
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
        {/* Welcome Section */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {greeting}, {user.name.split(" ")[0]}!
            </h1>
            <p className="text-muted-foreground">Ready to continue your wellness journey today?</p>
          </div>
          <ThemeToggle />
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Quick Mood Check */}
          <DashboardCard
            title="Quick Mood Check"
            subtitle="How are you feeling right now?"
            icon={<Heart className="w-6 h-6" />}
            className="md:col-span-2 lg:col-span-3"
          >
            <MoodSelector onMoodSelect={handleMoodSelect} selectedMood={selectedMood} className="mb-4" />
            {selectedMood && (
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Thanks for sharing! Based on your mood, here are some suggestions:
                </p>
                <div className="flex justify-center space-x-2">
                  <Button size="sm" variant="outline" onClick={() => router.push("/meditation")}>
                    Try Meditation
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => router.push("/journal")}>
                    Write in Journal
                  </Button>
                </div>
              </div>
            )}
          </DashboardCard>

          {/* Today's Goals */}
          <DashboardCard
            title="Today's Goals"
            subtitle={`${completedGoals}/${todaysGoals.length} completed`}
            icon={<Target className="w-6 h-6" />}
          >
            <div className="space-y-3 mb-4">
              {todaysGoals.map((goal) => (
                <div key={goal.id} className="flex items-center space-x-3">
                  <button
                    onClick={() => toggleGoal(goal.id)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      goal.completed
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-muted-foreground hover:border-primary"
                    }`}
                  >
                    {goal.completed && <span className="text-xs">✓</span>}
                  </button>
                  <span
                    className={`text-sm ${goal.completed ? "line-through text-muted-foreground" : "text-foreground"}`}
                  >
                    {goal.text}
                  </span>
                </div>
              ))}
            </div>
            <Progress value={goalProgress} className="mb-2" />
            <p className="text-xs text-muted-foreground text-center">{Math.round(goalProgress)}% complete</p>
          </DashboardCard>

          {/* Quick Meditation */}
          <DashboardCard
            title="Quick Meditation"
            subtitle="Take 5 minutes for mindfulness"
            icon={<Brain className="w-6 h-6" />}
            onClick={() => router.push("/meditation")}
          >
            <div className="text-center">
              <Button className="w-full mb-3" onClick={() => router.push("/meditation")}>
                <Play className="w-4 h-4 mr-2" />
                Start 5-min Session
              </Button>
              <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  <span>7 days streak</span>
                </div>
                <div className="flex items-center">
                  <Award className="w-4 h-4 mr-1" />
                  <span>42 sessions</span>
                </div>
              </div>
            </div>
          </DashboardCard>

          {/* AI Therapy Chat */}
          <DashboardCard
            title="AI Therapy Assistant"
            subtitle="Get instant support and guidance"
            icon={<MessageCircle className="w-6 h-6" />}
            onClick={() => router.push("/ai-therapy")}
          >
            <div className="text-center">
              <Button className="w-full mb-3" onClick={() => router.push("/ai-therapy")}>
                <MessageCircle className="w-4 h-4 mr-2" />
                Start Chat
              </Button>
              <p className="text-xs text-muted-foreground">Last session: 2 hours ago</p>
            </div>
          </DashboardCard>

          {/* Progress Tracking */}
          <DashboardCard
            title="Your Progress"
            subtitle="See how you're improving"
            icon={<TrendingUp className="w-6 h-6" />}
            onClick={() => router.push("/progress")}
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">+15%</div>
              <p className="text-sm text-muted-foreground mb-3">Mood improvement this week</p>
              <Button variant="outline" size="sm" className="w-full bg-transparent">
                View Details
              </Button>
            </div>
          </DashboardCard>

          {/* Journal Entry */}
          <DashboardCard
            title="Daily Journal"
            subtitle="Reflect on your thoughts"
            icon={<BookOpen className="w-6 h-6" />}
            onClick={() => router.push("/journal")}
          >
            <div className="text-center">
              <Button className="w-full mb-3" onClick={() => router.push("/journal")}>
                <BookOpen className="w-4 h-4 mr-2" />
                Write Entry
              </Button>
              <p className="text-xs text-muted-foreground">3 entries this week</p>
            </div>
          </DashboardCard>

          {/* Appointments */}
          <DashboardCard
            title="Appointments"
            subtitle="Manage your sessions"
            icon={<Calendar className="w-6 h-6" />}
            onClick={() => router.push("/appointments")}
          >
            <div className="text-center">
              <div className="mb-3">
                <p className="text-sm font-medium">Next appointment:</p>
                <p className="text-xs text-muted-foreground">Tomorrow at 2:00 PM</p>
              </div>
              <Button variant="outline" size="sm" className="w-full bg-transparent">
                View Schedule
              </Button>
            </div>
          </DashboardCard>

          {/* Community */}
          <DashboardCard
            title="Community"
            subtitle="Connect with others"
            icon={<Users className="w-6 h-6" />}
            onClick={() => router.push("/community")}
          >
            <div className="text-center">
              <div className="mb-3">
                <p className="text-sm font-medium">5 new messages</p>
                <p className="text-xs text-muted-foreground">in Anxiety Support group</p>
              </div>
              <Button variant="outline" size="sm" className="w-full bg-transparent">
                Join Discussion
              </Button>
            </div>
          </DashboardCard>

          {/* Wellness Streak */}
          <DashboardCard
            title="Wellness Streak"
            subtitle="Keep up the great work!"
            icon={<Zap className="w-6 h-6" />}
            className="md:col-span-2 lg:col-span-1"
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">7</div>
              <p className="text-sm text-muted-foreground mb-3">days in a row</p>
              <div className="flex justify-center space-x-1">
                {[...Array(7)].map((_, i) => (
                  <div key={i} className="w-3 h-3 rounded-full bg-primary" />
                ))}
              </div>
            </div>
          </DashboardCard>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => router.push("/mood")}>
              <Heart className="w-4 h-4 mr-2" />
              Log Mood
            </Button>
            <Button variant="outline" onClick={() => router.push("/meditation")}>
              <Brain className="w-4 h-4 mr-2" />
              Meditate
            </Button>
            <Button variant="outline" onClick={() => router.push("/journal")}>
              <BookOpen className="w-4 h-4 mr-2" />
              Write
            </Button>
            <Button variant="outline" onClick={() => router.push("/appointments")}>
              <Calendar className="w-4 h-4 mr-2" />
              Book Session
            </Button>
          </div>
        </div>
      </main>

      <ChatbotWidget />
    </div>
  )
}
