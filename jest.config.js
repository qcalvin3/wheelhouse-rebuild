import { createDefaultPreset } from "ts-jest";

// Type-check the tests as they run, so a type mistake fails npm test
const tsJestTransformCfg = createDefaultPreset({
  tsconfig: { isolatedModules: false, esModuleInterop: true },
}).transform;

/** @type {import("jest").Config} **/
export default {
  // Our code touches the page, and Jest runs in plain Node by default
  testEnvironment: "jsdom",
  transform: {
    ...tsJestTransformCfg,
  },
  // Some modules look up page elements as soon as they are imported
  setupFiles: ["<rootDir>/test/load-page.cjs"],
  // Jest can't read images; Vite turns them into file names, so a stub is enough
  moduleNameMapper: {
    "\\.(webp|png|jpe?g|svg)$": "<rootDir>/test/file-stub.cjs",
  },
};
