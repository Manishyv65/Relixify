"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { GlassCard } from "@/components/ui/glass-card"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Heart, Eye, EyeOff, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { motion } from "framer-motion"

function passwordStrength(password: string) {
  let score = 0
  if (!password) return { score: 0, label: "Too short" }
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  const labels = ["Very weak", "Weak", "Okay", "Strong", "Very strong"]
  return { score, label: labels[score] || "Very weak" }
}

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [inlineError, setInlineError] = useState<string | null>(null)

  const { signUp, signInWithOAuth, isLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const { score, label } = passwordStrength(password)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setInlineError(null)
    if (password !== confirmPassword) {
      setInlineError("Passwords do not match.")
      return
    }
    if (passwordStrength(password).score < 2) {
      setInlineError("Password too weak. Use a mix of letters, numbers, and symbols.")
      return
    }
    try {
      await signUp(name, email, password)
      toast({ title: "Account created!", description: "Welcome to Relixify 🚀" })
      router.push("/dashboard")
    } catch (err: any) {
      toast({ title: "Error", description: err?.message ?? "Sign up failed", variant: "destructive" })
    }
  }

  const onGoogle = async () => {
    try {
      await signInWithOAuth("google")
      router.push("/dashboard")
    } catch (err: any) {
      toast({ title: "Google Login Failed", description: err?.message, variant: "destructive" })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-indigo-50 flex items-center justify-center p-6 relative overflow-hidden font-[Poppins]">
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.35 }}
        transition={{ duration: 1 }}
        className="absolute -top-40 -right-40 w-[30rem] h-[30rem] rounded-full bg-indigo-300 blur-3xl"
      />
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.35 }}
        transition={{ duration: 1.2 }}
        className="absolute -bottom-40 -left-40 w-[28rem] h-[28rem] rounded-full bg-slate-300 blur-3xl"
      />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-400 flex items-center justify-center shadow-lg">
              <Heart className="w-7 h-7 text-white" />
            </div>
            <span className="text-4xl font-bold tracking-tight text-slate-900">Relixify</span>
          </div>
          <h1 className="text-3xl font-semibold mb-1 text-slate-800">Create your account</h1>
          <p className="text-base text-slate-500">Join us and start your wellness journey today</p>
        </div>

        <GlassCard className="p-8 rounded-2xl shadow-xl border border-slate-200 bg-white/80 backdrop-blur-lg">
          <form onSubmit={onSubmit} className="space-y-6" aria-live="polite">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-12 text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 pr-12 text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              <div className="mt-2">
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Password strength: {label}</span>
                  <span>Min 8 chars</span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded overflow-hidden">
                  <div
                    className={`h-full transition-all ${score >= 4 ? "w-full" : score === 3 ? "w-3/4" : score === 2 ? "w-1/2" : "w-1/4"}`}
                    style={{
                      background:
                        score >= 4
                          ? "linear-gradient(90deg,#16a34a,#22c55e)"
                          : score === 3
                            ? "linear-gradient(90deg,#84cc16,#f59e0b)"
                            : "linear-gradient(90deg,#f97316,#ef4444)",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="h-12 text-base"
              />
            </div>

            {inlineError && <div className="text-sm text-red-600">{inlineError}</div>}

            <Button
              type="submit"
              className="h-12 w-full text-base font-medium bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white shadow-lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Creating account...
                </>
              ) : (
                "Sign Up"
              )}
            </Button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white/80 px-2 text-slate-500">Or continue with</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-12 w-full text-base flex items-center justify-center gap-3 border-slate-300 hover:bg-slate-50 bg-transparent"
              onClick={onGoogle}
              disabled={isLoading}
            >
              <img src="/google-icon.svg" alt="Google" className="w-5 h-5" />
              Continue with Google
            </Button>
          </form>
        </GlassCard>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            Already have an account?{" "}
            <a href="/auth/signin" className="text-indigo-600 hover:underline font-medium">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
