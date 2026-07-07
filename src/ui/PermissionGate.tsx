interface PermissionGateProps {
  onStart: () => void
  error: string | null
  loading: boolean
}

export function PermissionGate({ onStart, error, loading }: PermissionGateProps) {
  return (
    <div className="permission-gate">
      <div className="permission-card">
        <h1>Eye Gaze Tracker</h1>
        <p>
          This app uses your webcam to track where you look on screen.
          All processing runs locally in your browser. No data is sent to any server.
        </p>
        {error && <p className="error-text">{error}</p>}
        <button type="button" onClick={onStart} disabled={loading}>
          {loading ? 'Starting camera...' : 'Allow camera & start'}
        </button>
      </div>
    </div>
  )
}
