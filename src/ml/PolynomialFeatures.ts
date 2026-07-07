export function expandPolynomialFeatures(
  features: number[],
  degree: number,
): number[] {
  if (degree <= 1) {
    return [1, ...features]
  }

  const expanded: number[] = [1, ...features]

  for (let i = 0; i < features.length; i++) {
    for (let j = i; j < features.length; j++) {
      expanded.push(features[i] * features[j])
    }
  }

  return expanded
}

export function expandBatch(featuresBatch: number[][], degree: number): number[][] {
  return featuresBatch.map((features) => expandPolynomialFeatures(features, degree))
}
