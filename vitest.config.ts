import "dotenv/config";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    fileParallelism: false,
    env: { DATABASE_URL: process.env.DATABASE_URL_TEST! },
  },
});
