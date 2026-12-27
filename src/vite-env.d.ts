/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_MODE?: 'mock' | 'live';
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DEFAULT_BACKEND_TARGET?: 'auto' | 'cloud' | 'local';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
