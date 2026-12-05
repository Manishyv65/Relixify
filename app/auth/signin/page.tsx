"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { GlassCard } from "@/components/ui/glass-card"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Heart, Eye, EyeOff, Loader2, Smartphone } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { motion } from "framer-motion"

export default function SignInPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [otpSent, setOtpSent] = useState(false)
  const [mode, setMode] = useState<"email" | "phone">("email")

  const { signIn, signInWithOAuth, sendPasswordReset, sendPhoneOtp, verifyPhoneOtp, isLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const onSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await signIn(email, password)
      toast({ title: "Welcome back!", description: "You've been successfully logged in." })
      router.push("/dashboard")
    } catch (err: any) {
      toast({ title: "Error", description: err?.message ?? "Sign in failed", variant: "destructive" })
    }
  }

  const onForgotPassword = async () => {
    try {
      if (!email) {
        toast({ title: "Enter email", description: "Please enter your email to reset password." })
        return
      }
      await sendPasswordReset(email)
      toast({ title: "Email sent", description: "Check your inbox for the reset link." })
    } catch (err: any) {
      toast({ title: "Error", description: err?.message ?? "Failed to send reset email", variant: "destructive" })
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

  const onSendOtp = async () => {
    try {
      if (!phone) {
        toast({ title: "Phone required", description: "Please enter a phone number." })
        return
      }
      await sendPhoneOtp(phone)
      setOtpSent(true)
      toast({ title: "OTP sent", description: "We sent a 6-digit code to your phone." })
    } catch (err: any) {
      toast({ title: "OTP error", description: err?.message ?? "Failed to send OTP", variant: "destructive" })
    }
  }

  const onVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await verifyPhoneOtp(phone, otp)
      toast({ title: "Signed in", description: "Phone verification successful." })
      router.push("/dashboard")
    } catch (err: any) {
      toast({ title: "Invalid OTP", description: err?.message ?? "Please try again.", variant: "destructive" })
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
          <h1 className="text-3xl font-semibold mb-1 text-slate-800">Welcome back</h1>
          <p className="text-base text-slate-500">Sign in to continue your wellness journey</p>
        </div>

        <GlassCard className="p-8 rounded-2xl shadow-xl border border-slate-200 bg-white/80 backdrop-blur-lg">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Button variant={mode === "email" ? "default" : "outline"} onClick={() => setMode("email")} className="h-9">
              Email
            </Button>
            <Button variant={mode === "phone" ? "default" : "outline"} onClick={() => setMode("phone")} className="h-9">
              <Smartphone className="w-4 h-4 mr-1" /> Phone
            </Button>
          </div>

          {mode === "email" ? (
            <form onSubmit={onSubmitEmail} className="space-y-6" aria-live="polite">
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
              </div>

              <Button
                type="submit"
                className="h-12 w-full text-base font-medium bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white shadow-lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>

              <button
                type="button"
                onClick={onForgotPassword}
                className="text-sm text-indigo-600 hover:underline block text-center"
              >
                Forgot password?
              </button>
            </form>
          ) : (
            <form onSubmit={onVerifyOtp} className="space-y-6" aria-live="polite">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 555 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-12 text-base"
                />
              </div>

              {otpSent && (
                <div className="space-y-2">
                  <Label htmlFor="otp">OTP code</Label>
                  <Input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="h-12 text-base tracking-widest text-center"
                  />
                </div>
              )}

              {!otpSent ? (
                <Button
                  type="button"
                  onClick={onSendOtp}
                  className="h-12 w-full text-base font-medium bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sending...
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="h-12 w-full text-base font-medium bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Verifying...
                    </>
                  ) : (
                    "Verify & Sign In"
                  )}
                </Button>
              )}
            </form>
          )}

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
        </GlassCard>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            Don’t have an account?{" "}
            <a href="/auth/signup" className="text-indigo-600 hover:underline font-medium">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
