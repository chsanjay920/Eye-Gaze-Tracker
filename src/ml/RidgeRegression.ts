import { expandPolynomialFeatures } from './PolynomialFeatures.ts'

export class RidgeRegression {
  private weights: number[] = []
  private degree = 2
  private lambda = 0.01

  constructor(degree = 2, lambda = 0.01) {
    this.degree = degree
    this.lambda = lambda
  }

  getWeights(): number[] {
    return [...this.weights]
  }

  setWeights(weights: number[]): void {
    this.weights = [...weights]
  }

  getDegree(): number {
    return this.degree
  }

  getLambda(): number {
    return this.lambda
  }

  setLambda(lambda: number): void {
    this.lambda = lambda
  }

  train(features: number[][], targets: number[]): void {
    if (features.length === 0) return

    const X = features.map((row) => expandPolynomialFeatures(row, this.degree))
    const n = X.length
    const m = X[0].length

    const xtx = Array.from({ length: m }, () => new Array<number>(m).fill(0))
    const xty = new Array<number>(m).fill(0)

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        xty[j] += X[i][j] * targets[i]
        for (let k = 0; k < m; k++) {
          xtx[j][k] += X[i][j] * X[i][k]
        }
      }
    }

    for (let i = 0; i < m; i++) {
      xtx[i][i] += this.lambda
    }

    this.weights = solveLinearSystem(xtx, xty)
  }

  predict(features: number[]): number {
    if (this.weights.length === 0) return 0
    const expanded = expandPolynomialFeatures(features, this.degree)
    let sum = 0
    for (let i = 0; i < expanded.length; i++) {
      sum += expanded[i] * (this.weights[i] ?? 0)
    }
    return sum
  }

  isTrained(): boolean {
    return this.weights.length > 0
  }
}

function solveLinearSystem(matrix: number[][], vector: number[]): number[] {
  const n = matrix.length
  const a = matrix.map((row) => [...row])
  const b = [...vector]

  for (let col = 0; col < n; col++) {
    let maxRow = col
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(a[row][col]) > Math.abs(a[maxRow][col])) {
        maxRow = row
      }
    }

    ;[a[col], a[maxRow]] = [a[maxRow], a[col]]
    ;[b[col], b[maxRow]] = [b[maxRow], b[col]]

    const pivot = a[col][col] || 1e-10
    for (let row = col + 1; row < n; row++) {
      const factor = a[row][col] / pivot
      for (let k = col; k < n; k++) {
        a[row][k] -= factor * a[col][k]
      }
      b[row] -= factor * b[col]
    }
  }

  const x = new Array<number>(n).fill(0)
  for (let row = n - 1; row >= 0; row--) {
    let sum = b[row]
    for (let col = row + 1; col < n; col++) {
      sum -= a[row][col] * x[col]
    }
    x[row] = sum / (a[row][row] || 1e-10)
  }

  return x
}

export function computeRmse(predictions: number[], targets: number[]): number {
  if (predictions.length === 0) return 0
  let sum = 0
  for (let i = 0; i < predictions.length; i++) {
    const diff = predictions[i] - targets[i]
    sum += diff * diff
  }
  return Math.sqrt(sum / predictions.length)
}
