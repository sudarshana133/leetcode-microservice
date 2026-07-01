export const redisKeys = {
  // Store the leaderboard for a contest. Sorted set with userId as member and score as score.
  contestLeaderboard: (contestId: string) => `contest:leaderboard:${contestId}`,
  // Store the best score for a user for a specific problem in a contest. Key format: contest:best:{contestId}:{userId}:{problemId}
  contestBestProblemScore: (
    contestId: string,
    problemId: string,
    userId: string,
  ) => `contest:best:${contestId}:${userId}:${problemId}`,
};
