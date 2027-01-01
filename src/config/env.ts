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

const authorName = requireEnv('VITE_AUTHOR_NAME');
const [firstName = authorName, ...restName] = authorName.split(/\s+/);
const lastName = restName.join(' ');
const authorGithubUrl = requireEnv('VITE_AUTHOR_GITHUB_URL').replace(/\/+$/, '');
const githubHandle = authorGithubUrl.split('/').filter(Boolean).pop() ?? '';
const siteUrl = requireEnv('VITE_SITE_URL').replace(/\/+$/, '');

const defaultDocsPathRaw = requireEnv('VITE_DEFAULT_DOCS_PATH');
const defaultDocsPath = defaultDocsPathRaw.startsWith('/')
  ? defaultDocsPathRaw
  : `/${defaultDocsPathRaw}`;

export const APP_ENV = {
  apiMode: rawMode as 'live' | 'mock',
  apiBaseUrl: requireEnv('VITE_API_BASE_URL').replace(/\/+$/, ''),
  siteUrl,
  authorName,
  firstName,
  lastName,
  authorGithubUrl,
  githubHandle,
  githubDisplay: 'https://github.com/' + githubHandle,
  authorLinkedinUrl: requireEnv('VITE_AUTHOR_LINKEDIN_URL').replace(/\/+$/, ''),
  defaultRoleFocus: requireEnv('VITE_DEFAULT_ROLE_FOCUS'),
  defaultDocsPath,
  defaultDocsUrl: `${siteUrl}${defaultDocsPath}`,
  experienceYears: requireEnv('VITE_EXPERIENCE_YEARS'),
  educationBadge: requireEnv('VITE_EDUCATION_BADGE'),
  publicReposBadge: requireEnv('VITE_PUBLIC_REPOS_BADGE'),
} as const;
