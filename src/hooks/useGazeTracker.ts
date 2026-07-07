import { useCallback, useEffect, useRef, useState } from 'react'
import { TrackingLoop } from '../tracking/TrackingLoop.ts'
import type { AppStatus, GazePoint, TrackingMetrics } from '../types/index.ts'

export function useGazeTracker() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const trackerRef = useRef<TrackingLoop | null>(null)

  const [status, setStatus] = useState<AppStatus>('idle')
  const [gaze, setGaze] = useState<GazePoint | null>(null)
  const [metrics, setMetrics] = useState<TrackingMetrics>({
    fps: 0,
    faceDetected: false,
    confidence: 0,
    rawGaze: null,
    filteredGaze: null,
    features: null,
    trainingRmse: null,
    isBlinking: false,
  })
  const [calibrationPoint, setCalibrationPoint] = useState(0)
  const [calibrationSamples, setCalibrationSamples] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false)

  const initTracker = useCallback(async () => {
    if (trackerRef.current) return

    if (!videoRef.current) {
      setError('Camera element not ready. Please try again.')
      return
    }

    const tracker = new TrackingLoop()
    tracker.setCallbacks({
      onStatusChange: setStatus,
      onGazeUpdate: setGaze,
      onMetricsUpdate: setMetrics,
      onCalibrationProgress: (point, samples) => {
        setCalibrationPoint(point)
        setCalibrationSamples(samples)
      },
      onError: (message) => setError(message),
    })

    try {
      await tracker.init(videoRef.current)
      trackerRef.current = tracker
      setInitialized(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start tracker')
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    return () => {
      trackerRef.current?.stop()
    }
  }, [])

  const startCalibration = useCallback(() => {
    trackerRef.current?.startCalibration()
  }, [])

  const recalibrate = useCallback(() => {
    trackerRef.current?.startCalibration()
  }, [])

  const clearCalibration = useCallback(async () => {
    await trackerRef.current?.clearCalibration()
    setGaze(null)
  }, [])

  const setFilterParams = useCallback((minCutoff: number, beta: number) => {
    trackerRef.current?.setFilterParams(minCutoff, beta)
  }, [])

  const setRidgeLambda = useCallback((lambda: number) => {
    trackerRef.current?.setRidgeLambda(lambda)
  }, [])

  return {
    videoRef,
    status,
    gaze,
    metrics,
    calibrationPoint,
    calibrationSamples,
    error,
    initialized,
    initTracker,
    startCalibration,
    recalibrate,
    clearCalibration,
    setFilterParams,
    setRidgeLambda,
    getLandmarks: () => trackerRef.current?.getLastLandmarkResult() ?? null,
    isCalibrated: () => trackerRef.current?.isCalibrated() ?? false,
  }
}
