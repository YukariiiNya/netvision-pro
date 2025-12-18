/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ZABBIX_URL: string
  readonly VITE_ZABBIX_USERNAME: string
  readonly VITE_ZABBIX_PASSWORD: string
  readonly GEMINI_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
