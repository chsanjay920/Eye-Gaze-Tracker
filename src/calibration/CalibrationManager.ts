import { CALIBRATION_POINTS, SAMPLE_INTERVAL_MS, SAMPLES_PER_POINT } from './calibrationPoints.ts'
import type { CalibrationSample, ExtractedFeatures } from '../types/index.ts'

export type CalibrationProgressCallback = (pointIndex: number, sampleCount: number) => void
export type CalibrationCompleteCallback = (samples: CalibrationSample[]) => void

export class CalibrationManager {
  private pointIndex = 0
  private sampleCount = 0
  private currentSamples: number[][] = []
  private finishedSamples: CalibrationSample[] = []
  private active = false
  private lastSampleTime = 0
  private onProgress: CalibrationProgressCallback | null = null
  private onComplete: CalibrationCompleteCallback | null = null

  start(onProgress: CalibrationProgressCallback, onComplete: CalibrationCompleteCallback): void {
    this.pointIndex = 0
    this.sampleCount = 0
    this.currentSamples = []
    this.finishedSamples = []
    this.active = true
    this.lastSampleTime = 0
    this.onProgress = onProgress
    this.onComplete = onComplete
    this.onProgress(0, 0)
  }

  isActive(): boolean {
    return this.active
  }

  getCurrentPointIndex(): number {
    return this.pointIndex
  }

  getTotalPoints(): number {
    return CALIBRATION_POINTS.length
  }

  processFrame(features: ExtractedFeatures, timestamp: number): void {
    if (!this.active || this.pointIndex >= CALIBRATION_POINTS.length) return
    if (features.isBlinking || !features.isStable) return
    if (timestamp - this.lastSampleTime < SAMPLE_INTERVAL_MS) return

    this.lastSampleTime = timestamp
    this.currentSamples.push([...features.vector])
    this.sampleCount++
    this.onProgress?.(this.pointIndex, this.sampleCount)

    if (this.sampleCount >= SAMPLES_PER_POINT) {
      this.finishCurrentPoint()
    }
  }

  private finishCurrentPoint(): void {
    const point = CALIBRATION_POINTS[this.pointIndex]
    const avgFeatures = averageFeatures(this.currentSamples)

    this.finishedSamples.push({
      features: avgFeatures,
      screenX: point.normalizedX * window.innerWidth,
      screenY: point.normalizedY * window.innerHeight,
    })

    this.pointIndex++
    this.sampleCount = 0
    this.currentSamples = []

    if (this.pointIndex >= CALIBRATION_POINTS.length) {
      this.active = false
      this.onComplete?.(this.finishedSamples)
      return
    }

    this.onProgress?.(this.pointIndex, 0)
  }

  cancel(): void {
    this.active = false
    this.finishedSamples = []
  }
}

function averageFeatures(samples: number[][]): number[] {
  if (samples.length === 0) return []
  const dim = samples[0].length
  const avg = new Array<number>(dim).fill(0)
  for (const sample of samples) {
    for (let i = 0; i < dim; i++) {
      avg[i] += sample[i]
    }
  }
  return avg.map((v) => v / samples.length)
}
