export default () => ({
  DATABASE_URL: process.env.DATABASE_URL!,
  PROBLEM_SERVICE_HOST: process.env.PROBLEM_SERVICE_HOST!,
  PROBLEM_SERVICE_PORT: process.env.PROBLEM_SERVICE_PORT!,
  NODE_ENV: process.env.NODE_ENV!,
});
