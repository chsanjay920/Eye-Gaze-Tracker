import type { GazePoint } from '../types/index.ts'

interface GazeCursorProps {
  gaze: GazePoint | null
  visible: boolean
}

export function GazeCursor({ gaze, visible }: GazeCursorProps) {
  if (!visible || !gaze) return null

  const opacity = gaze.confidence > 0 ? 0.9 : 0.3

  return (
    <div
      className="gaze-cursor"
      style={{
        transform: `translate(${gaze.x}px, ${gaze.y}px)`,
        opacity,
      }}
    />
  )
}
