// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Do NOT put 'use: { browserName: ... }' here if you want to control it via Hooks
  reporter: [['list']], 
  use: {
    // Keep settings, but don't let it auto-launch
    screenshot: 'off', // We will handle this in Utility.ts instead
    video: 'off',      // We will handle this in Utility.ts instead
  },
});