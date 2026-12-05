"use client"

import { Button } from "@/components/ui/button"
import { useTheme } from "@/hooks/use-theme"
import { Sun, Moon, Monitor, Leaf } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useEffect } from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { toast } = useToast()

  useEffect(() => {
    const handleThemeChange = (event: CustomEvent) => {
      const newTheme = event.detail.theme
      const themeNames = {
        light: "Light Theme",
        dark: "Dark Theme",
        system: "System Theme",
        zen: "Zen Theme",
      } as const

      toast({
        title: "Theme Changed",
        description: `Switched to ${themeNames[newTheme as keyof typeof themeNames]}`,
        duration: 2000,
      })
    }

    window.addEventListener("theme-changed", handleThemeChange as EventListener)
    return () => window.removeEventListener("theme-changed", handleThemeChange as EventListener)
  }, [toast])

  const getIcon = () => {
    switch (resolvedTheme) {
      case "dark":
        return <Moon className="h-4 w-4" />
      default:
        return <Sun className="h-4 w-4" />
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-9 w-9 p-0 hover:bg-muted/50 transition-all duration-300"
          title={`Current: ${theme} theme`}
          aria-label="Toggle theme"
        >
          {getIcon()}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => setTheme("zen" as any)} className="flex items-center gap-2">
          <Leaf className="h-4 w-4" />
          <span>Zen</span>
          {theme === "zen" && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("light")} className="flex items-center gap-2">
          <Sun className="h-4 w-4" />
          <span>Light</span>
          {theme === "light" && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")} className="flex items-center gap-2">
          <Moon className="h-4 w-4" />
          <span>Dark</span>
          {theme === "dark" && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")} className="flex items-center gap-2">
          <Monitor className="h-4 w-4" />
          <span>System</span>
          {theme === "system" && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function SimpleThemeToggle() {
  const { toggleTheme, resolvedTheme } = useTheme()

  const getIcon = () => {
    switch (resolvedTheme) {
      case "dark":
        return <Sun className="h-4 w-4" />
      default:
        return <Moon className="h-4 w-4" />
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleTheme}
      className="h-9 w-9 p-0 hover:bg-muted/50 transition-all duration-300"
      title={`Toggle theme`}
      aria-label="Toggle theme"
    >
      {getIcon()}
    </Button>
  )
}
