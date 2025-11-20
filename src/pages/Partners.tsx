// import { partners as defaultPartners } from '../data/partners'
import PartnerLogo from '../components/PartnerLogo'
import { useEffect, useState } from 'react'
import { store } from '../lib/store'

export default function Partners() {
  const [partners, setPartners] = useState(() => store.getPartners())
  useEffect(() => {
    const upd = () => setPartners(store.getPartners())
    window.addEventListener('app_partners_updated', upd)
    window.addEventListener('storage', upd)
    return () => { window.removeEventListener('app_partners_updated', upd); window.removeEventListener('storage', upd) }
  }, [])
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Partenaires</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch">
        {partners.map(p => <PartnerLogo key={p.id} partner={p} />)}
      </div>
    </div>
  )
}
