# Eye Gaze Tracker

A browser-based eye gaze tracking app that estimates where you look on screen using only your laptop webcam. All processing runs locally in the browser — no server, no cloud, no data leaves your device.

## Features

- Real-time gaze tracking with a smooth on-screen dot
- 9-point interactive calibration
- Head-pose-aware feature extraction via MediaPipe Face Landmarker
- Polynomial ridge regression for screen mapping
- One Euro filter for low-jitter gaze output
- Calibration data saved in IndexedDB across sessions
- Debug panel with landmarks, FPS, features, and tuning sliders

## Quick Start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`). Allow camera access, then run calibration.

## Usage

1. Click **Allow camera & start**
2. Click **Start calibration**
3. Look at each pulsing dot until all 9 points are done
4. The green gaze dot follows your eyes in real time
5. Use **Recalibrate** anytime or **Clear data** to reset

## Browser Support

- Chrome / Edge (recommended)
- Firefox
- Safari (recent versions)

Camera access requires HTTPS or `localhost`.

## Architecture

```
Camera → Face Landmarker (Web Worker) → Feature Extractor → Gaze Model → One Euro Filter → UI
                                              ↑
                                    Calibration Manager
```

### Modules

| Folder | Role |
|--------|------|
| `camera/` | Webcam capture via getUserMedia |
| `vision/` | MediaPipe Face Landmarker in a Web Worker |
| `features/` | Iris offset, EAR, head pose features |
| `ml/` | Polynomial ridge regression |
| `calibration/` | 9-point sample collection |
| `tracking/` | Main loop, gaze model, smoothing |
| `storage/` | IndexedDB persistence |
| `ui/` | React components |

### Extension Points

- Swap `GazeModel` for ONNX/TF.js models
- Add `GazeEventEmitter` for fixation/dwell events
- Add heatmap visualization layer
- Add multi-monitor support via `MonitorAdapter`

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build
npm run test     # Run unit tests
```

## Accuracy

Webcam gaze without IR hardware typically achieves 3–8 cm error after calibration. Good for demos, UX research, and accessibility prototypes — not clinical eye tracking.

## Privacy

All video processing, machine learning, and inference happen in your browser. No images or calibration data are sent to any server.

## Future Roadmap

- Gaze heatmaps
- Dwell-based click interaction
- Blink detection events
- Multi-monitor support
- Accessibility integrations

## License

MIT
