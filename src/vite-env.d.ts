/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_MODE?: 'mock' | 'live';
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DEFAULT_BACKEND_TARGET?: 'auto' | 'cloud' | 'local';
  readonly VITE_SITE_URL?: string;
  readonly VITE_AUTHOR_NAME?: string;
  readonly VITE_FIRST_NAME?: string;
  readonly VITE_LAST_NAME?: string;
  readonly VITE_GITHUB_HANDLE?: string;
  readonly VITE_TWITTER_HANDLE?: string;
  readonly VITE_AUTHOR_GITHUB_URL?: string;
  readonly VITE_AUTHOR_LINKEDIN_URL?: string;
  readonly VITE_DEFAULT_ROLE_FOCUS?: string;
  readonly VITE_DEFAULT_DOCS_PATH?: string;
  readonly VITE_DEFAULT_DOCS_URL?: string;
  readonly VITE_AVATAR_URL?: string;
  readonly VITE_UNIVERSITY_NAME?: string;
  readonly VITE_LOCATION_CITY?: string;
  readonly VITE_LOCATION_COUNTRY?: string;
  readonly VITE_EXPERIENCE_YEARS?: string;
  readonly VITE_EDUCATION_BADGE?: string;
  readonly VITE_PUBLIC_REPOS_BADGE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
