export class CameraService {
  private stream: MediaStream | null = null
  private video: HTMLVideoElement | null = null

  async start(videoElement: HTMLVideoElement): Promise<void> {
    this.video = videoElement
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: 'user',
      },
      audio: false,
    })

    videoElement.srcObject = this.stream
    videoElement.playsInline = true
    videoElement.muted = true

    await new Promise<void>((resolve, reject) => {
      videoElement.onloadedmetadata = () => {
        videoElement.play().then(resolve).catch(reject)
      }
      videoElement.onerror = () => reject(new Error('Failed to load video stream'))
    })
  }

  getVideoElement(): HTMLVideoElement | null {
    return this.video
  }

  isActive(): boolean {
    return this.stream !== null && this.video !== null && !this.video.paused
  }

  async captureFrame(): Promise<ImageBitmap | null> {
    if (!this.video || this.video.readyState < 2) return null
    return createImageBitmap(this.video)
  }

  stop(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop()
      }
      this.stream = null
    }
    if (this.video) {
      this.video.srcObject = null
      this.video = null
    }
  }
}
