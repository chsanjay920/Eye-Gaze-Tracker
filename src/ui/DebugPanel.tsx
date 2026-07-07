import { useEffect, useRef } from 'react'
import type { LandmarkResult, TrackingMetrics } from '../types/index.ts'

interface DebugPanelProps {
  visible: boolean
  metrics: TrackingMetrics
  landmarks: LandmarkResult | null
  videoRef: React.RefObject<HTMLVideoElement | null>
  minCutoff: number
  beta: number
  ridgeLambda: number
  onFilterChange: (minCutoff: number, beta: number) => void
  onRidgeChange: (lambda: number) => void
}

export function DebugPanel({
  visible,
  metrics,
  landmarks,
  videoRef,
  minCutoff,
  beta,
  ridgeLambda,
  onFilterChange,
  onRidgeChange,
}: DebugPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!visible || !canvasRef.current || !videoRef.current) return

    const canvas = canvasRef.current
    const video = videoRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      if (video.readyState >= 2) {
        canvas.width = video.videoWidth || 320
        canvas.height = video.videoHeight || 240
        ctx.save()
        ctx.scale(-1, 1)
        ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height)
        ctx.restore()

        if (landmarks?.faceDetected) {
          ctx.fillStyle = '#00ff88'
          for (const point of landmarks.landmarks) {
            const x = (1 - point.x) * canvas.width
            const y = point.y * canvas.height
            ctx.beginPath()
            ctx.arc(x, y, 1.5, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
      requestAnimationFrame(draw)
    }

    const id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  }, [visible, landmarks, videoRef])

  if (!visible) return null

  return (
    <aside className="debug-panel">
      <h3>Debug</h3>
      <div className="debug-grid">
        <div><strong>FPS</strong><span>{metrics.fps}</span></div>
        <div><strong>Face</strong><span>{metrics.faceDetected ? 'Yes' : 'No'}</span></div>
        <div><strong>Blink</strong><span>{metrics.isBlinking ? 'Yes' : 'No'}</span></div>
        <div><strong>RMSE</strong><span>{metrics.trainingRmse?.toFixed(1) ?? '—'} px</span></div>
        <div><strong>Raw X</strong><span>{metrics.rawGaze?.x.toFixed(0) ?? '—'}</span></div>
        <div><strong>Raw Y</strong><span>{metrics.rawGaze?.y.toFixed(0) ?? '—'}</span></div>
        <div><strong>Filtered X</strong><span>{metrics.filteredGaze?.x.toFixed(0) ?? '—'}</span></div>
        <div><strong>Filtered Y</strong><span>{metrics.filteredGaze?.y.toFixed(0) ?? '—'}</span></div>
      </div>

      <div className="debug-preview">
        <canvas ref={canvasRef} />
      </div>

      {metrics.features && (
        <div className="debug-features">
          <strong>Features</strong>
          <code>{metrics.features.map((v) => v.toFixed(3)).join(', ')}</code>
        </div>
      )}

      <label>
        One Euro minCutoff: {minCutoff.toFixed(2)}
        <input
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={minCutoff}
          onChange={(e) => onFilterChange(Number(e.target.value), beta)}
        />
      </label>
      <label>
        One Euro beta: {beta.toFixed(3)}
        <input
          type="range"
          min="0.001"
          max="0.05"
          step="0.001"
          value={beta}
          onChange={(e) => onFilterChange(minCutoff, Number(e.target.value))}
        />
      </label>
      <label>
        Ridge lambda: {ridgeLambda.toFixed(3)}
        <input
          type="range"
          min="0.001"
          max="1"
          step="0.001"
          value={ridgeLambda}
          onChange={(e) => onRidgeChange(Number(e.target.value))}
        />
      </label>
    </aside>
  )
}
