export interface GameStats {
  totalGamesPlayed: number
  totalTimeSpent: number // in minutes
  streakDays: number
  level: number
  xp: number
  badges: string[]
  lastPlayDate: string
  gameSpecificStats: {
    [gameId: string]: {
      timesPlayed: number
      bestScore: number
      totalTimeSpent: number
      achievements: string[]
    }
  }
}

export interface GameSession {
  gameId: string
  startTime: number
  endTime?: number
  score?: number
  completed: boolean
  xpEarned: number
}

const STORAGE_KEY = "relixify_game_stats"
const SESSION_KEY = "relixify_current_session"

export class GameStorageManager {
  static getStats(): GameStats {
    if (typeof window === "undefined") {
      return this.getDefaultStats()
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const stats = JSON.parse(stored)
        // Check if it's a new day for streak calculation
        const today = new Date().toDateString()
        const lastPlay = new Date(stats.lastPlayDate).toDateString()

        if (today !== lastPlay) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const wasYesterday = yesterday.toDateString() === lastPlay

          if (!wasYesterday && stats.streakDays > 0) {
            stats.streakDays = 0 // Reset streak if missed a day
          }
        }

        return { ...this.getDefaultStats(), ...stats }
      }
    } catch (error) {
      console.error("Error loading game stats:", error)
    }

    return this.getDefaultStats()
  }

  static saveStats(stats: GameStats): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
    } catch (error) {
      console.error("Error saving game stats:", error)
    }
  }

  static startSession(gameId: string): GameSession {
    const session: GameSession = {
      gameId,
      startTime: Date.now(),
      completed: false,
      xpEarned: 0,
    }

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      } catch (error) {
        console.error("Error saving game session:", error)
      }
    }

    return session
  }

  static completeSession(score?: number, xpEarned = 0): void {
    if (typeof window === "undefined") return

    try {
      const sessionData = localStorage.getItem(SESSION_KEY)
      if (!sessionData) return

      const session: GameSession = JSON.parse(sessionData)
      session.endTime = Date.now()
      session.completed = true
      session.score = score
      session.xpEarned = xpEarned

      // Update stats
      const stats = this.getStats()
      const timeSpent = Math.round((session.endTime - session.startTime) / 60000) // Convert to minutes

      // Update general stats
      stats.totalGamesPlayed += 1
      stats.totalTimeSpent += timeSpent
      stats.xp += xpEarned
      stats.level = Math.floor(stats.xp / 300) + 1

      // Update streak
      const today = new Date().toDateString()
      const lastPlay = stats.lastPlayDate
      if (today !== lastPlay) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const wasYesterday = yesterday.toDateString() === lastPlay

        if (wasYesterday || stats.streakDays === 0) {
          stats.streakDays += 1
        } else {
          stats.streakDays = 1
        }
      }
      stats.lastPlayDate = today

      // Update game-specific stats
      if (!stats.gameSpecificStats[session.gameId]) {
        stats.gameSpecificStats[session.gameId] = {
          timesPlayed: 0,
          bestScore: 0,
          totalTimeSpent: 0,
          achievements: [],
        }
      }

      const gameStats = stats.gameSpecificStats[session.gameId]
      gameStats.timesPlayed += 1
      gameStats.totalTimeSpent += timeSpent
      if (score && score > gameStats.bestScore) {
        gameStats.bestScore = score
      }

      // Award badges
      this.checkAndAwardBadges(stats)

      this.saveStats(stats)
      localStorage.removeItem(SESSION_KEY)
    } catch (error) {
      console.error("Error completing game session:", error)
    }
  }

  static updateGameStats(gameId: string, score: number, xpEarned: number): void {
    if (typeof window === "undefined") return

    try {
      const stats = this.getStats()

      // Update general stats
      stats.totalGamesPlayed += 1
      stats.xp += xpEarned
      stats.level = Math.floor(stats.xp / 300) + 1

      // Update streak
      const today = new Date().toDateString()
      const lastPlay = stats.lastPlayDate
      if (today !== lastPlay) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const wasYesterday = yesterday.toDateString() === lastPlay

        if (wasYesterday || stats.streakDays === 0) {
          stats.streakDays += 1
        } else {
          stats.streakDays = 1
        }
      }
      stats.lastPlayDate = today

      // Update game-specific stats
      if (!stats.gameSpecificStats[gameId]) {
        stats.gameSpecificStats[gameId] = {
          timesPlayed: 0,
          bestScore: 0,
          totalTimeSpent: 0,
          achievements: [],
        }
      }

      const gameStats = stats.gameSpecificStats[gameId]
      gameStats.timesPlayed += 1
      if (score > gameStats.bestScore) {
        gameStats.bestScore = score
      }

      // Award badges
      this.checkAndAwardBadges(stats)

      this.saveStats(stats)
    } catch (error) {
      console.error("Error updating game stats:", error)
    }
  }

  private static checkAndAwardBadges(stats: GameStats): void {
    const newBadges: string[] = []

    // First game badge
    if (stats.totalGamesPlayed === 1 && !stats.badges.includes("First Steps")) {
      newBadges.push("First Steps")
    }

    // Streak badges
    if (stats.streakDays >= 7 && !stats.badges.includes("Week Warrior")) {
      newBadges.push("Week Warrior")
    }
    if (stats.streakDays >= 30 && !stats.badges.includes("Month Master")) {
      newBadges.push("Month Master")
    }

    // XP badges
    if (stats.xp >= 500 && !stats.badges.includes("Rising Star")) {
      newBadges.push("Rising Star")
    }
    if (stats.xp >= 1000 && !stats.badges.includes("Wellness Warrior")) {
      newBadges.push("Wellness Warrior")
    }
    if (stats.xp >= 2000 && !stats.badges.includes("Zen Master")) {
      newBadges.push("Zen Master")
    }

    // Time badges
    if (stats.totalTimeSpent >= 60 && !stats.badges.includes("Dedicated Player")) {
      newBadges.push("Dedicated Player")
    }

    // Game-specific badges
    Object.entries(stats.gameSpecificStats).forEach(([gameId, gameStats]) => {
      if (gameStats.timesPlayed >= 10 && !stats.badges.includes(`${gameId}-expert`)) {
        newBadges.push(`${gameId} Expert`)
      }
    })

    stats.badges = [...stats.badges, ...newBadges]
  }

  private static getDefaultStats(): GameStats {
    return {
      totalGamesPlayed: 0,
      totalTimeSpent: 0,
      streakDays: 0,
      level: 1,
      xp: 0,
      badges: [],
      lastPlayDate: new Date().toDateString(),
      gameSpecificStats: {},
    }
  }

  static resetStats(): void {
    if (typeof window === "undefined") return

    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(SESSION_KEY)
  }
}
