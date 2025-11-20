import { useEffect, useMemo, useState } from 'react'
import { store } from '../lib/store'

export default function TrustedMarquee() {
  const [items, setItems] = useState(() => store.getTrust())
  useEffect(() => {
    const upd = () => setItems(store.getTrust())
    window.addEventListener('app_trust_updated', upd)
    window.addEventListener('storage', upd)
    return () => { window.removeEventListener('app_trust_updated', upd); window.removeEventListener('storage', upd) }
  }, [])
  const list = useMemo(() => (items ?? []).filter(x => x && x.logo), [items])
  if (list.length === 0) return null
  return (
    <div className="relative overflow-hidden rounded-xl card p-4">
      <div className="marquee flex items-center gap-10">
        {[...list, ...list].map((it, i) => (
          <div key={i} className="shrink-0 opacity-80 hover:opacity-100 transition-opacity" aria-label={it.name} title={it.name}>
            <img src={it.logo} alt={it.name} className="h-8 sm:h-10 w-auto object-contain" loading="lazy" />
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16" style={{background:'linear-gradient(90deg, rgba(0,0,0,.12), transparent)'}} />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16" style={{background:'linear-gradient(270deg, rgba(0,0,0,.12), transparent)'}} />
    </div>
  )
}
