"use client"

import { AuthService } from "@/lib/auth"

export type ReactionType = "like" | "celebrate" | "insightful"

export interface CommunityPost {
  id: string
  authorId: string
  authorName: string
  authorAvatar?: string
  createdAt: number
  content: string
  media?: { type: "image" | "video" | "audio"; src: string; alt?: string }
  tags: string[]
  reactions: Record<ReactionType, number>
  reactedBy: Record<ReactionType, string[]> // userIds per reaction
  comments: Array<{
    id: string
    userId: string
    userName: string
    userAvatar?: string
    text: string
    createdAt: number
  }>
  savedBy: string[] // userIds who saved the post
  pinned?: boolean
}

export interface CommunityEvent {
  id: string
  title: string
  dateISO: string
  description: string
  tags: string[]
}

export interface CommunityState {
  posts: CommunityPost[]
  events: CommunityEvent[]
  trendingTags: string[]
  topContributors: Array<{ userId: string; name: string; avatar?: string; score: number }>
}

const STORAGE_KEY = "relixify_community_state"
const PREFS_KEY = "relixify_community_prefs"

type CommunityPrefs = {
  interests: string[]
}

function getDefaultState(): CommunityState {
  // Seed a few example posts and an event
  return {
    posts: [
      {
        id: `p_${Date.now() - 200000}`,
        authorId: "expert_01",
        authorName: "Dr. Calm",
        authorAvatar: "/wellness-coach-avatar.png",
        createdAt: Date.now() - 200000,
        content:
          "Remember, small daily practices compound into major wellness gains. Try a 2-minute mindful breath between tasks today.",
        media: undefined,
        tags: ["mindfulness", "habits", "wellness"],
        reactions: { like: 32, celebrate: 18, insightful: 41 },
        reactedBy: { like: [], celebrate: [], insightful: [] },
        comments: [],
        savedBy: [],
        pinned: true,
      },
      {
        id: `p_${Date.now() - 150000}`,
        authorId: "user_seed_1",
        authorName: "Maya Singh",
        authorAvatar: "/user-portrait.png",
        createdAt: Date.now() - 150000,
        content:
          "Tried a 5-minute body scan this morning. Felt surprisingly calmer during a tough meeting. Anyone else find this helpful?",
        media: {
          type: "image",
          src: "/calm-morning-mindfulness.jpg",
          alt: "Calm morning practice",
        },
        tags: ["meditation", "mindfulness"],
        reactions: { like: 12, celebrate: 6, insightful: 9 },
        reactedBy: { like: [], celebrate: [], insightful: [] },
        comments: [],
        savedBy: [],
      },
      {
        id: `p_${Date.now() - 90000}`,
        authorId: "user_seed_2",
        authorName: "Alex Chen",
        authorAvatar: "/calm-avatar.jpg",
        createdAt: Date.now() - 90000,
        content:
          "Breathing technique that helps me: inhale 4s, hold 4s, exhale 6s. Repeat 5 cycles when feeling anxious.",
        media: undefined,
        tags: ["anxiety", "breathing", "self-care"],
        reactions: { like: 22, celebrate: 11, insightful: 17 },
        reactedBy: { like: [], celebrate: [], insightful: [] },
        comments: [],
        savedBy: [],
      },
    ],
    events: [
      {
        id: "e_1",
        title: "7-Day Mindful Mornings Challenge",
        dateISO: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Start your day with 5 minutes of guided breathing and a short intention.",
        tags: ["challenge", "mindfulness"],
      },
    ],
    trendingTags: ["mindfulness", "anxiety", "meditation", "habits", "self-care"],
    topContributors: [
      { userId: "expert_01", name: "Dr. Calm", avatar: "/motivational-coach.png", score: 980 },
      { userId: "user_seed_2", name: "Alex Chen", avatar: "/abstract-geometric-shapes.png", score: 610 },
      { userId: "user_seed_1", name: "Maya Singh", avatar: "/abstract-geometric-shapes.png", score: 540 },
    ],
  }
}

function readState(): CommunityState {
  if (typeof window === "undefined") return getDefaultState()
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seeded = getDefaultState()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  }
  try {
    return JSON.parse(raw)
  } catch {
    const seeded = getDefaultState()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  }
}

function writeState(state: CommunityState) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent("community:updated"))
}

export const CommunityService = {
  getState: (): CommunityState => readState(),

  getPrefs: (): CommunityPrefs => {
    if (typeof window === "undefined") return { interests: ["mindfulness", "meditation"] }
    try {
      const raw = localStorage.getItem(PREFS_KEY)
      if (!raw) return { interests: ["mindfulness", "meditation"] }
      return JSON.parse(raw)
    } catch {
      return { interests: ["mindfulness", "meditation"] }
    }
  },

  setPrefs: (prefs: CommunityPrefs) => {
    if (typeof window === "undefined") return
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
    window.dispatchEvent(new CustomEvent("community:updated"))
  },

  addPost: (content: string, tags: string[], media?: CommunityPost["media"]): CommunityPost => {
    const u = AuthService.getCurrentUser()
    if (!u) throw new Error("Not authenticated")
    const state = readState()
    const post: CommunityPost = {
      id: `p_${Date.now()}`,
      authorId: u.id,
      authorName: u.name,
      authorAvatar: u.avatar,
      createdAt: Date.now(),
      content,
      media,
      tags,
      reactions: { like: 0, celebrate: 0, insightful: 0 },
      reactedBy: { like: [], celebrate: [], insightful: [] },
      comments: [],
      savedBy: [],
    }
    state.posts.unshift(post)
    // derive trending
    state.trendingTags = deriveTrending(state.posts)
    writeState(state)
    return post
  },

  react: (postId: string, type: ReactionType) => {
    const u = AuthService.getCurrentUser()
    if (!u) throw new Error("Not authenticated")
    const state = readState()
    const p = state.posts.find((x) => x.id === postId)
    if (!p) return
    const already = p.reactBy?.[type] ?? p.reactedBy[type]
    // toggle
    const has = already.includes(u.id)
    if (has) {
      p.reactedBy[type] = already.filter((id) => id !== u.id)
      p.reactions[type] = Math.max(0, p.reactions[type] - 1)
    } else {
      p.reactedBy[type] = [...already, u.id]
      p.reactions[type] = p.reactions[type] + 1
    }
    writeState(state)
  },

  comment: (postId: string, text: string) => {
    const u = AuthService.getCurrentUser()
    if (!u) throw new Error("Not authenticated")
    const state = readState()
    const p = state.posts.find((x) => x.id === postId)
    if (!p) return
    p.comments.push({
      id: `c_${Date.now()}`,
      userId: u.id,
      userName: u.name,
      userAvatar: u.avatar,
      text,
      createdAt: Date.now(),
    })
    writeState(state)
  },

  save: (postId: string) => {
    const u = AuthService.getCurrentUser()
    if (!u) throw new Error("Not authenticated")
    const state = readState()
    const p = state.posts.find((x) => x.id === postId)
    if (!p) return
    if (p.savedBy.includes(u.id)) {
      p.savedBy = p.savedBy.filter((id) => id !== u.id)
    } else {
      p.savedBy.push(u.id)
    }
    writeState(state)
  },

  getByTab: (tab: "popular" | "latest" | "interests"): CommunityPost[] => {
    const state = readState()
    const u = AuthService.getCurrentUser()
    const prefs = CommunityService.getPrefs()
    if (tab === "latest") {
      return [...state.posts].sort((a, b) => b.createdAt - a.createdAt)
    }
    if (tab === "interests") {
      const interests = prefs.interests.map((t) => t.toLowerCase())
      return state.posts.filter((p) => p.tags.some((t) => interests.includes(t.toLowerCase())))
    }
    // popular
    return [...state.posts].sort((a, b) => totalReactions(b) - totalReactions(a))
  },

  getPinned: (): CommunityPost[] => {
    const state = readState()
    return state.posts.filter((p) => p.pinned)
  },

  getEvents: (): CommunityEvent[] => readState().events,

  getTrending: (): string[] => readState().trendingTags,

  getTopContributors: () => readState().topContributors,
}

function totalReactions(p: CommunityPost) {
  return p.reactions.like + p.reactions.celebrate + p.reactions.insightful
}

function deriveTrending(posts: CommunityPost[]): string[] {
  const counts: Record<string, number> = {}
  posts.forEach((p) => {
    p.tags.forEach((t) => {
      counts[t] = (counts[t] ?? 0) + 1
    })
  })
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([t]) => t)
}
