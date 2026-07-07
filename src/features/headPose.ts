export interface HeadPose {
  pitch: number
  yaw: number
  roll: number
  tx: number
  ty: number
  tz: number
}

export function extractHeadPose(matrix: Float32Array | number[]): HeadPose {
  const m = matrix
  const r00 = m[0] ?? 1
  const r10 = m[1] ?? 0
  const r20 = m[2] ?? 0
  const r21 = m[6] ?? 0
  const r22 = m[10] ?? 1

  const pitch = Math.asin(-clamp(r20, -1, 1))
  const yaw = Math.atan2(r10, r00)
  const roll = Math.atan2(r21, r22)

  return {
    pitch,
    yaw,
    roll,
    tx: m[12] ?? 0,
    ty: m[13] ?? 0,
    tz: m[14] ?? 0,
  }
}

export function distance2D(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
