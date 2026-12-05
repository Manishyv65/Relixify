"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { GlassCard } from "@/components/ui/glass-card"
import { SecurityService, type TwoFactorSetup } from "@/lib/security-service"
import { Copy, Download, Eye, EyeOff } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface TwoFactorSetupProps {
  onComplete: () => void
  onCancel: () => void
}

export function TwoFactorSetupComponent({ onComplete, onCancel }: TwoFactorSetupProps) {
  const [step, setStep] = useState<"setup" | "verify" | "backup">("setup")
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null)
  const [verificationCode, setVerificationCode] = useState("")
  const [showBackupCodes, setShowBackupCodes] = useState(false)
  const { toast } = useToast()

  const handleStartSetup = () => {
    const twoFactorSetup = SecurityService.setupTwoFactor()
    setSetup(twoFactorSetup)
    setStep("verify")
  }

  const handleVerify = () => {
    if (!setup) return

    const success = SecurityService.enableTwoFactor(setup.secret, verificationCode)
    if (success) {
      setStep("backup")
      toast({
        title: "2FA Enabled",
        description: "Two-factor authentication has been successfully enabled.",
      })
    } else {
      toast({
        title: "Invalid Code",
        description: "Please check your authenticator app and try again.",
        variant: "destructive",
      })
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied",
      description: "Copied to clipboard",
    })
  }

  const downloadBackupCodes = () => {
    if (!setup) return

    const content = setup.backupCodes.join("\n")
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "relixify-backup-codes.txt"
    a.click()
    URL.revokeObjectURL(url)
  }

  if (step === "setup") {
    return (
      <GlassCard className="p-6 max-w-md mx-auto">
        <h3 className="text-lg font-semibold mb-4">Enable Two-Factor Authentication</h3>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Two-factor authentication adds an extra layer of security to your account by requiring a code from your
            phone in addition to your password.
          </p>
          <div className="space-y-2">
            <h4 className="font-medium">You'll need:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• An authenticator app (Google Authenticator, Authy, etc.)</li>
              <li>• Your phone or tablet</li>
              <li>• A few minutes to set up</li>
            </ul>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleStartSetup}>Get Started</Button>
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </div>
      </GlassCard>
    )
  }

  if (step === "verify" && setup) {
    return (
      <GlassCard className="p-6 max-w-md mx-auto">
        <h3 className="text-lg font-semibold mb-4">Scan QR Code</h3>
        <div className="space-y-4">
          <div className="text-center">
            <img
              src={setup.qrCode || "/placeholder.svg"}
              alt="QR Code for 2FA setup"
              className="mx-auto mb-4 border rounded-lg"
            />
            <p className="text-sm text-muted-foreground mb-2">Scan this QR code with your authenticator app</p>
            <div className="flex items-center gap-2 justify-center">
              <code className="text-xs bg-muted px-2 py-1 rounded">{setup.secret}</code>
              <Button variant="outline" size="sm" onClick={() => copyToClipboard(setup.secret)}>
                <Copy className="w-3 h-3" />
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="verification-code">Enter verification code</Label>
            <Input
              id="verification-code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="000000"
              maxLength={6}
              className="text-center text-lg tracking-widest"
            />
          </div>

          <div className="flex gap-3">
            <Button onClick={handleVerify} disabled={verificationCode.length !== 6} className="flex-1">
              Verify & Enable
            </Button>
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </div>
      </GlassCard>
    )
  }

  if (step === "backup" && setup) {
    return (
      <GlassCard className="p-6 max-w-md mx-auto">
        <h3 className="text-lg font-semibold mb-4">Save Backup Codes</h3>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Save these backup codes in a safe place. You can use them to access your account if you lose your phone.
          </p>

          <div className="bg-muted p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Backup Codes</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={() => setShowBackupCodes(!showBackupCodes)}>
                  {showBackupCodes ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </Button>
                <Button variant="outline" size="sm" onClick={downloadBackupCodes}>
                  <Download className="w-3 h-3" />
                </Button>
              </div>
            </div>

            {showBackupCodes ? (
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                {setup.backupCodes.map((code, index) => (
                  <div key={index} className="bg-background p-2 rounded text-center">
                    {code}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                <Eye className="w-6 h-6 mx-auto mb-2" />
                <p className="text-sm">Click to reveal backup codes</p>
              </div>
            )}
          </div>

          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Important:</strong> Each backup code can only be used once. Store them securely and don't share
              them with anyone.
            </p>
          </div>

          <Button onClick={onComplete} className="w-full">
            I've Saved My Backup Codes
          </Button>
        </div>
      </GlassCard>
    )
  }

  return null
}
