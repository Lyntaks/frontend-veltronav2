export default function Icon({ name, className = 'w-4 h-4' }: { name: 'github' | 'sun' | 'moon' | 'react' | 'typescript' | 'tailwind' | 'vite' | 'node' | 'vercel' | 'netlify' | 'crown' | 'shield' | 'star' | 'code' | 'brush' | 'briefcase' | 'coins' | 'megaphone' | 'server' | 'check' | 'headset' | 'book' | 'eye-off' | 'wrench' | 'info' | 'chevron-up' | 'chevron-down' | 'video' | 'handshake' | 'users'; className?: string }) {
  if (name === 'github') {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden>
        <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.19 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
      </svg>
    )
  }
  if (name === 'sun') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
        <path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.8 1.42-1.42zm10.48 14.32l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM12 4V1h-0v3h0zm0 19v-3h0v3h0zM4 12H1v0h3v0zm19 0h-3v0h3v0zM6.76 19.16l-1.42 1.42-1.79-1.8 1.41-1.41 1.8 1.79zM19.16 6.76l1.8-1.79-1.41-1.41-1.79 1.8 1.4 1.4zM12 6a6 6 0 110 12A6 6 0 0112 6z" />
      </svg>
    )
  }
  if (name === 'moon') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
        <path d="M20.742 13.045A8 8 0 1111 3.258 9 9 0 1020.742 13.045z" />
      </svg>
    )
  }
  if (name === 'react') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <circle cx="12" cy="12" r="2" fill="currentColor"/>
        <ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(60 12 12)"/>
        <ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(-60 12 12)"/>
        <ellipse cx="12" cy="12" rx="11" ry="4.5"/>
      </svg>
    )
  }
  if (name === 'typescript') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden>
        <rect width="24" height="24" rx="4" fill="currentColor" opacity=".1" />
        <text x="6" y="16" fontSize="10" fontFamily="monospace" fill="currentColor">TS</text>
      </svg>
    )
  }
  if (name === 'tailwind') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M12 6c-3 0-4 2-5 3 1-1 2-1 3 0 1 1 2 1 3 0 1-1 2-3 4-3 3 0 4 2 5 3-1-1-2-1-3 0-1 1-2 1-3 0-1-1-2-3-4-3Zm-6 6c-3 0-4 2-5 3 1-1 2-1 3 0 1 1 2 1 3 0 1-1 2-3 4-3 3 0 4 2 5 3-1-1-2-1-3 0-1 1-2 1-3 0-1-1-2-3-4-3Z" />
      </svg>
    )
  }
  if (name === 'vite') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M12 3l9 4-9 14L3 7l9-4Z"/>
      </svg>
    )
  }
  if (name === 'node') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M12 2l8 4v12l-8 4-8-4V6l8-4Z"/>
      </svg>
    )
  }
  if (name === 'vercel') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M12 4l9 16H3l9-16Z" />
      </svg>
    )
  }
  if (name === 'netlify') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M12 2l10 10-10 10L2 12 12 2Z" />
        <path d="M2 12h20M12 2v20" opacity=".4" />
      </svg>
    )
  }
  if (name === 'crown') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M3 9l4 3 5-7 5 7 4-3v10H3V9z" />
      </svg>
    )
  }
  if (name === 'shield') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" />
      </svg>
    )
  }
  if (name === 'star') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.88L18.18 22 12 18.56 5.82 22 7 14.15l-5-4.88 6.91-1.01L12 2z"/>
      </svg>
    )
  }
  if (name === 'code') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M9 18L3 12l6-6"/>
        <path d="M15 6l6 6-6 6"/>
      </svg>
    )
  }
  if (name === 'brush') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M7 16c-1.66 0-3 1.34-3 3 0 1.1-.9 2-2 2h8c0-2.21-1.79-4-4-4zm13.71-9.29l-3.42-3.42a1 1 0 0 0-1.41 0L6 13.17V17h3.83l9.88-9.88a1 1 0 0 0 0-1.41z"/>
      </svg>
    )
  }
  if (name === 'briefcase') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M10 4h4a2 2 0 012 2v2h4a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2v-8a2 2 0 012-2h4V6a2 2 0 012-2zm0 4h4V6h-4v2z" />
      </svg>
    )
  }
  if (name === 'coins') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <ellipse cx="12" cy="6" rx="8" ry="3"/>
        <path d="M4 10c0 1.66 3.58 3 8 3s8-1.34 8-3v6c0 1.66-3.58 3-8 3s-8-1.34-8-3v-6z"/>
      </svg>
    )
  }
  if (name === 'megaphone') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M3 10v4a2 2 0 002 2h2l7 4V4L7 8H5a2 2 0 00-2 2z"/>
      </svg>
    )
  }
  if (name === 'server') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <rect x="3" y="4" width="18" height="6" rx="2"/>
        <rect x="3" y="14" width="18" height="6" rx="2"/>
        <circle cx="7" cy="7" r="1"/><circle cx="7" cy="17" r="1"/>
      </svg>
    )
  }
  if (name === 'check') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M20 6L9 17l-5-5"/>
      </svg>
    )
  }
  if (name === 'headset') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M12 3a9 9 0 00-9 9v6a3 3 0 003 3h2v-7H5a7 7 0 0114 0h-3v7h2a3 3 0 003-3v-6a9 9 0 00-9-9z"/>
      </svg>
    )
  }
  if (name === 'book') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4V4z"/>
      </svg>
    )
  }
  if (name === 'eye-off') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M2 2l20 20" />
        <path d="M3 12s4-7 9-7 9 7 9 7-4 7-9 7-9-7-9-7z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }
  if (name === 'wrench') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M22 12.34l-6.06-1.01 2.83-2.83a5 5 0 10-7.07 7.07l2.83-2.83L13.66 22 22 12.34z"/>
      </svg>
    )
  }
  if (name === 'info') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <circle cx="12" cy="12" r="10" opacity=".15"/>
        <path d="M11 10h2v7h-2zM11 7h2v2h-2z"/>
      </svg>
    )
  }
  if (name === 'chevron-up') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="m18 15-6-6-6 6"/>
      </svg>
    )
  }
  if (name === 'chevron-down') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="m6 9 6 6 6-6"/>
      </svg>
    )
  }
  if (name === 'video') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M17 10.5V7a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h12a1 1 0 001-1v-3.5l4 4v-11l-4 4z"/>
      </svg>
    )
  }
  if (name === 'handshake') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M11 14h3a2 2 0 012 2v1a2 2 0 01-2 2h-2M16 14h-2a2 2 0 00-2 2v1a2 2 0 002 2h2M7 10h2a2 2 0 012 2v1a2 2 0 01-2 2H7M7 10H5a2 2 0 00-2 2v1a2 2 0 002 2h2"/>
      </svg>
    )
  }
  if (name === 'users') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
      </svg>
    )
  }
  return null
}
