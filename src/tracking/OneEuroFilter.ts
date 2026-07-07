export class OneEuroFilter {
  private minCutoff: number
  private beta: number
  private dCutoff: number
  private xPrev: number | null = null
  private dxPrev = 0
  private tPrev: number | null = null

  constructor(minCutoff = 1.0, beta = 0.007, dCutoff = 1.0) {
    this.minCutoff = minCutoff
    this.beta = beta
    this.dCutoff = dCutoff
  }

  setParams(minCutoff: number, beta: number): void {
    this.minCutoff = minCutoff
    this.beta = beta
  }

  filter(value: number, timestamp: number): number {
    if (this.xPrev === null || this.tPrev === null) {
      this.xPrev = value
      this.tPrev = timestamp
      return value
    }

    const dt = Math.max((timestamp - this.tPrev) / 1000, 1 / 120)
    const dx = (value - this.xPrev) / dt
    const edx = this.smooth(dx, this.dxPrev, this.alpha(dt, this.dCutoff))
    const cutoff = this.minCutoff + this.beta * Math.abs(edx)
    const filtered = this.smooth(value, this.xPrev, this.alpha(dt, cutoff))

    this.xPrev = filtered
    this.dxPrev = edx
    this.tPrev = timestamp
    return filtered
  }

  reset(): void {
    this.xPrev = null
    this.dxPrev = 0
    this.tPrev = null
  }

  private alpha(dt: number, cutoff: number): number {
    const tau = 1 / (2 * Math.PI * cutoff)
    return 1 / (1 + tau / dt)
  }

  private smooth(value: number, prev: number, alpha: number): number {
    return alpha * value + (1 - alpha) * prev
  }
}

export class GazeFilter {
  private filterX: OneEuroFilter
  private filterY: OneEuroFilter

  constructor(minCutoff = 1.0, beta = 0.007) {
    this.filterX = new OneEuroFilter(minCutoff, beta)
    this.filterY = new OneEuroFilter(minCutoff, beta)
  }

  setParams(minCutoff: number, beta: number): void {
    this.filterX.setParams(minCutoff, beta)
    this.filterY.setParams(minCutoff, beta)
  }

  filter(x: number, y: number, timestamp: number): { x: number; y: number } {
    return {
      x: this.filterX.filter(x, timestamp),
      y: this.filterY.filter(y, timestamp),
    }
  }

  reset(): void {
    this.filterX.reset()
    this.filterY.reset()
  }
}
