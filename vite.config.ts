import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const REQUIRED_BUILD_ENV_KEYS = [
  'VITE_API_MODE',
  'VITE_API_BASE_URL',
  'VITE_DEFAULT_BACKEND_TARGET',
  'VITE_AUTHOR_NAME',
  'VITE_AUTHOR_GITHUB_URL',
  'VITE_AUTHOR_LINKEDIN_URL',
  'VITE_DEFAULT_ROLE_FOCUS',
  'VITE_DEFAULT_DOCS_PATH',
] as const;

export default defineConfig(({ command, mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env };

  if (command === 'build') {
    const missing = REQUIRED_BUILD_ENV_KEYS.filter((key) => !env[key]?.trim());
    if (missing.length > 0) {
      throw new Error(
        `[vite build] Aborting build — missing required environment variables: ${missing.join(', ')}`,
      );
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api/v1/public/hiring/inquiries': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
        '/api': {
          target: 'http://127.0.0.1:8080',
          changeOrigin: true,
        },
      },
    },
    preview: {
      port: 4173,
      strictPort: true,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      include: ['src/**/*.test.{ts,tsx}'],
      env: {
        VITE_API_MODE: 'mock',
        VITE_API_BASE_URL: 'http://localhost:8080',
        VITE_DEFAULT_BACKEND_TARGET: 'auto',
        VITE_AUTHOR_NAME: 'Test Engineer',
        VITE_AUTHOR_GITHUB_URL: 'https://github.com',
        VITE_AUTHOR_LINKEDIN_URL: 'https://linkedin.com',
        VITE_DEFAULT_ROLE_FOCUS: 'Principal Software Engineer',
        VITE_DEFAULT_DOCS_PATH: '/docs/architecture/',
      },
    },
  };
});
