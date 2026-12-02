import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        globals: true,
        include: ["tests/**/*.test.js"],
        // the in memory database can take a while to start the first time
        hookTimeout: 120000,
        testTimeout: 20000,
        coverage: {
            provider: "v8",
            reporter: ["text", "html"],
            // logic files must stay at 80 percent coverage or the coverage run fails
            include: ["domain/**/*.js", "services/**/*.js", "security/**/*.js", "rules/**/*.js"],
            thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 }
        }
    }
});
