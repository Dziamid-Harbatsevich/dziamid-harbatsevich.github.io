function requireEnv(key: keyof ImportMetaEnv): string {
  const raw = import.meta.env[key];
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) {
    throw new Error(`[config] Missing required environment variable: ${String(key)}`);
  }
  return value;
}

const rawMode = requireEnv('VITE_API_MODE');
if (rawMode !== 'live' && rawMode !== 'mock') {
  throw new Error(`[config] Invalid VITE_API_MODE="${rawMode}". Expected "live" or "mock".`);
}

export const APP_ENV = {
  apiMode: rawMode as 'live' | 'mock',
  apiBaseUrl: requireEnv('VITE_API_BASE_URL').replace(/\/+$/, ''),
  authorName: requireEnv('VITE_AUTHOR_NAME'),
  authorGithubUrl: requireEnv('VITE_AUTHOR_GITHUB_URL').replace(/\/+$/, ''),
  authorLinkedinUrl: requireEnv('VITE_AUTHOR_LINKEDIN_URL').replace(/\/+$/, ''),
  defaultRoleFocus: requireEnv('VITE_DEFAULT_ROLE_FOCUS'),
  defaultDocsPath: requireEnv('VITE_DEFAULT_DOCS_PATH'),
} as const;
