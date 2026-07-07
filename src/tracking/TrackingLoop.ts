import { extractFeatures, resetFeatureStability } from '../features/FeatureExtractor.ts'
import type {
  AppStatus,
  GazePoint,
  LandmarkResult,
  TrackingMetrics,
} from '../types/index.ts'
import { CameraService } from '../camera/CameraService.ts'
import { VisionService } from '../vision/VisionService.ts'
import { CalibrationManager } from '../calibration/CalibrationManager.ts'
import { GazeModel } from '../tracking/GazeModel.ts'
import { GazeFilter } from '../tracking/OneEuroFilter.ts'
import { CalibrationStore } from '../storage/CalibrationStore.ts'

export type StatusChangeCallback = (status: AppStatus) => void
export type GazeUpdateCallback = (gaze: GazePoint | null) => void
export type MetricsUpdateCallback = (metrics: TrackingMetrics) => void
export type CalibrationProgressUpdate = (pointIndex: number, sampleCount: number) => void
export type ErrorCallback = (message: string) => void

export class TrackingLoop {
  private camera = new CameraService()
  private vision = new VisionService()
  private calibration = new CalibrationManager()
  private gazeModel = new GazeModel()
  private gazeFilter = new GazeFilter()
  private store = new CalibrationStore()

  private videoElement: HTMLVideoElement | null = null
  private running = false
  private rafId = 0
  private lastLandmarkResult: LandmarkResult | null = null
  private lastGaze: GazePoint | null = null
  private frameCount = 0
  private lastFpsTime = performance.now()
  private fps = 0

  private onStatusChange: StatusChangeCallback | null = null
  private onGazeUpdate: GazeUpdateCallback | null = null
  private onMetricsUpdate: MetricsUpdateCallback | null = null
  private onCalibrationProgress: CalibrationProgressUpdate | null = null
  private onError: ErrorCallback | null = null

  setCallbacks(callbacks: {
    onStatusChange: StatusChangeCallback
    onGazeUpdate: GazeUpdateCallback
    onMetricsUpdate: MetricsUpdateCallback
    onCalibrationProgress: CalibrationProgressUpdate
    onError: ErrorCallback
  }): void {
    this.onStatusChange = callbacks.onStatusChange
    this.onGazeUpdate = callbacks.onGazeUpdate
    this.onMetricsUpdate = callbacks.onMetricsUpdate
    this.onCalibrationProgress = callbacks.onCalibrationProgress
    this.onError = callbacks.onError
  }

  async init(videoElement: HTMLVideoElement): Promise<void> {
    this.videoElement = videoElement
    this.onStatusChange?.('loading')

    try {
      await this.camera.start(videoElement)
      await this.vision.init()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initialize'
      this.onError?.(message)
      throw err
    }

    const saved = await this.store.load()
    if (saved && this.gazeModel.loadFromSaved(saved)) {
      this.onStatusChange?.('tracking')
    } else {
      this.onStatusChange?.('idle')
    }

    this.running = true
    this.loop()
  }

  startCalibration(): void {
    resetFeatureStability()
    this.gazeFilter.reset()
    this.gazeModel.reset()
    this.onStatusChange?.('calibrating')

    this.calibration.start(
      (pointIndex, sampleCount) => {
        this.onCalibrationProgress?.(pointIndex, sampleCount)
      },
      async (samples) => {
        this.gazeModel.train(samples)
        await this.store.save(this.gazeModel.toSavedCalibration())
        this.onStatusChange?.('tracking')
      },
    )
  }

  async clearCalibration(): Promise<void> {
    await this.store.clear()
    this.gazeModel.reset()
    this.gazeFilter.reset()
    this.onStatusChange?.('idle')
    this.onGazeUpdate?.(null)
  }

  setFilterParams(minCutoff: number, beta: number): void {
    this.gazeFilter.setParams(minCutoff, beta)
  }

  setRidgeLambda(lambda: number): void {
    this.gazeModel.setRidgeLambda(lambda)
  }

  getVideoElement(): HTMLVideoElement | null {
    return this.videoElement
  }

  getLastLandmarkResult(): LandmarkResult | null {
    return this.lastLandmarkResult
  }

  isCalibrated(): boolean {
    return this.gazeModel.isCalibrated()
  }

  private async loop(): Promise<void> {
    if (!this.running) return

    const timestamp = performance.now()
    const bitmap = await this.camera.captureFrame()

    if (bitmap) {
      const result = this.vision.detect(bitmap, timestamp)
      if (result) {
        this.handleLandmarkResult(result)
      }
    }

    this.updateFps(timestamp)
    this.rafId = requestAnimationFrame(() => this.loop())
  }

  private handleLandmarkResult(result: LandmarkResult): void {
    this.lastLandmarkResult = result
    const features = extractFeatures(result)

    if (this.calibration.isActive() && features) {
      this.calibration.processFrame(features, result.timestamp)
    }

    if (!this.gazeModel.isCalibrated() || !features) {
      this.emitMetrics(result, features, null, null)
      if (!result.faceDetected) {
        this.onStatusChange?.('no-face')
      }
      return
    }

    if (features.isBlinking) {
      this.emitMetrics(result, features, this.lastGaze?.raw ?? null, this.lastGaze)
      return
    }

    const raw = this.gazeModel.predict(features.vector)
    if (!raw) return

    const filtered = this.gazeFilter.filter(raw.x, raw.y, result.timestamp)
    const gaze: GazePoint = {
      x: filtered.x,
      y: filtered.y,
      confidence: result.faceDetected ? 1 : 0,
      raw,
    }

    this.lastGaze = gaze
    this.onGazeUpdate?.(gaze)
    this.onStatusChange?.('tracking')
    this.emitMetrics(result, features, raw, gaze)
  }

  private emitMetrics(
    result: LandmarkResult,
    features: ReturnType<typeof extractFeatures>,
    raw: { x: number; y: number } | null,
    gaze: GazePoint | null,
  ): void {
    this.onMetricsUpdate?.({
      fps: this.fps,
      faceDetected: result.faceDetected,
      confidence: result.faceDetected ? 1 : 0,
      rawGaze: raw,
      filteredGaze: gaze ? { x: gaze.x, y: gaze.y } : null,
      features: features?.vector ?? null,
      trainingRmse: this.gazeModel.isCalibrated() ? this.gazeModel.getTrainingRmse() : null,
      isBlinking: features?.isBlinking ?? false,
    })
  }

  private updateFps(timestamp: number): void {
    this.frameCount++
    const elapsed = timestamp - this.lastFpsTime
    if (elapsed >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / elapsed)
      this.frameCount = 0
      this.lastFpsTime = timestamp
    }
  }

  stop(): void {
    this.running = false
    cancelAnimationFrame(this.rafId)
    this.camera.stop()
    this.vision.dispose()
  }
}
