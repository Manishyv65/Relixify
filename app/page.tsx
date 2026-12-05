"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Heart, Brain, Users, Shield, Smartphone, Target, ChevronLeft, ChevronRight, Play, Pause } from "lucide-react"

/* Lightweight demo auth/router (kept) */
const useAuth = () => {
  const [user, setUser] = useState(null)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("relixify_user")
      if (raw) setUser(JSON.parse(raw))
    } catch {
      setUser(null)
    }
  }, [])
  return { user, setUser }
}
const useRouter = () => ({
  push: (path: string) => typeof window !== "undefined" && path && (window.location.href = path),
})

/* UI primitives (kept) */
const Button = ({ children, size, variant = "default", className = "", onClick, ...props }: any) => {
  const sizeClasses: Record<string, string> = {
    sm: "px-3 py-1.5 text-sm",
    default: "px-4 py-2",
    lg: "px-6 py-3 text-lg",
  }
  const variantClasses: Record<string, string> = {
    default:
      "bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300",
    outline: "border border-border bg-transparent hover:bg-muted/40 text-foreground",
  }
  return (
    <button
      className={`rounded-lg font-medium transition-all duration-200 ${sizeClasses[size || "default"]} ${variantClasses[variant]} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  )
}
const GlassCard = ({ children, className = "", ...props }: any) => (
  <div className={`backdrop-blur-md bg-white/10 border border-white/20 rounded-xl shadow-lg ${className}`} {...props}>
    {children}
  </div>
)

/* Motion helpers */
const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    if (typeof window === "undefined") return
    const m = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(Boolean(m && m.matches))
    update()
    m?.addEventListener?.("change", update)
    return () => m?.removeEventListener?.("change", update)
  }, [])
  return reduced
}

/* Visuals (kept but compact) */
const SimpleCounter = ({ end, duration = 1400, label, icon, delay = 0 }: any) => {
  const [count, setCount] = useState(0)
  const [played, setPlayed] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !played) {
          setPlayed(true)
          setTimeout(() => {
            if (reduced) {
              setCount(end)
              return
            }
            const start = performance.now()
            const step = (t: number) => {
              const p = Math.min(1, (t - start) / duration)
              setCount(Math.floor(end * (1 - (1 - p) * (1 - p))))
              if (p < 1) requestAnimationFrame(step)
            }
            requestAnimationFrame(step)
          }, delay)
        }
      },
      { threshold: 0.5 },
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [end, duration, delay, played, reduced])

  return (
    <div ref={ref} className="text-center">
      <div className={`text-6xl mb-4 ${reduced ? "" : "transition-transform duration-700"}`}>{icon}</div>
      <div className={`text-4xl font-bold text-white mb-2 ${count === end && !reduced ? "animate-pulse" : ""}`}>
        {count.toLocaleString()}
      </div>
      <div className="text-white/90 text-lg">{label}</div>
    </div>
  )
}

const SimpleProgressBar = ({
  value,
  label,
  color = "bg-gradient-to-r from-indigo-500 to-indigo-300",
  icon,
  delay = 0,
}: any) => {
  const [width, setWidth] = useState(0)
  const ref = useRef<HTMLDivElement | null>(null)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTimeout(() => {
            if (reduced) {
              setWidth(value)
              return
            }
            const start = performance.now()
            const d = 900
            const step = (t: number) => {
              const p = Math.min(1, (t - start) / d)
              const ease = 1 - Math.pow(1 - p, 3)
              setWidth(Math.round(value * ease))
              if (p < 1) requestAnimationFrame(step)
            }
            requestAnimationFrame(step)
          }, delay)
          obs.disconnect()
        }
      },
      { threshold: 0.45 },
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [value, delay, reduced])

  return (
    <div ref={ref} className="mb-6">
      <div className="flex items-center mb-3">
        <span className="text-3xl mr-3">{icon}</span>
        <span className="text-white text-lg font-semibold">{label}</span>
        <span className="text-white/80 ml-auto text-xl">{width}%</span>
      </div>
      <div className="w-full bg-white/20 rounded-full h-6 overflow-hidden relative">
        <div
          className={`${color} h-6 rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${width}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      </div>
    </div>
  )
}

const SimpleChart = ({ data, title }: any) => {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.45 },
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  const maxValue = Math.max(...data.map((d: any) => d.value), 1)
  return (
    <div ref={ref} className="bg-white/10 rounded-xl p-6">
      <h3
        className={`text-white text-xl font-semibold mb-6 text-center ${visible ? "opacity-100" : "opacity-0"}`}
        style={{ transitionDelay: "120ms" }}
      >
        {title}
      </h3>
      <div className="flex items-end justify-between h-40 px-2">
        {data.map((item: any, idx: number) => (
          <div key={idx} className="flex flex-col items-center flex-1 mx-1">
            <div
              role="img"
              aria-label={`${item.label}: ${item.value}`}
              className={`bg-gradient-to-t ${item.color} rounded-t-lg w-full max-w-16 ${visible && !reduced ? "transition-all duration-900" : ""}`}
              style={{
                height: visible ? `${(item.value / maxValue) * 120}px` : "0px",
                transitionDelay: `${idx * 120 + 200}ms`,
              }}
              title={`${item.label}: ${item.value}`}
            />
            <span className="text-white/90 text-sm mt-2 text-center leading-tight">{item.label}</span>
            <span className="text-white font-bold text-lg">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const FloatingShape = ({ emoji, x = 10, y = 10, delay = 0, duration = 8000, amplitude = 18, reduced = false }: any) => {
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (reduced) return
    let raf: number | null = null
    let start = 0
    let init = false
    const animate = (t: number) => {
      if (!init) {
        start = t
        init = true
      }
      const elapsed = (t - start + delay) % duration
      const progress = elapsed / duration
      const angle = progress * Math.PI * 2
      const posX = x + Math.sin(angle) * amplitude
      const posY = y + Math.cos(angle) * amplitude * 0.5
      if (ref.current) {
        ref.current.style.left = `${posX}%`
        ref.current.style.top = `${posY}%`
      }
      raf = requestAnimationFrame(animate)
    }
    raf = requestAnimationFrame(animate)
    return () => raf && cancelAnimationFrame(raf)
  }, [x, y, delay, duration, amplitude, reduced])
  return (
    <div
      ref={ref}
      className="absolute text-4xl opacity-60 pointer-events-none select-none"
      style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}
    >
      {emoji}
    </div>
  )
}

/* Visual renderer (kept) */
const VisualBlock = ({ visual }: any) => {
  if (!visual) return null
  switch (visual.type) {
    case "big-numbers":
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visual.data.map((it: any, i: number) => (
            <SimpleCounter key={i} end={it.value} label={it.label} icon={it.icon} />
          ))}
        </div>
      )
    case "simple-chart":
    case "age-groups":
      return <SimpleChart data={visual.data} title={visual.title} />
    case "progress-bars":
      return (
        <GlassCard className="p-8 bg-white/5">
          <h3 className="text-white text-2xl font-semibold mb-6 text-center">Why people feel sad</h3>
          {visual.data.map((it: any, i: number) => (
            <SimpleProgressBar key={i} value={it.value} label={it.label} icon={it.icon} color={it.color} />
          ))}
        </GlassCard>
      )
    case "success-stories":
      return (
        <div className="grid grid-cols-2 gap-6">
          {visual.data.map((it: any, i: number) => (
            <SimpleCounter key={i} end={it.value} label={it.label} icon={it.icon} />
          ))}
        </div>
      )
    default:
      return null
  }
}

/* ---------------------------
   Shorter MentalHealthCarousel
   - Single map for slide background + content via SlideView
   - Autoplay with RAF progress (kept)
   - Hover/focus pause, keyboard, swipe, dots with progress (kept)
   --------------------------- */
const MentalHealthCarousel = ({ slidesData }: { slidesData: any[] }) => {
  const [current, setCurrent] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [progress, setProgress] = useState(0)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const total = slidesData.length

  const next = useCallback(() => {
    setCurrent((p) => (p + 1) % total)
    setProgress(0)
    startRef.current = null
  }, [total])
  const prev = useCallback(() => {
    setCurrent((p) => (p - 1 + total) % total)
    setProgress(0)
    startRef.current = null
  }, [total])
  const goTo = (i: number) => {
    setCurrent(i)
    setProgress(0)
    startRef.current = null
  }
  const getDuration = (i: number) => slidesData[i]?.duration ?? 6000

  // Autoplay RAF
  useEffect(() => {
    if (!isPlaying) return
    let cancelled = false
    const run = (now: number) => {
      if (cancelled) return
      if (!startRef.current) startRef.current = now
      const elapsed = now - startRef.current
      const dur = getDuration(current)
      const pct = Math.min(100, (elapsed / dur) * 100)
      setProgress(pct)
      if (pct >= 100) {
        startRef.current = null
        setProgress(0)
        setCurrent((p) => (p + 1) % total)
        return
      }
      rafRef.current = requestAnimationFrame(run)
    }
    rafRef.current = requestAnimationFrame(run)
    return () => {
      cancelled = true
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      startRef.current = null
    }
  }, [isPlaying, current, slidesData, total])

  // Hover/focus pause
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onEnter = () => setIsPlaying(false)
    const onLeave = () => setIsPlaying(true)
    el.addEventListener("mouseenter", onEnter)
    el.addEventListener("mouseleave", onLeave)
    el.addEventListener("focusin", onEnter)
    el.addEventListener("focusout", onLeave)
    return () => {
      el.removeEventListener("mouseenter", onEnter)
      el.removeEventListener("mouseleave", onLeave)
      el.removeEventListener("focusin", onEnter)
      el.removeEventListener("focusout", onLeave)
    }
  }, [])

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev()
      if (e.key === "ArrowRight") next()
      if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault()
        setIsPlaying((p) => !p)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [next, prev])

  // Touch swipe
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let startX: number | null = null
    let lastX: number | null = null
    const onTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX
      lastX = startX
      setIsPlaying(false)
    }
    const onTouchMove = (e: TouchEvent) => {
      if (startX == null) return
      lastX = e.touches[0].clientX
    }
    const onTouchEnd = () => {
      if (startX == null || lastX == null) {
        setIsPlaying(true)
        return
      }
      const diff = startX - lastX
      if (diff > 50) next()
      else if (diff < -50) prev()
      setIsPlaying(true)
      startX = null
      lastX = null
    }
    el.addEventListener("touchstart", onTouchStart, { passive: true })
    el.addEventListener("touchmove", onTouchMove, { passive: true })
    el.addEventListener("touchend", onTouchEnd)
    return () => {
      el.removeEventListener("touchstart", onTouchStart)
      el.removeEventListener("touchmove", onTouchMove)
      el.removeEventListener("touchend", onTouchEnd)
    }
  }, [next, prev])

  const liveText = `Slide ${current + 1} of ${total}: ${slidesData[current]?.title || ""}`
  const indexesToRender = new Set([current, (current + 1) % total, (current - 1 + total) % total])

  const SlideView = ({ slide, idx }: any) => {
    const isActive = idx === current
    const prevIdx = (current - 1 + total) % total
    const nextIdx = (current + 1) % total
    const pos =
      idx === current
        ? "translate-x-0 opacity-100 scale-100"
        : idx === prevIdx
          ? "-translate-x-full opacity-0 scale-95"
          : idx === nextIdx
            ? "translate-x-full opacity-0 scale-95"
            : "opacity-0 scale-95"
    return (
      <div
        aria-hidden={!isActive}
        className={`absolute inset-0 transition-all duration-900 ease-in-out ${pos}`}
        style={{ willChange: "transform, opacity" }}
      >
        {/* Background layers */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${slide.bgGradient || "from-primary/30 via-primary/20 to-accent/30"}`}
        />
        <div className="absolute inset-0 bg-black/22" />
        {/* Floating shapes */}
        {!reducedMotion && isActive && slide.shapes && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {slide.shapes.map((s: any, i: number) => (
              <FloatingShape
                key={i}
                emoji={s.emoji}
                x={s.x}
                y={s.y}
                delay={s.delay}
                duration={s.duration}
                amplitude={18}
                reduced={reducedMotion}
              />
            ))}
          </div>
        )}
        {/* Content */}
        <div className="relative z-10 h-full">
          <div className="container mx-auto px-4 h-full">
            <div className="grid lg:grid-cols-2 gap-8 items-center h-full max-w-7xl mx-auto">
              {/* Left: text */}
              <div className="order-2 lg:order-1">
                <div className="max-w-2xl">
                  <div className="bg-background/20 border border-white/15 backdrop-blur-md rounded-2xl p-6 md:p-8">
                    <div
                      className={`text-8xl mb-6 text-center lg:text-left ${reducedMotion ? "" : "transition-transform duration-700"}`}
                    >
                      {slide.emoji || "🧠"}
                    </div>
                    <h1
                      className={`text-4xl lg:text-6xl font-bold mb-4 leading-tight text-white ${isActive ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}
                      style={{ transitionDelay: "80ms" }}
                    >
                      {slide.title}
                    </h1>
                    <p
                      className={`text-xl lg:text-2xl mb-6 text-blue-100 font-medium ${isActive ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}
                      style={{ transitionDelay: "160ms" }}
                    >
                      {slide.subtitle}
                    </p>
                    <p
                      className={`text-lg lg:text-xl mb-8 text-white/90 leading-relaxed ${isActive ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}
                      style={{ transitionDelay: "240ms" }}
                    >
                      {slide.description}
                    </p>
                    {slide.facts?.length ? (
                      <div
                        className={`space-y-3 mb-8 ${isActive ? "opacity-100" : "opacity-0"}`}
                        style={{ transitionDelay: "320ms" }}
                      >
                        {slide.facts.map((f: string, i: number) => (
                          <div key={i} className="flex items-start gap-3">
                            <div className="text-2xl">✨</div>
                            <span className="text-lg text-white/95 leading-relaxed">{f}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    <Button
                      size="lg"
                      className={`bg-white/20 backdrop-blur-sm border-2 border-white/40 text-white hover:bg-white/30 text-xl px-8 py-4 ${isActive ? "" : "opacity-0"}`}
                      onClick={() => {
                        if (typeof window !== "undefined") {
                          if (slide.ctaLink) window.location.href = slide.ctaLink
                          else window.location.href = "/auth"
                        }
                      }}
                      aria-label={slide.ctaLabel || "Learn more"}
                    >
                      {slide.ctaLabel || (idx === slidesData.length - 1 ? "Start Feeling Better" : "Learn More")}
                    </Button>
                  </div>
                </div>
              </div>
              {/* Right: visual */}
              <div className="order-1 lg:order-2">
                <div
                  className={`transition-all duration-700 ${isActive ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}
                >
                  <VisualBlock visual={slide.visual} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative h-screen min-h-[640px] overflow-hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label="Mental health awareness carousel"
      tabIndex={0}
    >
      {/* Top progress */}
      <div className="absolute top-0 left-0 w-full h-1 z-40 bg-white/10">
        <div className="h-full bg-primary transition-all ease-linear" style={{ width: `${progress}%` }} />
      </div>

      {/* Slides (only active + neighbors) */}
      <div className="absolute inset-0">
        {slidesData.map((slide, idx) =>
          indexesToRender.has(idx) ? <SlideView key={idx} slide={slide} idx={idx} /> : null,
        )}
      </div>

      {/* Controls */}
      <button
        onClick={() => {
          prev()
          setIsPlaying(false)
          setTimeout(() => setIsPlaying(true), 2000)
        }}
        className="absolute left-6 top-1/2 -translate-y-1/2 z-30 p-4 rounded-full bg-background/40 border border-white/30 text-white hover:bg-background/60 transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={() => {
          next()
          setIsPlaying(false)
          setTimeout(() => setIsPlaying(true), 2000)
        }}
        className="absolute right-6 top-1/2 -translate-y-1/2 z-30 p-4 rounded-full bg-background/40 border border-white/30 text-white hover:bg-background/60 transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
      <button
        onClick={() => setIsPlaying((p) => !p)}
        className="absolute top-6 right-6 z-30 p-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30 transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-white/50"
        aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
      >
        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
      </button>

      {/* Dots with per-slide progress */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex space-x-4">
        {slidesData.map((s, i) => {
          const isActive = i === current
          const C = 2 * Math.PI * 20
          return (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`relative w-12 h-12 rounded-full focus:outline-none ${isActive ? "text-primary" : "text-white/70 hover:text-white"}`}
              aria-label={`Go to slide ${i + 1}: ${s.title}`}
              title={s.title}
            >
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.25)" strokeWidth="3" fill="none" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  strokeDasharray={C}
                  strokeDashoffset={isActive ? C - (progress / 100) * C : C}
                  strokeLinecap="round"
                  className="transition-all duration-150"
                />
              </svg>
              <div
                className={`absolute inset-0 flex items-center justify-center rounded-full ${isActive ? "bg-primary text-primary-foreground ring-2 ring-primary/70 shadow-lg" : "bg-white/70 text-gray-900/80 ring-1 ring-white/70"}`}
              >
                <span className="text-sm font-bold">{i + 1}</span>
              </div>
            </button>
          )
        })}
      </div>

      {/* SR live region */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveText}
      </div>
    </div>
  )
}

/* Slides data (5 slides, content preserved) */
const carouselSlides = [
  {
    id: 1,
    title: "Many People Need Help",
    subtitle: "You're not alone in feeling sad or worried",
    description:
      "Lots of people around the world sometimes feel sad, worried, or scared. Sometimes adults need extra help to feel better too.",
    bgGradient: "from-primary/30 via-primary/20 to-accent/30",
    duration: 7000,
    emoji: "🤗",
    shapes: [
      { emoji: "💖", x: 10, y: 15, delay: 0, duration: 8000 },
      { emoji: "⭐", x: 85, y: 20, delay: 1000, duration: 10000 },
    ],
    visual: {
      type: "big-numbers",
      data: [
        { icon: "😢", value: 280, label: "Million people feel very sad" },
        { icon: "😰", value: 301, label: "Million people worry a lot" },
        { icon: "🤗", value: 970, label: "Million people need hugs" },
      ],
    },
    facts: [
      "1 out of every 4 people sometimes needs help feeling better",
      "It's okay to feel sad or worried sometimes",
      "Asking for help makes you brave, not weak",
    ],
    ctaLabel: "Learn More",
    ctaLink: "/resources",
  },
  {
    id: 2,
    title: "When People Feel Really Sad",
    subtitle: "It can make daily life harder",
    description:
      "Feeling very sad for a long time can make it hard to play, work, or spend time with friends. It can feel like a raincloud following you around.",
    bgGradient: "from-primary/30 via-primary/20 to-accent/30",
    duration: 8000,
    emoji: "☁️",
    shapes: [{ emoji: "☁️", x: 20, y: 25, delay: 500, duration: 12000 }],
    visual: {
      type: "simple-chart",
      title: "How sadness affects people",
      data: [
        { label: "Hard to sleep", value: 80, color: "from-indigo-400 to-indigo-600" },
        { label: "Don't want to play", value: 75, color: "from-blue-400 to-blue-600" },
        { label: "Feel tired", value: 85, color: "from-cyan-400 to-cyan-600" },
        { label: "Hard to focus", value: 70, color: "from-teal-400 to-teal-600" },
      ],
    },
    facts: [
      "It's like having a cold, but for your feelings",
      "People might not want to play or eat their favorite foods",
      "With help, people can feel happy again",
    ],
    ctaLabel: "Get Support",
    ctaLink: "/resources",
  },
  {
    id: 3,
    title: "Why Do People Feel This Way?",
    subtitle: "There are many reasons people feel sad",
    description:
      "Big changes, loss, or sometimes brain chemistry can cause sadness. Everyone experiences it differently.",
    bgGradient: "from-primary/30 via-primary/20 to-accent/30",
    duration: 8500,
    emoji: "🌱",
    shapes: [{ emoji: "🌱", x: 25, y: 20, delay: 0, duration: 10000 }],
    visual: {
      type: "progress-bars",
      data: [
        { label: "Big life changes", value: 65, icon: "🏠", color: "bg-gradient-to-r from-emerald-400 to-emerald-600" },
        {
          label: "Losing someone special",
          value: 55,
          icon: "💔",
          color: "bg-gradient-to-r from-green-400 to-green-600",
        },
        {
          label: "Body doesn't make 'happy chemicals'",
          value: 45,
          icon: "🧠",
          color: "bg-gradient-to-r from-lime-400 to-lime-600",
        },
        { label: "Feeling alone", value: 60, icon: "😞", color: "bg-gradient-to-r from-teal-400 to-teal-600" },
      ],
    },
    facts: [
      "Sometimes our brains need help making 'happy chemicals'",
      "Big changes can make anyone feel confused or sad",
      "Everyone needs friends and people who care about them",
    ],
    ctaLabel: "Explore Causes",
    ctaLink: "/resources",
  },
  {
    id: 4,
    title: "Kids and Feelings Too",
    subtitle: "Young people sometimes feel overwhelmed",
    description:
      "Kids and teens can have big feelings about school, home, or friends. Talking to someone trusted helps a lot.",
    bgGradient: "from-primary/30 via-primary/20 to-accent/30",
    duration: 8000,
    emoji: "👶",
    shapes: [{ emoji: "🎈", x: 70, y: 20, delay: 1000, duration: 9000 }],
    visual: {
      type: "age-groups",
      title: "Kids who sometimes feel sad or worried",
      data: [
        { label: "Ages 6-12", value: 15, color: "from-rose-400 to-rose-600" },
        { label: "Ages 13-17", value: 32, color: "from-pink-400 to-pink-600" },
        { label: "Ages 18-25", value: 28, color: "from-red-400 to-red-600" },
      ],
    },
    facts: [
      "It's normal for kids to have big feelings sometimes",
      "Talking to parents, teachers, or friends helps a lot",
      "There are lots of ways to feel better, like playing or drawing",
    ],
    ctaLabel: "Resources for Kids",
    ctaLink: "/resources",
  },
  {
    id: 5,
    title: "Relixify Helps People Feel Better!",
    subtitle: "A kind AI friend that listens",
    description:
      "Relixify supports people with empathetic AI, personalized tools, and a safe community. It's available whenever you need someone to talk to.",
    bgGradient: "from-primary/30 via-primary/20 to-accent/30",
    duration: 7000,
    emoji: "🤖",
    shapes: [{ emoji: "✨", x: 80, y: 30, delay: 1000, duration: 7000 }],
    visual: {
      type: "success-stories",
      data: [
        { icon: "😊", value: 89, label: "People feel happier" },
        { icon: "🤖", value: 12847, label: "Friends helped by AI" },
        { icon: "⭐", value: 94, label: "People say it works great" },
      ],
    },
    facts: [
      "Like having a friend who never gets tired of listening",
      "Knows thousands of ways to help you feel better",
      "Available anytime you need someone to talk to",
    ],
    ctaLabel: "Start Feeling Better",
    ctaLink: "/auth",
  },
]

/* Landing page (unchanged content, routes intact) */
export default function LandingPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [greeting, setGreeting] = useState("Good day")

  useEffect(() => {
    if (user) router.push("/dashboard")
    const hour = new Date().getHours()
    if (hour < 12) setGreeting("Good morning")
    else if (hour < 17) setGreeting("Good afternoon")
    else setGreeting("Good evening")
  }, [user, router])

  const features = [
    {
      icon: Brain,
      title: "AI Emotional Intelligence",
      description: "AI that understands tone and nuance to support you.",
    },
    { icon: Target, title: "Mood Tracking & Analytics", description: "Track emotional patterns and progress." },
    {
      icon: Heart,
      title: "Personalized Recommendations",
      description: "Tailored exercises and content for your needs.",
    },
    { icon: Users, title: "Community Support", description: "Connect with others on similar journeys." },
    { icon: Shield, title: "Privacy & Security", description: "End-to-end encryption and privacy-first design." },
    { icon: Smartphone, title: "Cross-Platform Access", description: "Use Relixify on web, mobile, or desktop." },
  ]
  const steps = [
    { number: "1", title: "Share Your Feelings", description: "Start a conversation with our AI companion." },
    { number: "2", title: "AI Analysis", description: "Our AI analyzes your input to understand needs." },
    { number: "3", title: "Personalized Support", description: "Receive coping strategies and resources." },
    { number: "4", title: "Track Progress", description: "Monitor your emotional journey with insights." },
  ]
  const testimonials = [
    {
      text: "Relixify helped me understand my anxiety patterns.",
      author: "Sarah M.",
      role: "Marketing Professional",
      avatar: "S",
    },
    {
      text: "The personalized meditations are incredible.",
      author: "Michael R.",
      role: "Software Engineer",
      avatar: "M",
    },
    {
      text: "Relixify was a game-changer for my mental health journey.",
      author: "Emily L.",
      role: "Teacher",
      avatar: "E",
    },
  ]

  if (user) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-strong border-b border-border/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">Relixify</span>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">
                How it Works
              </a>
              <a href="#stories" className="text-muted-foreground hover:text-foreground transition-colors">
                Stories
              </a>
              <a href="#resources" className="text-muted-foreground hover:text-foreground transition-colors">
                Resources
              </a>
            </nav>
            <Button onClick={() => router.push("/auth")} className="bg-primary hover:bg-primary/90">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Carousel */}
      <MentalHealthCarousel slidesData={carouselSlides} />

      {/* Hero */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <p className="text-muted-foreground mb-4">{greeting}! Ready to transform your day?</p>
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-balance">Your AI Mental Wellness Companion</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-3xl mx-auto text-pretty">
            Experience personalized emotional support with our advanced AI that understands your feelings, provides
            tailored meditation sessions, and helps you build lasting mental wellness habits.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button size="lg" onClick={() => router.push("/auth")} className="bg-primary hover:bg-primary/90">
              Start Your Journey
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              Explore Features
            </Button>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <GlassCard className="p-6 text-center hover:scale-105 transition-transform duration-300">
              <div className="text-3xl mb-3">🧠</div>
              <h3 className="font-semibold mb-2">Emotion-Aware Chat</h3>
              <p className="text-sm text-muted-foreground">
                AI that recognizes and responds to your emotional state with empathy and understanding.
              </p>
            </GlassCard>
            <GlassCard className="p-6 text-center hover:scale-105 transition-transform duration-300">
              <div className="text-3xl mb-3">🧘</div>
              <h3 className="font-semibold mb-2">Personalized Meditation</h3>
              <p className="text-sm text-muted-foreground">
                Custom meditation sessions tailored to your current mood and wellness goals.
              </p>
            </GlassCard>
            <GlassCard className="p-6 text-center hover:scale-105 transition-transform duration-300">
              <div className="text-3xl mb-3">🎵</div>
              <h3 className="font-semibold mb-2">Mood Music</h3>
              <p className="text-sm text-muted-foreground">
                Curated soundscapes and music that adapt to enhance your emotional well-being.
              </p>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 bg-muted/20">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Powerful Features for Your Wellness Journey
          </h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Discover comprehensive tools designed to support your mental health and emotional well-being.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <GlassCard key={i} className="p-6 hover:scale-105 transition-transform duration-300">
                <feature.icon className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">How Relixify Works</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, idx) => (
              <div key={idx} className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stories */}
      <section id="stories" className="py-20 px-4 bg-muted/20">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Real Stories, Real Impact</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((t, i) => (
              <GlassCard key={i} className="p-6">
                <p className="text-muted-foreground mb-6 italic">"{t.text}"</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold mr-4">
                    {t.avatar}
                  </div>
                  <div>
                    <h4 className="font-semibold">{t.author}</h4>
                    <p className="text-sm text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Resources */}
      <section id="resources" className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Wellness Resources</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: "📚", title: "Mental Health Library", description: "Articles and guides about mental wellness." },
              { icon: "🎧", title: "Guided Meditations", description: "Meditation sessions for stress and sleep." },
              { icon: "📝", title: "Wellness Journal", description: "Digital journaling tools with prompts." },
              { icon: "👥", title: "Support Groups", description: "Moderated support groups on key topics." },
              {
                icon: "🧠",
                title: "AI Mood Tracker",
                description: "Track your emotional patterns and receive insights.",
              },
              {
                icon: "🎯",
                title: "Wellness Challenges",
                description: "7, 14, or 30-day challenges to build healthy habits.",
              },
            ].map((resource, i) => (
              <GlassCard key={i} className="p-6 hover:scale-105 transition-transform duration-300">
                <div className="text-4xl mb-4">{resource.icon}</div>
                <h3 className="text-xl font-semibold mb-3">{resource.title}</h3>
                <p className="text-muted-foreground mb-4">{resource.description}</p>
                <Button variant="outline" size="sm">
                  Learn More →
                </Button>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Start Your Wellness Journey?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of users who have transformed their mental health with Relixify's AI-powered support.
          </p>
          <Button size="lg" onClick={() => router.push("/auth")} className="bg-primary hover:bg-primary/90">
            Get Started Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border/20">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <Heart className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">Relixify</span>
              </div>
              <p className="text-muted-foreground">
                Your AI-powered mental wellness companion, designed to support your emotional well-being with empathy
                and understanding.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Features</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    AI Chat Support
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Mood Tracking
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Meditation Library
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Community
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Mental Health Articles
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Crisis Resources
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Professional Support
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border/20 mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 Relixify. All rights reserved. Your mental wellness is our priority.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
