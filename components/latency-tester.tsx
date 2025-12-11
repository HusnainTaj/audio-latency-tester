"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, Square } from "lucide-react"

export function LatencyTester() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [bpm, setBpm] = useState(100)
  const [latencies, setLatencies] = useState<number[]>([])
  const [currentLatency, setCurrentLatency] = useState<number | null>(null)
  const [beatFlash, setBeatFlash] = useState(false)

  const audioContextRef = useRef<AudioContext | null>(null)
  const nextBeatTimeRef = useRef<number>(0)
  const schedulerIdRef = useRef<number | null>(null)
  const beatTimesRef = useRef<number[]>([])

  const playClick = useCallback((time: number) => {
    if (!audioContextRef.current) return

    const ctx = audioContextRef.current
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.frequency.value = 880
    oscillator.type = "sine"

    gainNode.gain.setValueAtTime(0.3, time)
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.05)

    oscillator.start(time)
    oscillator.stop(time + 0.05)

    // Schedule visual flash
    const msUntilBeat = (time - ctx.currentTime) * 1000
    setTimeout(
      () => {
        setBeatFlash(true)
        setTimeout(() => setBeatFlash(false), 80)
      },
      Math.max(0, msUntilBeat),
    )
  }, [])

  const scheduler = useCallback(() => {
    if (!audioContextRef.current) return

    const ctx = audioContextRef.current
    const secondsPerBeat = 60.0 / bpm
    const scheduleAheadTime = 0.1

    while (nextBeatTimeRef.current < ctx.currentTime + scheduleAheadTime) {
      playClick(nextBeatTimeRef.current)
      // Store beat time in performance.now() terms for comparison
      const beatInPerfTime = performance.now() + (nextBeatTimeRef.current - ctx.currentTime) * 1000
      beatTimesRef.current.push(beatInPerfTime)
      // Keep only last 20 beat times
      if (beatTimesRef.current.length > 20) {
        beatTimesRef.current.shift()
      }
      nextBeatTimeRef.current += secondsPerBeat
    }

    schedulerIdRef.current = requestAnimationFrame(scheduler)
  }, [bpm, playClick])

  const startAudio = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
    }

    const ctx = audioContextRef.current
    if (ctx.state === "suspended") {
      ctx.resume()
    }

    nextBeatTimeRef.current = ctx.currentTime + 0.05
    beatTimesRef.current = []
    setLatencies([])
    setCurrentLatency(null)
    scheduler()
    setIsPlaying(true)
  }, [scheduler])

  const stopAudio = useCallback(() => {
    if (schedulerIdRef.current) {
      cancelAnimationFrame(schedulerIdRef.current)
      schedulerIdRef.current = null
    }
    setIsPlaying(false)
  }, [])

  const handleTap = useCallback(() => {
    if (!isPlaying || beatTimesRef.current.length === 0) return

    const tapTime = performance.now()
    const beats = beatTimesRef.current

    // Find the closest beat to this tap
    let closestBeat = beats[0]
    let minDiff = Math.abs(tapTime - beats[0])

    for (const beat of beats) {
      const diff = Math.abs(tapTime - beat)
      if (diff < minDiff) {
        minDiff = diff
        closestBeat = beat
      }
    }

    // Latency: positive = late, negative = early
    const latency = Math.round(tapTime - closestBeat)

    setCurrentLatency(latency)
    setLatencies((prev) => {
      const updated = [...prev, latency]
      // Keep only last 10
      if (updated.length > 10) {
        updated.shift()
      }
      return updated
    })
  }, [isPlaying])

  // Handle spacebar press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !e.repeat) {
        e.preventDefault()
        handleTap()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleTap])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (schedulerIdRef.current) {
        cancelAnimationFrame(schedulerIdRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  // Restart scheduler when BPM changes during playback
  useEffect(() => {
    if (isPlaying && schedulerIdRef.current) {
      cancelAnimationFrame(schedulerIdRef.current)
      scheduler()
    }
  }, [bpm, isPlaying, scheduler])

  const averageLatency =
    latencies.length > 0 ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : null

  const getLatencyColor = (latency: number) => {
    const abs = Math.abs(latency)
    if (abs <= 20) return "text-emerald-500"
    if (abs <= 50) return "text-amber-500"
    return "text-red-500"
  }

  const getLatencyLabel = (latency: number) => {
    if (latency > 10) return "Late"
    if (latency < -10) return "Early"
    return "On time"
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-2xl font-bold">Audio Latency Tester</CardTitle>
        <p className="text-sm text-muted-foreground">Press spacebar in sync with the beat</p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Beat indicator */}
        <div className="flex justify-center">
          <div
            className={`w-24 h-24 rounded-full border-4 transition-all duration-75 flex items-center justify-center ${
              beatFlash ? "bg-primary border-primary scale-110" : "bg-muted border-border"
            }`}
          >
            <span className={`text-sm font-medium ${beatFlash ? "text-primary-foreground" : "text-muted-foreground"}`}>
              {isPlaying ? "TAP" : "READY"}
            </span>
          </div>
        </div>

        {/* Current latency display */}
        <div className="text-center space-y-1">
          <p className="text-sm text-muted-foreground">Current Tap</p>
          {currentLatency !== null ? (
            <div>
              <p className={`text-4xl font-mono font-bold ${getLatencyColor(currentLatency)}`}>
                {currentLatency > 0 ? "+" : ""}
                {currentLatency} ms
              </p>
              <p className={`text-sm ${getLatencyColor(currentLatency)}`}>{getLatencyLabel(currentLatency)}</p>
            </div>
          ) : (
            <p className="text-4xl font-mono font-bold text-muted-foreground">-- ms</p>
          )}
        </div>

        {/* Average latency */}
        <div className="bg-muted rounded-lg p-4 text-center">
          <p className="text-sm text-muted-foreground mb-1">Average Latency (last 10 taps)</p>
          {averageLatency !== null ? (
            <p className={`text-2xl font-mono font-bold ${getLatencyColor(averageLatency)}`}>
              {averageLatency > 0 ? "+" : ""}
              {averageLatency} ms
            </p>
          ) : (
            <p className="text-2xl font-mono font-bold text-muted-foreground">-- ms</p>
          )}
        </div>

        {/* Recent taps */}
        {latencies.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Recent taps</p>
            <div className="flex flex-wrap gap-2">
              {latencies.map((lat, i) => (
                <span key={i} className={`text-xs font-mono px-2 py-1 rounded bg-secondary ${getLatencyColor(lat)}`}>
                  {lat > 0 ? "+" : ""}
                  {lat}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* BPM control */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">BPM</span>
            <span className="text-lg font-mono font-bold">{bpm}</span>
          </div>
          <Slider
            value={[bpm]}
            onValueChange={([val]) => setBpm(val)}
            min={40}
            max={200}
            step={5}
            disabled={isPlaying}
          />
        </div>

        {/* Play/Stop button */}
        <Button
          onClick={isPlaying ? stopAudio : startAudio}
          className="w-full h-12 text-lg"
          variant={isPlaying ? "destructive" : "default"}
        >
          {isPlaying ? (
            <>
              <Square className="mr-2 h-5 w-5" /> Stop
            </>
          ) : (
            <>
              <Play className="mr-2 h-5 w-5" /> Start
            </>
          )}
        </Button>

        {/* Instructions */}
        <p className="text-xs text-center text-muted-foreground">
          Positive values mean you tapped late (audio delay). Keep this tab focused for accurate results.
        </p>
      </CardContent>
    </Card>
  )
}
