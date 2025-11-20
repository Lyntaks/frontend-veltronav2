import { branding } from '../config/branding'
import { useTheme } from '../theme/ThemeProvider'

type Props = {
  className?: string
  variant?: 'full' | 'icon'
  loading?: 'eager' | 'lazy'
}

export default function Logo({ className = '', variant = 'icon', loading = 'eager' }: Props) {
  const { isDark } = useTheme()
  const src = resolveLogoSrc(variant, isDark)
  const alt = branding.alt ?? 'Veltrona'

  if (src) {
    return <img src={src} alt={alt} className={className} loading={loading} decoding="async" />
  }

  // Fallback inline SVG (theme-agnostic)
  return (
    <svg viewBox="0 0 80 80" className={className} xmlns="http://www.w3.org/2000/svg" aria-label={alt} role="img">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand)" />
          <stop offset="100%" stopColor="#ff7a18" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill="url(#g)" />
      <path d="M24 52 L40 20 L56 52" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
    </svg>
  )
}

function resolveLogoSrc(variant: 'full' | 'icon', dark: boolean): string | undefined {
  if (variant === 'full') return dark ? branding.logoDark : branding.logoLight
  return dark ? branding.iconDark : branding.iconLight
}
