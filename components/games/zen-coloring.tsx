"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Palette, RotateCcw, Download, Sparkles } from "lucide-react"

interface ZenColoringProps {
  onComplete?: () => void
}

const colors = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#96CEB4",
  "#FFEAA7",
  "#DDA0DD",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E9",
  "#F8C471",
  "#82E0AA",
  "#F1948A",
  "#85C1E9",
  "#D7BDE2",
]

const mandalaPath =
  "M200,200 m-150,0 a150,150 0 1,0 300,0 a150,150 0 1,0 -300,0 M200,200 m-100,0 a100,100 0 1,0 200,0 a100,100 0 1,0 -200,0 M200,200 m-50,0 a50,50 0 1,0 100,0 a50,50 0 1,0 -100,0"

export function ZenColoring({ onComplete }: ZenColoringProps) {
  const [selectedColor, setSelectedColor] = useState(colors[0])
  const [coloredSections, setColoredSections] = useState<{ [key: string]: string }>({})
  const [completionPercentage, setCompletionPercentage] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const mandalaPatterns = [
    // Outer ring petals
    ...Array.from({ length: 12 }, (_, i) => {
      const angle = (i * 30 * Math.PI) / 180
      const x1 = 200 + Math.cos(angle) * 120
      const y1 = 200 + Math.sin(angle) * 120
      const x2 = 200 + Math.cos(angle + 0.3) * 140
      const y2 = 200 + Math.sin(angle + 0.3) * 140
      const x3 = 200 + Math.cos(angle - 0.3) * 140
      const y3 = 200 + Math.sin(angle - 0.3) * 140
      return `M200,200 L${x1},${y1} L${x2},${y2} L${x3},${y3} Z`
    }),
    // Middle ring
    ...Array.from({ length: 8 }, (_, i) => {
      const angle = (i * 45 * Math.PI) / 180
      const x1 = 200 + Math.cos(angle) * 80
      const y1 = 200 + Math.sin(angle) * 80
      const x2 = 200 + Math.cos(angle + 0.4) * 100
      const y2 = 200 + Math.sin(angle + 0.4) * 100
      const x3 = 200 + Math.cos(angle - 0.4) * 100
      const y3 = 200 + Math.sin(angle - 0.4) * 100
      return `M200,200 L${x1},${y1} L${x2},${y2} L${x3},${y3} Z`
    }),
    // Inner ring
    ...Array.from({ length: 6 }, (_, i) => {
      const angle = (i * 60 * Math.PI) / 180
      const x1 = 200 + Math.cos(angle) * 40
      const y1 = 200 + Math.sin(angle) * 40
      const x2 = 200 + Math.cos(angle + 0.5) * 60
      const y2 = 200 + Math.sin(angle + 0.5) * 60
      const x3 = 200 + Math.cos(angle - 0.5) * 60
      const y3 = 200 + Math.sin(angle - 0.5) * 60
      return `M200,200 L${x1},${y1} L${x2},${y2} L${x3},${y3} Z`
    }),
  ]

  useEffect(() => {
    const totalSections = mandalaPatterns.length
    const coloredCount = Object.keys(coloredSections).length
    const percentage = Math.round((coloredCount / totalSections) * 100)
    setCompletionPercentage(percentage)

    if (percentage === 100) {
      setTimeout(() => onComplete?.(), 1000)
    }
  }, [coloredSections, onComplete])

  const handleSectionClick = (sectionId: string) => {
    setColoredSections((prev) => ({
      ...prev,
      [sectionId]: selectedColor,
    }))
  }

  const handleReset = () => {
    setColoredSections({})
    setCompletionPercentage(0)
  }

  const handleDownload = () => {
    if (svgRef.current) {
      const svgData = new XMLSerializer().serializeToString(svgRef.current)
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      const img = new Image()

      canvas.width = 400
      canvas.height = 400

      img.onload = () => {
        ctx?.drawImage(img, 0, 0)
        const link = document.createElement("a")
        link.download = "zen-mandala.png"
        link.href = canvas.toDataURL()
        link.click()
      }

      img.src = "data:image/svg+xml;base64," + btoa(svgData)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <Card className="game-card-3d">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Palette className="h-8 w-8 text-primary" />
            Zen Coloring
          </CardTitle>
          <p className="text-muted-foreground">Color the mandala mindfully to promote relaxation and creativity</p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Progress */}
          <div className="text-center space-y-2">
            <Badge variant="secondary" className="text-lg px-4 py-2">
              {completionPercentage}% Complete
            </Badge>
            <div className="w-full bg-muted rounded-full h-3">
              <div
                className="bg-gradient-to-r from-primary to-secondary h-3 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Color Palette */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Color Palette</h3>
              <div className="grid grid-cols-3 gap-3">
                {colors.map((color, index) => (
                  <button
                    key={index}
                    className={`
                      w-12 h-12 rounded-xl border-4 transition-all duration-200 hover:scale-110
                      ${selectedColor === color ? "border-foreground shadow-lg" : "border-border"}
                    `}
                    style={{ backgroundColor: color }}
                    onClick={() => setSelectedColor(color)}
                  />
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Selected Color:</p>
                <div
                  className="w-full h-8 rounded-lg border-2 border-border"
                  style={{ backgroundColor: selectedColor }}
                />
              </div>
            </div>

            {/* Mandala Canvas */}
            <div className="lg:col-span-2 flex justify-center">
              <div className="relative">
                <svg
                  ref={svgRef}
                  width="400"
                  height="400"
                  viewBox="0 0 400 400"
                  className="zen-mandala border-2 border-border rounded-xl bg-card"
                >
                  {/* Center circle */}
                  <circle
                    cx="200"
                    cy="200"
                    r="20"
                    fill={coloredSections["center"] || "#f8f9fa"}
                    stroke="#e9ecef"
                    strokeWidth="2"
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => handleSectionClick("center")}
                  />

                  {/* Mandala patterns */}
                  {mandalaPatterns.map((path, index) => (
                    <path
                      key={index}
                      d={path}
                      fill={coloredSections[`section-${index}`] || "#ffffff"}
                      stroke="#e9ecef"
                      strokeWidth="1.5"
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => handleSectionClick(`section-${index}`)}
                    />
                  ))}
                </svg>

                {completionPercentage === 100 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-card/90 backdrop-blur-sm rounded-xl p-4 text-center border border-border">
                      <Sparkles className="h-8 w-8 text-primary mx-auto mb-2" />
                      <p className="text-lg font-semibold text-foreground">Beautiful!</p>
                      <p className="text-sm text-muted-foreground">Mandala completed</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            <Button onClick={handleReset} variant="outline" size="lg">
              <RotateCcw className="h-5 w-5 mr-2" />
              Reset
            </Button>

            <Button onClick={handleDownload} size="lg" disabled={completionPercentage === 0}>
              <Download className="h-5 w-5 mr-2" />
              Download
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card className="game-card-3d">
        <CardHeader>
          <CardTitle className="text-foreground">Mindful Coloring Benefits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mx-auto">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Reduces Stress</h3>
              <p className="text-sm text-muted-foreground">
                Calms the mind and reduces anxiety through focused attention
              </p>
            </div>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center mx-auto">
                <Palette className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground">Enhances Creativity</h3>
              <p className="text-sm text-muted-foreground">Stimulates creative thinking and artistic expression</p>
            </div>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center mx-auto">
                <Sparkles className="h-6 w-6 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground">Improves Focus</h3>
              <p className="text-sm text-muted-foreground">Develops concentration and mindful awareness</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
