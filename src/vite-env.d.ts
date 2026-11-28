/// <reference types="vite/client" />

interface TelegramWebApp {
  ready: () => void
  expand: () => void
  initData: string
  openLink: (url: string) => void
}

interface Window {
  Telegram?: { WebApp?: TelegramWebApp }
}

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  readonly VITE_DEV_INIT_DATA?: string
}

declare module '*.module.css' {
  const classes: Record<string, string>
  export default classes
}
