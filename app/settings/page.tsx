"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { AuthService, type User } from "@/lib/auth"
import { Sidebar } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { GlassCard } from "@/components/ui/glass-card"
import { useToast } from "@/hooks/use-toast"
import { Camera, Save } from "lucide-react"

export default function SettingsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // local editable fields
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [bio, setBio] = useState("")
  const [avatar, setAvatar] = useState<string | undefined>(undefined)

  useEffect(() => {
    const user = AuthService.getCurrentUser()
    if (!user) {
      router.push("/auth")
      return
    }
    setCurrentUser(user)
    setName(user.name || "")
    setEmail(user.email || "")
    setPhone(user.phone || "")
    // @ts-expect-error bio may exist from previous page mock, keep optional
    setBio((user as any).bio || "")
    setAvatar(user.avatar)
  }, [router])

  const initials = useMemo(() => {
    const base = name || currentUser?.name || "User"
    return base
      .split(" ")
      .filter(Boolean)
      .map((s) => s[0]?.toUpperCase())
      .slice(0, 2)
      .join("")
  }, [name, currentUser?.name])

  const onPickAvatar = async (file?: File | null) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please choose an image file.", variant: "destructive" })
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      setAvatar(dataUrl)
    }
    reader.readAsDataURL(file)
  }

  const onSave = async () => {
    if (!currentUser) return
    setIsSaving(true)
    try {
      const updated = AuthService.updateUserById(currentUser.id, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        avatar,
        // preserve other fields
      })
      // Keep any ad-hoc fields like bio if your app uses them elsewhere
      // Not persisted by default auth service; store bio in a separate service if needed.

      AuthService.updateSessionAfterProfileChange(updated)
      setCurrentUser(updated)

      // Notify rest of app that user changed (if anyone listens)
      window.dispatchEvent(new CustomEvent("user:updated", { detail: { user: updated } }))

      toast({ title: "Profile saved", description: "Your profile has been updated." })
    } catch (err: any) {
      toast({
        title: "Unable to save",
        description: err?.message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
            <p className="text-muted-foreground">Edit your profile information</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold mb-6">Profile</h2>

            <div className="flex items-center gap-4 mb-6">
              <Avatar className="h-20 w-20">
                <AvatarImage
                  src={avatar || "/placeholder.svg?height=80&width=80&query=profile%20photo"}
                  alt="Profile photo"
                />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>

              <div className="flex items-center gap-3">
                <label htmlFor="avatar-picker">
                  <input
                    id="avatar-picker"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onPickAvatar(e.target.files?.[0])}
                  />
                  <Button asChild variant="outline" size="sm">
                    <span>
                      <Camera className="w-4 h-4 mr-2" />
                      Change Photo
                    </span>
                  </Button>
                </label>
                {avatar && (
                  <Button variant="outline" size="sm" onClick={() => setAvatar(undefined)}>
                    Remove
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <Label htmlFor="phone">Mobile Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 123 4567"
                />
              </div>
              <div>
                <Label htmlFor="bio">Bio (optional)</Label>
                <Textarea
                  id="bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <Button onClick={onSave} disabled={isSaving}>
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h2 className="text-lg font-semibold mb-4">Preview</h2>
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={avatar || "/placeholder.svg?height=48&width=48&query=profile%20photo"}
                  alt="Profile preview"
                />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{name || "Your Name"}</p>
                <p className="text-sm text-muted-foreground">{email || "your@email.com"}</p>
                <p className="text-sm text-muted-foreground">{phone || "mobile number"}</p>
              </div>
            </div>
          </GlassCard>
        </div>
      </main>
    </div>
  )
}
