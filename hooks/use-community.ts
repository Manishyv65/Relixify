"use client"

import useSWR from "swr"
import { useEffect } from "react"
import { CommunityService, type CommunityPost, type ReactionType } from "@/lib/community-service"

const KEY = "community-state"

function fetcher() {
  // Return a minimal shape used by the page
  return {
    pinned: CommunityService.getPinned(),
    popular: CommunityService.getByTab("popular"),
    latest: CommunityService.getByTab("latest"),
    interests: CommunityService.getByTab("interests"),
    events: CommunityService.getEvents(),
    trending: CommunityService.getTrending(),
    topContributors: CommunityService.getTopContributors(),
  }
}

export function useCommunity() {
  const { data, mutate, isLoading } = useSWR(KEY, fetcher, {
    revalidateOnFocus: true,
  })

  useEffect(() => {
    const onUpdate = () => mutate()
    const onStorage = (e: StorageEvent) => {
      if (!e.key) return
      if (e.key === "relixify_community_state" || e.key === "relixify_community_prefs") mutate()
    }
    window.addEventListener("community:updated", onUpdate as EventListener)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener("community:updated", onUpdate as EventListener)
      window.removeEventListener("storage", onStorage)
    }
  }, [mutate])

  const addPost = async (content: string, tags: string[], media?: CommunityPost["media"]) => {
    CommunityService.addPost(content, tags, media)
    await mutate()
  }

  const react = async (postId: string, type: ReactionType) => {
    CommunityService.react(postId, type)
    await mutate()
  }

  const comment = async (postId: string, text: string) => {
    CommunityService.comment(postId, text)
    await mutate()
  }

  const save = async (postId: string) => {
    CommunityService.save(postId)
    await mutate()
  }

  const setInterests = async (interests: string[]) => {
    CommunityService.setPrefs({ interests })
    await mutate()
  }

  return {
    data,
    isLoading,
    addPost,
    react,
    comment,
    save,
    setInterests,
  }
}
