import type { AppStatus } from '../types/index.ts'

interface ControlsProps {
  status: AppStatus
  showDebug: boolean
  isCalibrated: boolean
  onCalibrate: () => void
  onRecalibrate: () => void
  onClear: () => void
  onToggleDebug: () => void
}

export function Controls({
  status,
  showDebug,
  isCalibrated,
  onCalibrate,
  onRecalibrate,
  onClear,
  onToggleDebug,
}: ControlsProps) {
  const statusLabel =
    status === 'calibrating' ? 'Calibrating' :
    status === 'tracking' ? 'Tracking' :
    status === 'no-face' ? 'No face' :
    status === 'loading' ? 'Loading...' :
    status === 'error' ? 'Error' :
    'Ready'

  return (
    <div className="controls">
      <span className={`status-badge status-${status}`}>{statusLabel}</span>
      {!isCalibrated && status !== 'calibrating' && status !== 'loading' && (
        <button type="button" onClick={onCalibrate}>Start calibration</button>
      )}
      {isCalibrated && status !== 'calibrating' && (
        <button type="button" onClick={onRecalibrate}>Recalibrate</button>
      )}
      {isCalibrated && (
        <button type="button" className="btn-secondary" onClick={onClear}>Clear data</button>
      )}
      <button type="button" className="btn-secondary" onClick={onToggleDebug}>
        {showDebug ? 'Hide debug' : 'Debug'}
      </button>
    </div>
  )
}
