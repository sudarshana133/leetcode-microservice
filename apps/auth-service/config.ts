export default () => ({
  JWT_SECRET: process.env.JWT_SECRET!,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET!,
  DATABASE_URL: process.env.DATABASE_URL!,
  AUTH_SERVICE_HOST: process.env.AUTH_SERVICE_HOST!,
  AUTH_SERVICE_PORT: process.env.AUTH_SERVICE_PORT!,
  NODE_ENV: process.env.NODE_ENV!,
});
