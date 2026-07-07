import { useCallback, useState } from 'react'
import { useGazeTracker } from './hooks/useGazeTracker.ts'
import { PermissionGate } from './ui/PermissionGate.tsx'
import { Controls } from './ui/Controls.tsx'
import { GazeCursor } from './ui/GazeCursor.tsx'
import { CalibrationOverlay } from './ui/CalibrationOverlay.tsx'
import { DebugPanel } from './ui/DebugPanel.tsx'
import { SAMPLES_PER_POINT } from './calibration/calibrationPoints.ts'
import './index.css'

function App() {
  const {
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
    getLandmarks,
    isCalibrated,
  } = useGazeTracker()

  const [showDebug, setShowDebug] = useState(false)
  const [minCutoff, setMinCutoff] = useState(1.0)
  const [beta, setBeta] = useState(0.007)
  const [ridgeLambda, setRidgeLambdaState] = useState(0.01)
  const [starting, setStarting] = useState(false)

  const handleStart = useCallback(async () => {
    setStarting(true)
    await initTracker()
    setStarting(false)
  }, [initTracker])

  const handleFilterChange = useCallback((cutoff: number, b: number) => {
    setMinCutoff(cutoff)
    setBeta(b)
    setFilterParams(cutoff, b)
  }, [setFilterParams])

  const handleRidgeChange = useCallback((lambda: number) => {
    setRidgeLambdaState(lambda)
    setRidgeLambda(lambda)
  }, [setRidgeLambda])

  return (
    <div className="app">
      <video ref={videoRef} className="hidden-video" playsInline muted />

      {!initialized ? (
        <PermissionGate
          onStart={handleStart}
          error={error}
          loading={starting || status === 'loading'}
        />
      ) : (
        <>
          <Controls
            status={status}
            showDebug={showDebug}
            isCalibrated={isCalibrated()}
            onCalibrate={startCalibration}
            onRecalibrate={recalibrate}
            onClear={clearCalibration}
            onToggleDebug={() => setShowDebug((v) => !v)}
          />
          <main className="main-view">
            <GazeCursor
              gaze={gaze}
              visible={status === 'tracking' || status === 'no-face'}
            />
            <CalibrationOverlay
              active={status === 'calibrating'}
              pointIndex={calibrationPoint}
              sampleCount={calibrationSamples}
              totalSamples={SAMPLES_PER_POINT}
            />
            {status === 'no-face' && (
              <div className="no-face-banner">Face not detected</div>
            )}
          </main>
          <DebugPanel
            visible={showDebug}
            metrics={metrics}
            landmarks={getLandmarks()}
            videoRef={videoRef}
            minCutoff={minCutoff}
            beta={beta}
            ridgeLambda={ridgeLambda}
            onFilterChange={handleFilterChange}
            onRidgeChange={handleRidgeChange}
          />
        </>
      )}
    </div>
  )
}

export default App
