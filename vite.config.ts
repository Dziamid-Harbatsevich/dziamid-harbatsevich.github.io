import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const REQUIRED_BUILD_ENV_KEYS = [
  'VITE_API_MODE',
  'VITE_API_BASE_URL',
  'VITE_DEFAULT_BACKEND_TARGET',
  'VITE_SITE_URL',
  'VITE_AUTHOR_NAME',
  'VITE_FIRST_NAME',
  'VITE_LAST_NAME',
  'VITE_GITHUB_HANDLE',
  'VITE_TWITTER_HANDLE',
  'VITE_AUTHOR_GITHUB_URL',
  'VITE_AUTHOR_LINKEDIN_URL',
  'VITE_DEFAULT_ROLE_FOCUS',
  'VITE_DEFAULT_DOCS_PATH',
  'VITE_DEFAULT_DOCS_URL',
  'VITE_AVATAR_URL',
  'VITE_UNIVERSITY_NAME',
  'VITE_LOCATION_CITY',
  'VITE_LOCATION_COUNTRY',
  'VITE_EXPERIENCE_YEARS',
  'VITE_EDUCATION_BADGE',
  'VITE_PUBLIC_REPOS_BADGE',
] as const;

function interpolateEnvTokens(content: string, env: Record<string, string | undefined>): string {
  return content.replace(/%(VITE_[A-Z0-9_]+)%/g, (_, key: string) => {
    const val = env[key]?.trim();
    if (!val) {
      throw new Error(`[vite] Unresolved template token %${key}%`);
    }
    return val;
  });
}

function strictEnvAndLlmsPlugin(env: Record<string, string | undefined>): Plugin {
  return {
    name: 'strict-env-and-llms',
    transformIndexHtml(html) {
      return interpolateEnvTokens(html, env);
    },
    closeBundle() {
      for (const relPath of ['llms.txt', 'robots.txt', 'sitemap.xml', 'og-preview.svg']) {
        const target = path.resolve(process.cwd(), 'dist', relPath);
        if (fs.existsSync(target)) {
          const raw = fs.readFileSync(target, 'utf-8');
          fs.writeFileSync(target, interpolateEnvTokens(raw, env), 'utf-8');
        }
      }
    },
  };
}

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
    plugins: [react(), tailwindcss(), strictEnvAndLlmsPlugin(env)],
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
        VITE_SITE_URL: 'https://github.io',
        VITE_AUTHOR_NAME: 'Test Engineer',
        VITE_FIRST_NAME: 'Test',
        VITE_LAST_NAME: 'Engineer',
        VITE_GITHUB_HANDLE: 'test-engineer',
        VITE_TWITTER_HANDLE: '@test_engineer',
        VITE_AUTHOR_GITHUB_URL: 'https://github.com',
        VITE_AUTHOR_LINKEDIN_URL: 'https://linkedin.com',
        VITE_DEFAULT_ROLE_FOCUS: 'Principal Software Engineer',
        VITE_DEFAULT_DOCS_PATH: '/docs/architecture',
        VITE_DEFAULT_DOCS_URL: 'https://github.io',
        VITE_AVATAR_URL: 'https://githubusercontent.com',
        VITE_UNIVERSITY_NAME: 'Test Technical University',
        VITE_LOCATION_CITY: 'Remote',
        VITE_LOCATION_COUNTRY: 'US',
        VITE_EXPERIENCE_YEARS: '15+ Years',
        VITE_EDUCATION_BADGE: 'Engineering Degree',
        VITE_PUBLIC_REPOS_BADGE: '80+ Public Repos',
      },
    },
  };
});
