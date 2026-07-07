import { describe, expect, it } from 'vitest'
import { expandPolynomialFeatures } from '../ml/PolynomialFeatures.ts'
import { RidgeRegression, computeRmse } from '../ml/RidgeRegression.ts'
import { OneEuroFilter } from '../tracking/OneEuroFilter.ts'
import { CALIBRATION_POINTS } from '../calibration/calibrationPoints.ts'

describe('PolynomialFeatures', () => {
  it('adds bias term for degree 1', () => {
    const result = expandPolynomialFeatures([2, 3], 1)
    expect(result).toEqual([1, 2, 3])
  })

  it('adds squared terms for degree 2', () => {
    const result = expandPolynomialFeatures([2, 3], 2)
    expect(result[0]).toBe(1)
    expect(result).toContain(4)
    expect(result).toContain(9)
    expect(result).toContain(6)
  })
})

describe('RidgeRegression', () => {
  it('fits a simple linear relationship', () => {
    const model = new RidgeRegression(1, 0.001)
    const features = [[1], [2], [3], [4], [5]]
    const targets = [2, 4, 6, 8, 10]
    model.train(features, targets)
    expect(model.predict([6])).toBeCloseTo(12, 0)
  })

  it('computes RMSE correctly', () => {
    const rmse = computeRmse([1, 2, 3], [1, 2, 3])
    expect(rmse).toBe(0)
    const rmse2 = computeRmse([1, 3], [1, 1])
    expect(rmse2).toBeCloseTo(Math.sqrt(2), 5)
  })
})

describe('OneEuroFilter', () => {
  it('returns first value unchanged', () => {
    const filter = new OneEuroFilter()
    expect(filter.filter(100, 0)).toBe(100)
  })

  it('smooths noisy values', () => {
    const filter = new OneEuroFilter(1.0, 0.007)
    let value = filter.filter(100, 0)
    value = filter.filter(110, 16)
    value = filter.filter(105, 32)
    expect(value).toBeGreaterThan(100)
    expect(value).toBeLessThan(110)
  })
})

describe('CalibrationPoints', () => {
  it('has 9 points in a 3x3 grid', () => {
    expect(CALIBRATION_POINTS).toHaveLength(9)
    expect(CALIBRATION_POINTS[0].normalizedX).toBe(0.1)
    expect(CALIBRATION_POINTS[4].normalizedX).toBe(0.5)
    expect(CALIBRATION_POINTS[8].normalizedY).toBe(0.9)
  })
})
