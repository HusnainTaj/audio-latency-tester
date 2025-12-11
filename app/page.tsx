import { LatencyTester } from "@/components/latency-tester"

export default function Home() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-start p-4 py-12 gap-12">
      <LatencyTester />

      <section className="max-w-2xl w-full space-y-8 text-muted-foreground">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">What is Audio Latency?</h2>
          <p className="leading-relaxed">
            Audio latency is the delay between when a sound is supposed to play and when you actually hear it through
            your headphones or speakers. This delay can range from a few milliseconds to over 200ms depending on your
            audio setup. High latency can make music production, gaming, and video calls feel sluggish or out of sync.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">How to Use This Tool</h2>
          <ol className="list-decimal list-inside space-y-2 leading-relaxed">
            <li>
              Click the <strong>Start</strong> button to begin playing a metronome beat
            </li>
            <li>Adjust the BPM (beats per minute) to a comfortable tempo before starting</li>
            <li>
              Press the <strong>spacebar</strong> exactly when you hear each beat
            </li>
            <li>The tool measures how early or late your tap is compared to when the beat was scheduled</li>
            <li>A consistent positive offset indicates your audio system's latency</li>
            <li>Check the average of your last 10 taps for a reliable measurement</li>
          </ol>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">Understanding Your Results</h2>
          <ul className="list-disc list-inside space-y-2 leading-relaxed">
            <li>
              <strong>0-20ms</strong> - Excellent. Ideal for music production and gaming
            </li>
            <li>
              <strong>20-50ms</strong> - Good. Acceptable for most uses
            </li>
            <li>
              <strong>50-100ms</strong> - Noticeable. May cause sync issues in production
            </li>
            <li>
              <strong>100ms+</strong> - High latency. Consider using wired headphones or checking your audio driver
              settings
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">Limitations</h2>
          <ul className="list-disc list-inside space-y-2 leading-relaxed">
            <li>Results include your reaction time, so the actual audio latency is likely lower than shown</li>
            <li>Browser-based audio has inherent limitations compared to native apps</li>
            <li>Background tabs or system load can affect measurement accuracy</li>
            <li>Wireless headphones typically add 40-200ms of latency on top of your system latency</li>
            <li>For best results, keep this tab in focus and minimize other applications</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">Tips for Reducing Audio Latency</h2>
          <ul className="list-disc list-inside space-y-2 leading-relaxed">
            <li>Use wired headphones or speakers instead of Bluetooth</li>
            <li>Update your audio drivers to the latest version</li>
            <li>On Windows, consider using ASIO drivers for professional audio work</li>
            <li>Close unnecessary background applications</li>
            <li>Lower your audio buffer size in your DAW or system settings</li>
          </ul>
        </div>

        <p className="text-sm text-muted-foreground/70 pt-4 border-t border-border">
          This free online audio latency tester works with any headphones, earbuds, speakers, or audio interface. Test
          your Bluetooth headphones, wired headphones, gaming headset, or studio monitors to find out exactly how much
          delay your audio setup has.
        </p>
      </section>
    </main>
  )
}
