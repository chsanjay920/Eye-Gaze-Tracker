import { RidgeRegression, computeRmse } from '../ml/RidgeRegression.ts'
import type { CalibrationSample, SavedCalibration } from '../types/index.ts'

const CALIBRATION_VERSION = 1

export class GazeModel {
  private modelX = new RidgeRegression(2, 0.01)
  private modelY = new RidgeRegression(2, 0.01)
  private trainingRmse = 0
  private calibrated = false

  train(samples: CalibrationSample[]): void {
    if (samples.length < 3) return

    const features = samples.map((s) => s.features)
    const targetsX = samples.map((s) => s.screenX)
    const targetsY = samples.map((s) => s.screenY)

    this.modelX.train(features, targetsX)
    this.modelY.train(features, targetsY)

    const predX = features.map((f) => this.modelX.predict(f))
    const predY = features.map((f) => this.modelY.predict(f))
    const rmseX = computeRmse(predX, targetsX)
    const rmseY = computeRmse(predY, targetsY)
    this.trainingRmse = Math.sqrt(rmseX * rmseX + rmseY * rmseY)
    this.calibrated = true
  }

  predict(features: number[]): { x: number; y: number } | null {
    if (!this.calibrated) return null

    const x = clamp(this.modelX.predict(features), 0, window.innerWidth)
    const y = clamp(this.modelY.predict(features), 0, window.innerHeight)
    return { x, y }
  }

  isCalibrated(): boolean {
    return this.calibrated
  }

  getTrainingRmse(): number {
    return this.trainingRmse
  }

  setRidgeLambda(lambda: number): void {
    this.modelX.setLambda(lambda)
    this.modelY.setLambda(lambda)
  }

  getRidgeLambda(): number {
    return this.modelX.getLambda()
  }

  toSavedCalibration(): SavedCalibration {
    return {
      version: CALIBRATION_VERSION,
      weightsX: this.modelX.getWeights(),
      weightsY: this.modelY.getWeights(),
      featureCount: 16,
      polynomialDegree: 2,
      ridgeLambda: this.modelX.getLambda(),
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
      timestamp: Date.now(),
      trainingRmse: this.trainingRmse,
    }
  }

  loadFromSaved(data: SavedCalibration): boolean {
    if (data.version !== CALIBRATION_VERSION) return false

    const widthRatio = window.innerWidth / data.screenWidth
    const heightRatio = window.innerHeight / data.screenHeight
    if (Math.abs(widthRatio - 1) > 0.1 || Math.abs(heightRatio - 1) > 0.1) {
      return false
    }

    this.modelX = new RidgeRegression(data.polynomialDegree, data.ridgeLambda)
    this.modelY = new RidgeRegression(data.polynomialDegree, data.ridgeLambda)
    this.modelX.setWeights(data.weightsX)
    this.modelY.setWeights(data.weightsY)
    this.trainingRmse = data.trainingRmse
    this.calibrated = true
    return true
  }

  reset(): void {
    this.modelX = new RidgeRegression(2, 0.01)
    this.modelY = new RidgeRegression(2, 0.01)
    this.trainingRmse = 0
    this.calibrated = false
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
