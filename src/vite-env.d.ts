/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_MODE?: 'mock' | 'live';
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DEFAULT_BACKEND_TARGET?: 'auto' | 'cloud' | 'local';
  readonly VITE_AUTHOR_NAME?: string;
  readonly VITE_AUTHOR_GITHUB_URL?: string;
  readonly VITE_AUTHOR_LINKEDIN_URL?: string;
  readonly VITE_DEFAULT_ROLE_FOCUS?: string;
  readonly VITE_DEFAULT_DOCS_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
