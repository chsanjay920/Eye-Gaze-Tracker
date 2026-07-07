import {
  CHIN,
  LEFT_CHEEK,
  LEFT_EAR_INDICES,
  LEFT_EYE_BOTTOM,
  LEFT_EYE_INNER,
  LEFT_EYE_OUTER,
  LEFT_EYE_TOP,
  LEFT_IRIS_CENTER,
  NOSE_TIP,
  RIGHT_CHEEK,
  RIGHT_EAR_INDICES,
  RIGHT_EYE_BOTTOM,
  RIGHT_EYE_INNER,
  RIGHT_EYE_OUTER,
  RIGHT_EYE_TOP,
  RIGHT_IRIS_CENTER,
} from './landmarks.ts'
import { distance2D, extractHeadPose } from './headPose.ts'
import type { ExtractedFeatures, LandmarkResult } from '../types/index.ts'

const BLINK_EAR_THRESHOLD = 0.18
const STABILITY_THRESHOLD = 0.015

let previousVector: number[] | null = null

export function resetFeatureStability(): void {
  previousVector = null
}

function eyeAspectRatio(landmarks: { x: number; y: number }[], indices: readonly number[]): number {
  const p1 = landmarks[indices[1]]
  const p2 = landmarks[indices[5]]
  const p3 = landmarks[indices[2]]
  const p4 = landmarks[indices[4]]
  const p5 = landmarks[indices[0]]
  const p6 = landmarks[indices[3]]

  const vertical = distance2D(p1, p2) + distance2D(p3, p4)
  const horizontal = distance2D(p5, p6) * 2
  return horizontal > 0 ? vertical / horizontal : 0
}

function irisOffsetInEye(
  iris: { x: number; y: number },
  inner: { x: number; y: number },
  outer: { x: number; y: number },
  top: { x: number; y: number },
  bottom: { x: number; y: number },
): { x: number; y: number } {
  const minX = Math.min(inner.x, outer.x)
  const maxX = Math.max(inner.x, outer.x)
  const minY = Math.min(top.y, bottom.y)
  const maxY = Math.max(top.y, bottom.y)
  const width = maxX - minX || 1
  const height = maxY - minY || 1
  return {
    x: (iris.x - minX) / width,
    y: (iris.y - minY) / height,
  }
}

export function extractFeatures(result: LandmarkResult): ExtractedFeatures | null {
  if (!result.faceDetected || result.landmarks.length < 478) {
    return null
  }

  const lm = result.landmarks
  const leftIris = lm[LEFT_IRIS_CENTER]
  const rightIris = lm[RIGHT_IRIS_CENTER]
  const leftInner = lm[LEFT_EYE_INNER]
  const leftOuter = lm[LEFT_EYE_OUTER]
  const rightInner = lm[RIGHT_EYE_INNER]
  const rightOuter = lm[RIGHT_EYE_OUTER]
  const leftTop = lm[LEFT_EYE_TOP]
  const leftBottom = lm[LEFT_EYE_BOTTOM]
  const rightTop = lm[RIGHT_EYE_TOP]
  const rightBottom = lm[RIGHT_EYE_BOTTOM]

  const faceWidth = distance2D(lm[LEFT_CHEEK], lm[RIGHT_CHEEK]) || 1
  const leftOffset = irisOffsetInEye(leftIris, leftInner, leftOuter, leftTop, leftBottom)
  const rightOffset = irisOffsetInEye(rightIris, rightInner, rightOuter, rightTop, rightBottom)

  const leftEar = eyeAspectRatio(lm, LEFT_EAR_INDICES)
  const rightEar = eyeAspectRatio(lm, RIGHT_EAR_INDICES)
  const isBlinking = leftEar < BLINK_EAR_THRESHOLD || rightEar < BLINK_EAR_THRESHOLD

  const pose = extractHeadPose(result.transformationMatrix)
  const ipd = distance2D(leftIris, rightIris) / faceWidth
  const noseChinOffset = (lm[CHIN].y - lm[NOSE_TIP].y) / faceWidth

  const eyeCenterDelta = {
    x: ((leftInner.x + leftOuter.x) / 2 - (rightInner.x + rightOuter.x) / 2) / faceWidth,
    y: ((leftInner.y + leftOuter.y) / 2 - (rightInner.y + rightOuter.y) / 2) / faceWidth,
  }

  const vector = [
    leftOffset.x,
    leftOffset.y,
    rightOffset.x,
    rightOffset.y,
    leftEar,
    rightEar,
    pose.pitch,
    pose.yaw,
    pose.roll,
    pose.tx,
    pose.ty,
    pose.tz,
    ipd,
    noseChinOffset,
    eyeCenterDelta.x,
    eyeCenterDelta.y,
  ]

  let isStable = true
  if (previousVector) {
    let delta = 0
    for (let i = 0; i < vector.length; i++) {
      delta += Math.abs(vector[i] - previousVector[i])
    }
    isStable = delta / vector.length < STABILITY_THRESHOLD
  }
  previousVector = [...vector]

  return {
    vector,
    ear: { left: leftEar, right: rightEar },
    faceWidth,
    isBlinking,
    isStable,
  }
}
