export interface Point2D {
  x: number
  y: number
}

export interface Point3D {
  x: number
  y: number
  z: number
}

export interface GazePoint extends Point2D {
  confidence: number
  raw?: Point2D
}

export interface LandmarkResult {
  landmarks: Point3D[]
  transformationMatrix: Float32Array | number[]
  timestamp: number
  faceDetected: boolean
}

export interface ExtractedFeatures {
  vector: number[]
  ear: { left: number; right: number }
  faceWidth: number
  isBlinking: boolean
  isStable: boolean
}

export interface CalibrationSample {
  features: number[]
  screenX: number
  screenY: number
}

export interface CalibrationPoint {
  index: number
  normalizedX: number
  normalizedY: number
}

export interface SavedCalibration {
  version: number
  weightsX: number[]
  weightsY: number[]
  featureCount: number
  polynomialDegree: number
  ridgeLambda: number
  screenWidth: number
  screenHeight: number
  timestamp: number
  trainingRmse: number
}

export type AppStatus =
  | 'idle'
  | 'loading'
  | 'calibrating'
  | 'tracking'
  | 'no-face'
  | 'error'

export interface TrackingMetrics {
  fps: number
  faceDetected: boolean
  confidence: number
  rawGaze: Point2D | null
  filteredGaze: Point2D | null
  features: number[] | null
  trainingRmse: number | null
  isBlinking: boolean
}

export interface FilterSettings {
  minCutoff: number
  beta: number
}

export interface ModelSettings {
  ridgeLambda: number
  polynomialDegree: number
}
