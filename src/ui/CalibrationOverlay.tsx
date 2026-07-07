import { CALIBRATION_POINTS } from '../calibration/calibrationPoints.ts'

interface CalibrationOverlayProps {
  active: boolean
  pointIndex: number
  sampleCount: number
  totalSamples: number
}

export function CalibrationOverlay({
  active,
  pointIndex,
  sampleCount,
  totalSamples,
}: CalibrationOverlayProps) {
  if (!active || pointIndex >= CALIBRATION_POINTS.length) return null

  const point = CALIBRATION_POINTS[pointIndex]
  const x = point.normalizedX * window.innerWidth
  const y = point.normalizedY * window.innerHeight
  const progress = (sampleCount / totalSamples) * 100

  return (
    <div className="calibration-overlay">
      <div className="calibration-header">
        <span>Calibration: Point {pointIndex + 1} of {CALIBRATION_POINTS.length}</span>
        <span>Look at the dot</span>
      </div>
      <div
        className="calibration-target"
        style={{ left: x, top: y }}
      >
        <div className="calibration-target-ring" />
        <div className="calibration-target-dot" />
      </div>
      <div className="calibration-progress-bar">
        <div className="calibration-progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
