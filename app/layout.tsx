import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider } from "@/hooks/use-auth"
import { ThemeProvider } from "@/hooks/use-theme"
import { PreferencesProvider } from "@/hooks/use-preferences"
import { Toaster } from "@/components/ui/toaster"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "Relixify - Mental Wellness Companion",
  description: "Your AI-powered mental wellness companion for emotional support and growth",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} theme-transition`}>
        <Suspense fallback={<div>Loading...</div>}>
          <ThemeProvider>
            <PreferencesProvider>
              <AuthProvider>
                {children}
                <Toaster />
              </AuthProvider>
            </PreferencesProvider>
          </ThemeProvider>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
