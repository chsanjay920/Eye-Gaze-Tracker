import type { CalibrationPoint } from '../types/index.ts'

export const CALIBRATION_POINTS: CalibrationPoint[] = [
  { index: 0, normalizedX: 0.1, normalizedY: 0.1 },
  { index: 1, normalizedX: 0.5, normalizedY: 0.1 },
  { index: 2, normalizedX: 0.9, normalizedY: 0.1 },
  { index: 3, normalizedX: 0.1, normalizedY: 0.5 },
  { index: 4, normalizedX: 0.5, normalizedY: 0.5 },
  { index: 5, normalizedX: 0.9, normalizedY: 0.5 },
  { index: 6, normalizedX: 0.1, normalizedY: 0.9 },
  { index: 7, normalizedX: 0.5, normalizedY: 0.9 },
  { index: 8, normalizedX: 0.9, normalizedY: 0.9 },
]

export const SAMPLES_PER_POINT = 30
export const SAMPLE_INTERVAL_MS = 50
