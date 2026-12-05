"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Brain,
  Heart,
  Palette,
  TreePine,
  Target,
  Trophy,
  Star,
  Clock,
  Play,
  Zap,
  Music,
  Sparkles,
  Atom,
  Gauge,
} from "lucide-react"
import { BreathingBubble } from "@/components/games/breathing-bubble"
import { ZenColoring } from "@/components/games/zen-coloring"
import { MemoryMatch } from "@/components/games/memory-match"
import { GrowTree } from "@/components/games/grow-tree"
import { FocusFlow } from "@/components/games/focus-flow"
import { PatternFlow } from "@/components/games/pattern-flow"
import { SoundHarmony } from "@/components/games/sound-harmony"
import { NeuralNexus } from "@/components/games/neural-nexus"
import { QuantumFlow } from "@/components/games/quantum-flow"
import { SpeedSurge } from "@/components/games/speed-surge"
import { GameStorageManager, type GameStats } from "@/lib/game-storage"

interface Game {
  id: string
  title: string
  description: string
  icon: any
  category: string
  duration: string
  difficulty: "Easy" | "Medium" | "Hard"
  xpReward: number
  color: string
  component: any
  benefits: string[]
  isNew?: boolean
}

const games: Game[] = [
  {
    id: "breathing-bubble",
    title: "Breathing Bubble",
    description: "Interactive 3D breathing visualization to reduce stress and anxiety",
    icon: Heart,
    category: "Stress Relief",
    duration: "2-5 min",
    difficulty: "Easy",
    xpReward: 10,
    color: "from-blue-400 to-purple-500",
    component: BreathingBubble,
    benefits: ["Reduces anxiety", "Improves focus", "Lowers heart rate"],
  },
  {
    id: "zen-coloring",
    title: "Zen Coloring",
    description: "Digital mandala coloring for mindfulness and creativity",
    icon: Palette,
    category: "Mindfulness",
    duration: "5-15 min",
    difficulty: "Easy",
    xpReward: 15,
    color: "from-pink-400 to-orange-400",
    component: ZenColoring,
    benefits: ["Enhances creativity", "Promotes mindfulness", "Reduces stress"],
  },
  {
    id: "memory-match",
    title: "Memory Match",
    description: "Card matching game with wellness themes to boost cognitive function",
    icon: Brain,
    category: "Cognitive",
    duration: "3-8 min",
    difficulty: "Medium",
    xpReward: 20,
    color: "from-green-400 to-blue-500",
    component: MemoryMatch,
    benefits: ["Improves memory", "Enhances concentration", "Boosts cognitive function"],
  },
  {
    id: "grow-tree",
    title: "Grow-a-Tree",
    description: "Virtual tree growing game that reflects your wellness journey",
    icon: TreePine,
    category: "Progress",
    duration: "Ongoing",
    difficulty: "Easy",
    xpReward: 25,
    color: "from-green-500 to-emerald-600",
    component: GrowTree,
    benefits: ["Tracks progress", "Motivates consistency", "Visual achievement"],
  },
  {
    id: "focus-flow",
    title: "Focus Flow",
    description: "Concentration game with flowing patterns to enhance mental clarity",
    icon: Target,
    category: "Focus",
    duration: "5-10 min",
    difficulty: "Hard",
    xpReward: 30,
    color: "from-purple-500 to-indigo-600",
    component: FocusFlow,
    benefits: ["Improves focus", "Enhances attention span", "Builds mental clarity"],
  },
  {
    id: "pattern-flow",
    title: "Pattern Flow",
    description: "Click glowing patterns to improve reaction time and visual attention",
    icon: Zap,
    category: "Reaction",
    duration: "3-7 min",
    difficulty: "Medium",
    xpReward: 25,
    color: "from-cyan-400 to-blue-600",
    component: PatternFlow,
    benefits: ["Improves reaction time", "Enhances visual attention", "Builds focus"],
    isNew: true,
  },
  {
    id: "sound-harmony",
    title: "Sound Harmony",
    description: "Auditory memory game with musical sequences for mindful listening",
    icon: Music,
    category: "Auditory",
    duration: "4-10 min",
    difficulty: "Hard",
    xpReward: 35,
    color: "from-violet-500 to-purple-600",
    component: SoundHarmony,
    benefits: ["Improves auditory memory", "Enhances concentration", "Develops musical awareness"],
    isNew: true,
  },
  {
    id: "neural-nexus",
    title: "Neural Nexus",
    description: "Advanced pattern recognition and sequence memory training with neural network visualization",
    icon: Brain,
    category: "Cognitive Elite",
    duration: "5-15 min",
    difficulty: "Hard",
    xpReward: 50,
    color: "from-indigo-500 to-purple-600",
    component: NeuralNexus,
    benefits: ["Advanced pattern recognition", "Working memory enhancement", "Neural pathway optimization"],
    isNew: true,
  },
  {
    id: "quantum-flow",
    title: "Quantum Flow",
    description: "Manipulate quantum particles with precision timing and strategic thinking",
    icon: Atom,
    category: "Physics Simulation",
    duration: "3-10 min",
    difficulty: "Hard",
    xpReward: 45,
    color: "from-cyan-500 to-blue-600",
    component: QuantumFlow,
    benefits: ["Reaction time improvement", "Strategic thinking", "Hand-eye coordination"],
    isNew: true,
  },
  {
    id: "speed-surge",
    title: "Speed Surge",
    description: "Lightning-fast reflex training with moving targets and precision shooting",
    icon: Gauge,
    category: "Reflex Training",
    duration: "2-8 min",
    difficulty: "Hard",
    xpReward: 40,
    color: "from-orange-500 to-red-600",
    component: SpeedSurge,
    benefits: ["Lightning reflexes", "Hand-eye coordination", "Precision targeting"],
    isNew: true,
  },
]

export default function GamesPage() {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const [gameStats, setGameStats] = useState<GameStats>(GameStorageManager.getStats())
  const [isPlaying, setIsPlaying] = useState(false)
  const [gameCompleted, setGameCompleted] = useState(false)

  useEffect(() => {
    // Set games theme when component mounts
    document.documentElement.setAttribute("data-theme", "games")

    // Load fresh stats
    setGameStats(GameStorageManager.getStats())

    return () => {
      // Reset to default theme when component unmounts
      document.documentElement.removeAttribute("data-theme")
    }
  }, [])

  // Refresh stats when returning from a game
  useEffect(() => {
    if (!isPlaying && !selectedGame) {
      setGameStats(GameStorageManager.getStats())
    }
  }, [isPlaying, selectedGame])

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "Hard":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const xpToNextLevel = gameStats.level * 300 - (gameStats.xp % 300)
  const levelProgress = ((gameStats.xp % 300) / 300) * 100

  const handleGameComplete = () => {
    setIsPlaying(false)
    setGameCompleted(true)
    // Refresh stats after game completion
    setTimeout(() => {
      setGameStats(GameStorageManager.getStats())
    }, 100)
  }

  const handlePlayAgain = () => {
    setGameCompleted(false)
    setIsPlaying(true)
  }

  const handleBackToGames = () => {
    setIsPlaying(false)
    setSelectedGame(null)
    setGameCompleted(false)
  }

  if (selectedGame && (isPlaying || gameCompleted)) {
    const GameComponent = selectedGame.component
    return (
      <div className="min-h-screen games-gradient">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={handleBackToGames} className="backdrop-blur-lg bg-card/90">
                ← Back to Games
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  {selectedGame.title}
                  {selectedGame.isNew && (
                    <Badge className="bg-gradient-to-r from-pink-500 to-violet-500 text-white">
                      <Sparkles className="h-3 w-3 mr-1" />
                      NEW
                    </Badge>
                  )}
                </h1>
                <p className="text-muted-foreground">{selectedGame.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={getDifficultyColor(selectedGame.difficulty)}>{selectedGame.difficulty}</Badge>
              {gameCompleted && (
                <Button onClick={handlePlayAgain} className="bg-gradient-to-r from-green-500 to-emerald-600">
                  <Play className="h-4 w-4 mr-2" />
                  Play Again
                </Button>
              )}
            </div>
          </div>
          <GameComponent onComplete={handleGameComplete} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen games-gradient">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-foreground mb-4">Mindful Games</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Engage your mind with wellness-focused games designed to reduce stress, improve focus, and enhance your
            mental well-being
          </p>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="backdrop-blur-lg bg-card/90 border border-border/30 transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <Trophy className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{gameStats.totalGamesPlayed}</p>
              <p className="text-sm text-muted-foreground">Games Played</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-lg bg-card/90 border border-border/30 transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <Clock className="h-8 w-8 text-secondary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">
                {Math.floor(gameStats.totalTimeSpent / 60)}h {gameStats.totalTimeSpent % 60}m
              </p>
              <p className="text-sm text-muted-foreground">Time Played</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-lg bg-card/90 border border-border/30 transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <Zap className="h-8 w-8 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{gameStats.streakDays}</p>
              <p className="text-sm text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-lg bg-card/90 border border-border/30 transition-all duration-300 hover:scale-105">
            <CardContent className="p-6 text-center">
              <Star className="h-8 w-8 text-chart-4 mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">Level {gameStats.level}</p>
              <div className="mt-2">
                <Progress value={levelProgress} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">{xpToNextLevel} XP to next level</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="games" className="space-y-8">
          <TabsList className="grid w-full grid-cols-2 backdrop-blur-lg bg-card/90">
            <TabsTrigger value="games">Available Games</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>

          <TabsContent value="games" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {games.map((game) => {
                const IconComponent = game.icon
                const gameSpecificStats = gameStats.gameSpecificStats[game.id]

                return (
                  <Card
                    key={game.id}
                    className="backdrop-blur-lg bg-card/90 border border-border/30 group cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl"
                    onClick={() => setSelectedGame(game)}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-r ${game.color} text-white relative`}>
                          <IconComponent className="h-6 w-6" />
                          {game.isNew && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-pink-500 rounded-full animate-pulse" />
                          )}
                        </div>
                        <div className="flex flex-col items-end space-y-1">
                          <Badge className={getDifficultyColor(game.difficulty)}>{game.difficulty}</Badge>
                          {game.isNew && (
                            <Badge className="bg-gradient-to-r from-pink-500 to-violet-500 text-white text-xs">
                              NEW
                            </Badge>
                          )}
                        </div>
                      </div>
                      <CardTitle className="text-xl text-foreground">{game.title}</CardTitle>
                      <CardDescription className="text-muted-foreground">{game.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Duration: {game.duration}</span>
                        <span className="text-primary font-medium">+{game.xpReward} XP</span>
                      </div>

                      {gameSpecificStats && (
                        <div className="text-xs text-muted-foreground space-y-1">
                          <div className="flex justify-between">
                            <span>Played:</span>
                            <span>{gameSpecificStats.timesPlayed} times</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Best Score:</span>
                            <span>{gameSpecificStats.bestScore}</span>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">Benefits:</p>
                        <div className="flex flex-wrap gap-1">
                          {game.benefits.map((benefit, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {benefit}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <Button
                        className="w-full group-hover:scale-105 transition-transform"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedGame(game)
                          setIsPlaying(true)
                        }}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Play Now
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {gameStats.badges.map((badge, index) => (
                <Card
                  key={index}
                  className="backdrop-blur-lg bg-card/90 border border-border/30 text-center transition-all duration-300 hover:scale-105"
                >
                  <CardContent className="p-6">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center">
                      <Trophy className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-foreground">{badge}</h3>
                    <p className="text-sm text-muted-foreground mt-1">Achievement unlocked!</p>
                  </CardContent>
                </Card>
              ))}

              {gameStats.badges.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">No Achievements Yet</h3>
                  <p className="text-muted-foreground">Start playing games to unlock achievements!</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
