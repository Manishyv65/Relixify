"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Brain, RotateCcw, Trophy, Clock } from "lucide-react"

interface MemoryMatchProps {
  onComplete?: () => void
}

interface GameCard {
  id: number
  symbol: string
  isFlipped: boolean
  isMatched: boolean
  color: string
}

const symbols = ["🧘", "🌸", "🍃", "💚", "🌙", "⭐", "🦋", "🌺"]
const colors = [
  "from-pink-400 to-rose-400",
  "from-blue-400 to-cyan-400",
  "from-green-400 to-emerald-400",
  "from-purple-400 to-violet-400",
  "from-yellow-400 to-orange-400",
  "from-indigo-400 to-blue-400",
  "from-teal-400 to-green-400",
  "from-red-400 to-pink-400",
]

export function MemoryMatch({ onComplete }: MemoryMatchProps) {
  const [cards, setCards] = useState<GameCard[]>([])
  const [flippedCards, setFlippedCards] = useState<number[]>([])
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [moves, setMoves] = useState(0)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameCompleted, setGameCompleted] = useState(false)

  // Initialize game
  useEffect(() => {
    initializeGame()
  }, [])

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (gameStarted && !gameCompleted) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [gameStarted, gameCompleted])

  // Check for game completion
  useEffect(() => {
    if (matchedPairs === symbols.length && !gameCompleted) {
      setGameCompleted(true)
      setGameStarted(false)
      setTimeout(() => onComplete?.(), 1500)
    }
  }, [matchedPairs, gameCompleted, onComplete])

  const initializeGame = () => {
    const gameCards: GameCard[] = []
    symbols.forEach((symbol, index) => {
      // Add two cards for each symbol
      gameCards.push(
        {
          id: index * 2,
          symbol,
          isFlipped: false,
          isMatched: false,
          color: colors[index],
        },
        {
          id: index * 2 + 1,
          symbol,
          isFlipped: false,
          isMatched: false,
          color: colors[index],
        },
      )
    })

    // Shuffle cards
    const shuffledCards = gameCards.sort(() => Math.random() - 0.5)
    setCards(shuffledCards)
    setFlippedCards([])
    setMatchedPairs(0)
    setMoves(0)
    setTimeElapsed(0)
    setGameStarted(false)
    setGameCompleted(false)
  }

  const handleCardClick = (cardId: number) => {
    if (!gameStarted) setGameStarted(true)

    const card = cards.find((c) => c.id === cardId)
    if (!card || card.isFlipped || card.isMatched || flippedCards.length >= 2) {
      return
    }

    const newFlippedCards = [...flippedCards, cardId]
    setFlippedCards(newFlippedCards)

    // Flip the card
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c)))

    if (newFlippedCards.length === 2) {
      setMoves((prev) => prev + 1)

      const [firstId, secondId] = newFlippedCards
      const firstCard = cards.find((c) => c.id === firstId)
      const secondCard = cards.find((c) => c.id === secondId)

      if (firstCard && secondCard && firstCard.symbol === secondCard.symbol) {
        // Match found
        setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.id === firstId || c.id === secondId ? { ...c, isMatched: true } : c)))
          setMatchedPairs((prev) => prev + 1)
          setFlippedCards([])
        }, 500)
      } else {
        // No match - flip back after delay
        setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.id === firstId || c.id === secondId ? { ...c, isFlipped: false } : c)))
          setFlippedCards([])
        }, 1000)
      }
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getScoreRating = () => {
    if (moves <= 12) return { rating: "Excellent", color: "text-green-600", stars: 3 }
    if (moves <= 18) return { rating: "Good", color: "text-blue-600", stars: 2 }
    return { rating: "Keep Practicing", color: "text-orange-600", stars: 1 }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card className="game-card-3d">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Brain className="h-8 w-8 text-primary" />
            Memory Match
          </CardTitle>
          <p className="text-muted-foreground">Match pairs of wellness symbols to boost your cognitive function</p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Game Stats */}
          <div className="flex justify-center space-x-8">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Time</span>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {formatTime(timeElapsed)}
              </Badge>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Brain className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Moves</span>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {moves}
              </Badge>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Trophy className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Pairs</span>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {matchedPairs}/{symbols.length}
              </Badge>
            </div>
          </div>

          {/* Game Board */}
          <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
            {cards.map((card) => (
              <div
                key={card.id}
                className={`
                  memory-card aspect-square cursor-pointer relative
                  ${card.isFlipped || card.isMatched ? "flipped" : ""}
                  ${card.isMatched ? "opacity-75" : ""}
                `}
                onClick={() => handleCardClick(card.id)}
              >
                <div className="absolute inset-0 rounded-xl border-2 border-border bg-card flex items-center justify-center">
                  {card.isFlipped || card.isMatched ? (
                    <div className={`text-4xl bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                      {card.symbol}
                    </div>
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full opacity-50" />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Game Completion */}
          {gameCompleted && (
            <div className="text-center space-y-4 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
              <Trophy className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-2xl font-bold text-foreground">Congratulations!</h3>
              <div className="space-y-2">
                <p className="text-muted-foreground">
                  Completed in {formatTime(timeElapsed)} with {moves} moves
                </p>
                <Badge className={`text-lg px-4 py-2 ${getScoreRating().color}`}>
                  {getScoreRating().rating} {"⭐".repeat(getScoreRating().stars)}
                </Badge>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center">
            <Button onClick={initializeGame} size="lg" variant="outline">
              <RotateCcw className="h-5 w-5 mr-2" />
              New Game
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card className="game-card-3d">
        <CardHeader>
          <CardTitle className="text-foreground">Cognitive Benefits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <Brain className="h-8 w-8 text-primary mx-auto" />
              <h3 className="font-semibold text-foreground">Memory Enhancement</h3>
              <p className="text-sm text-muted-foreground">Strengthens working memory and recall abilities</p>
            </div>

            <div className="text-center space-y-2">
              <Trophy className="h-8 w-8 text-secondary mx-auto" />
              <h3 className="font-semibold text-foreground">Focus Training</h3>
              <p className="text-sm text-muted-foreground">Improves concentration and attention span</p>
            </div>

            <div className="text-center space-y-2">
              <Clock className="h-8 w-8 text-accent mx-auto" />
              <h3 className="font-semibold text-foreground">Processing Speed</h3>
              <p className="text-sm text-muted-foreground">Enhances cognitive processing and reaction time</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
