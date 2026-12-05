"use client"

import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

interface PreferenceToggleProps {
  id: string
  label: string
  description?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}

export function PreferenceToggle({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
}: PreferenceToggleProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex-1">
        <Label htmlFor={id} className="font-medium cursor-pointer">
          {label}
        </Label>
        {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
    </div>
  )
}
