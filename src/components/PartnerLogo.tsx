import type { Partner } from '../data/partners'

import { memo } from 'react'

function PartnerLogoImpl({ partner }: { partner: Partner }) {
  const href = partner.url || '#'
  const domain = (partner.url || '').replace(/^https?:\/\//, '') || '—'
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="card rounded-xl p-4 flex items-center gap-3 hover:shadow-lg transition-transform hover:-translate-y-0.5 w-full h-full"
    >
      <img
        src={partner.logo ?? '/vite.svg'}
        alt={partner.name}
        className="h-10 w-10 sm:h-12 sm:w-12 object-contain flex-shrink-0"
        loading="lazy"
        decoding="async"
        style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,.08)) drop-shadow(0 6px 18px rgba(0,0,0,.08))' }}
      />
      <div className="min-w-0 flex-1">
        <div className="font-semibold whitespace-normal break-words">{partner.name}</div>
        <div className="text-xs opacity-70 whitespace-normal break-words">{domain}</div>
      </div>
    </a>
  )
}

export default memo(PartnerLogoImpl)
