import { useEffect, useState } from 'react'
import { useTheme } from '../theme/ThemeProvider'
import { branding } from '../config/branding'

export default function LoadingOverlay() {
  const [visible, setVisible] = useState(true)
  const { isDark } = useTheme()
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 2000)
    return () => clearTimeout(t)
  }, [])
  const logo = isDark ? (branding.iconDark ?? '/images/veltrona-logo-white-no-bg.png') : (branding.iconLight ?? '/images/veltrona-logo-black-no-bg.png')
  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-50 grid place-items-center transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      style={{ background: 'linear-gradient(180deg, var(--bgA) 0%, var(--bgB) 100%)' }}
    >
      <div className="flex flex-col items-center gap-3">
        <img src={logo} alt="" className="w-16 h-16 animate-heartbeat drop-shadow-xl" />
        <div className="text-sm opacity-80">Chargement...</div>
      </div>
    </div>
  )
}
