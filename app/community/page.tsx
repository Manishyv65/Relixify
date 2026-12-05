"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useCommunity } from "@/hooks/use-community"
import { useAuth } from "@/hooks/use-auth"
import { PostCard } from "@/components/community/post-card"
import { NewPostModal } from "@/components/community/new-post-modal"
import { JoinCommunityCard } from "@/components/community/join-community-card"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import { Users, Plus, Search, Sparkles, Tag } from "lucide-react"

export default function CommunityPage() {
  const { user } = useAuth()
  const { data, isLoading, addPost, react, comment, save, setInterests } = useCommunity()
  const [tab, setTab] = useState<"popular" | "latest" | "interests" | "events">("popular")
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)

  // Infinite scroll
  const [page, setPage] = useState(1)
  const pageSize = 6
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setPage((p) => p + 1)
          }
        })
      },
      { rootMargin: "200px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [sentinelRef.current])

  useEffect(() => {
    // reset paging on tab/search change
    setPage(1)
  }, [tab, search])

  const posts = useMemo(() => {
    if (!data) return []
    const source =
      tab === "popular" ? data.popular : tab === "latest" ? data.latest : tab === "interests" ? data.interests : [] // events tab shows cards from events list below
    const filtered = search
      ? source.filter(
          (p) =>
            p.content.toLowerCase().includes(search.toLowerCase()) ||
            p.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())) ||
            p.authorName.toLowerCase().includes(search.toLowerCase()),
        )
      : source
    return filtered.slice(0, page * pageSize)
  }, [data, tab, search, page])

  const featured = data?.pinned ?? []
  const trending = data?.trending ?? []
  const contributors = data?.topContributors ?? []
  const events = data?.events ?? []

  // Suggested tags inferred from trending
  const suggestedTags = trending.slice(0, 6)

  const initials =
    user?.name
      ?.split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2) || "U"

  return (
    <main className="container mx-auto px-4 py-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="rounded-md border p-2">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-balance">Community</h1>
            <p className="text-sm text-muted-foreground">Connect, share, and grow together</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 min-w-[360px]">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-muted-foreground absolute left-2 top-1/2 -translate-y-1/2" />
            <Input
              className="pl-8"
              placeholder="Search posts, topics, or users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search community"
            />
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Post
          </Button>
        </div>
        <div className="md:hidden">
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Post
          </Button>
        </div>
      </header>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="popular">Popular</TabsTrigger>
          <TabsTrigger value="latest">Latest</TabsTrigger>
          <TabsTrigger value="interests">My Interests</TabsTrigger>
          <TabsTrigger value="events">Events/Challenges</TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Search (mobile) */}
            <div className="md:hidden">
              <div className="relative">
                <Search className="w-4 h-4 text-muted-foreground absolute left-2 top-1/2 -translate-y-1/2" />
                <Input
                  className="pl-8"
                  placeholder="Search posts, topics, or users"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search community"
                />
              </div>
            </div>

            {/* Featured */}
            {tab !== "events" && featured.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    Featured
                  </CardTitle>
                  <CardDescription>Pinned expert advice and trending insights</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {featured.map((p) => (
                    <PostCard
                      key={p.id}
                      post={p}
                      onReact={(t) => react(p.id, t)}
                      onComment={(text) => comment(p.id, text)}
                      onSave={() => save(p.id)}
                    />
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Feed */}
            {tab !== "events" && (
              <div className="grid gap-4">
                {isLoading && (
                  <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">Loading feed...</CardContent>
                  </Card>
                )}

                {!isLoading && posts.length === 0 && (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <div className="text-sm text-muted-foreground">
                        No posts found. Try another search or switch tabs.
                      </div>
                    </CardContent>
                  </Card>
                )}

                {posts.map((p) => (
                  <PostCard
                    key={p.id}
                    post={p}
                    onReact={(t) => react(p.id, t)}
                    onComment={(text) => comment(p.id, text)}
                    onSave={() => save(p.id)}
                  />
                ))}

                {/* Infinite scroll sentinel */}
                <div ref={sentinelRef} className="h-8" />
              </div>
            )}

            <div className="md:hidden">
              <JoinCommunityCard />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Quick composer */}
            <Card>
              <CardHeader>
                <CardTitle>Share something</CardTitle>
                <CardDescription>Encourage others with a tip or question</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={user?.avatar || "/placeholder.svg"} alt="Your avatar" />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <Button className="w-full justify-start bg-transparent" variant="outline" onClick={() => setOpen(true)}>
                  What's on your mind?
                </Button>
              </CardContent>
            </Card>

            {/* Trending topics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-primary" />
                  Trending Topics
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {trending.map((t) => (
                  <Button
                    key={t}
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSearch(t)
                      setTab("latest")
                    }}
                  >
                    #{t}
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Top contributors */}
            <Card>
              <CardHeader>
                <CardTitle>Top Contributors</CardTitle>
                <CardDescription>Thank you for uplifting others</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {contributors.map((c, i) => {
                  const ci =
                    c.name
                      .split(" ")
                      .map((s) => s[0])
                      .join("")
                      .slice(0, 2) || "U"
                  return (
                    <div key={c.userId} className="flex items-center gap-3">
                      <div className="text-sm w-6 text-muted-foreground">#{i + 1}</div>
                      <Avatar>
                        <AvatarImage src={c.avatar || "/placeholder.svg"} alt={`${c.name} avatar`} />
                        <AvatarFallback>{ci}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-medium">{c.name}</div>
                        <div className="text-xs text-muted-foreground">Score: {c.score}</div>
                      </div>
                      <Button variant="outline" size="sm">
                        Follow
                      </Button>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <div className="hidden md:block">
              <JoinCommunityCard />
            </div>
          </aside>
        </div>

        {/* TabsContent nodes are optional here since we conditionally render; maintain structure */}
        <TabsContent value="popular" />
        <TabsContent value="latest" />
        <TabsContent value="interests" />
        <TabsContent value="events" />
      </Tabs>

      {/* Floating composer button (mobile) */}
      <Button
        className="fixed bottom-20 right-4 md:hidden shadow-lg"
        onClick={() => setOpen(true)}
        aria-label="Create new post"
      >
        <Plus className="w-4 h-4 mr-1" />
        Post
      </Button>

      {/* Composer modal */}
      <NewPostModal
        open={open}
        onOpenChange={setOpen}
        onSubmit={async (content, tags, media) => {
          await addPost(content, tags, media)
        }}
        suggestedTags={suggestedTags}
      />

      {/* Bottom nav (mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-background">
        <div className="grid grid-cols-4">
          <MobileTab label="Feed" active onClick={() => setTab("popular")} />
          <MobileTab label="Groups" onClick={() => setTab("interests")} />
          <MobileTab label="Events" onClick={() => setTab("events")} />
          <MobileTab label="Profile" onClick={() => (window.location.href = "/settings")} />
        </div>
      </nav>
    </main>
  )
}

function MobileTab({ label, active, onClick }: { label: string; active?: boolean; onClick: () => void }) {
  return (
    <button
      className={cn("py-3 text-sm", active ? "text-primary font-medium" : "text-muted-foreground")}
      onClick={onClick}
      aria-label={label}
    >
      {label}
    </button>
  )
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}
