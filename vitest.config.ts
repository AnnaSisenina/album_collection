import { defineConfig } from "vitest/config.js";

export default defineConfig({
  test: {
    reporters: ["verbose", "junit"],
    outputFile: { junit: "./api-test-results.xml" },
  },
});
