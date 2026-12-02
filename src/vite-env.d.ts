/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL server perantara AI (Cloudflare Worker). Bukan rahasia — GROQ_API_KEY hanya ada di server. */
  readonly VITE_AI_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
