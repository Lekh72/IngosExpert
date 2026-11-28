import { useEffect, useState } from 'react'

export function useTelegram() {
  const [initData, setInitData] = useState(window.Telegram?.WebApp?.initData ?? '')

  useEffect(() => {
    const app = window.Telegram?.WebApp
    app?.ready()
    app?.expand()
    setInitData(app?.initData ?? '')
  }, [])

  return {
    initData,
    openLink(url: string) {
      const app = window.Telegram?.WebApp
      if (app?.openLink) app.openLink(url)
      else window.open(url, '_blank', 'noopener')
    },
  }
}
