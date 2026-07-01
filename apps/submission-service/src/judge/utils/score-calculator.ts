export function calculateScore(
  totalTests: number,
  passedTests: number,
  points: number,
) {
  return Math.round((points / totalTests) * passedTests);
}
