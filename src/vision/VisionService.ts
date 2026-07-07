import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import type { LandmarkResult } from '../types/index.ts'

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

export class VisionService {
  private landmarker: FaceLandmarker | null = null
  private ready = false
  private busy = false

  async init(): Promise<void> {
    if (this.ready) return

    const vision = await FilesetResolver.forVisionTasks(WASM_URL)
    this.landmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MODEL_URL },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFacialTransformationMatrixes: true,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    })
    this.ready = true
  }

  detect(bitmap: ImageBitmap, timestamp: number): LandmarkResult | null {
    if (!this.landmarker || !this.ready || this.busy) {
      bitmap.close()
      return null
    }

    this.busy = true
    try {
      const result = this.landmarker.detectForVideo(bitmap, timestamp)
      bitmap.close()

      const face = result.faceLandmarks[0]
      const matrix = result.facialTransformationMatrixes?.[0]?.data

      if (!face || !matrix) {
        return {
          faceDetected: false,
          landmarks: [],
          transformationMatrix: [],
          timestamp,
        }
      }

      return {
        faceDetected: true,
        landmarks: face.map((p) => ({ x: p.x, y: p.y, z: p.z })),
        transformationMatrix: Array.from(matrix),
        timestamp,
      }
    } finally {
      this.busy = false
    }
  }

  isReady(): boolean {
    return this.ready
  }

  dispose(): void {
    this.landmarker?.close()
    this.landmarker = null
    this.ready = false
    this.busy = false
  }
}
