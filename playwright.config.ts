import { defineConfig } from '@playwright/test'
export default defineConfig({
  testMatch: '**/*.e2e.ts',
  use: { channel: 'chrome', baseURL: 'http://127.0.0.1:3190' },
  webServer: {
    command: 'npm start -- -H 127.0.0.1 -p 3190',
    url: 'http://127.0.0.1:3190',
    reuseExistingServer: false,
  },
  workers: 2,
})
