import { useState } from 'react'
import { store } from '../../lib/store'
import Modal from '../../components/Modal'

type Partner = { id: string; name: string; url?: string; logo?: string }

export default function AdminPartners() {
  const [partners, setPartners] = useState<Partner[]>(() => {
    const p = store.getPartners()
    if (p.length === 0) {
      return [{ id: crypto.randomUUID(), name: 'Partenaire Exemple', url: 'https://example.com', logo: 'https://example.com/logo.png' }]
    }
    return p
  })
  const [confirmIdx, setConfirmIdx] = useState<number | null>(null)
  async function save() { await store.setPartners(partners); alert('Partenaires enregistrés') }
  return (
    <section className="glass rounded-2xl p-5 space-y-4 shadow-xl border border-black/10 theme-dark:border-white/15">
      <h2 className="font-semibold">Partenaires</h2>
      <div className="space-y-4">
        {partners.map((p, i) => (
          <div key={p.id || i} className="border border-black/10 theme-dark:border-white/15 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Partenaire #{i + 1}</h3>
              <button className="btn btn-sm" onClick={()=> setConfirmIdx(i)}>Supprimer</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-xs opacity-70">Nom</span>
                <input value={p.name ?? ''} onChange={e => { const next = partners.slice(); next[i].name = e.target.value; setPartners(next) }} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
              </label>
              <label className="block">
                <span className="text-xs opacity-70">URL</span>
                <input value={p.url ?? ''} onChange={e => { const next = partners.slice(); next[i].url = e.target.value; setPartners(next) }} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
              </label>
              <label className="block">
                <span className="text-xs opacity-70">Logo (URL)</span>
                <input value={p.logo ?? ''} onChange={e => { const next = partners.slice(); next[i].logo = e.target.value; setPartners(next) }} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
              </label>
            </div>
          </div>
        ))}
        <button className="btn w-full" onClick={()=> setPartners([...partners, { id: crypto.randomUUID(), name: 'Nouveau partenaire', url: '', logo: '' }])}>+ Ajouter un partenaire</button>
      </div>
      <div className="flex justify-end"><button className="btn btn-primary" onClick={save}>Enregistrer</button></div>

      <Modal open={confirmIdx!==null} title="Supprimer le partenaire" onClose={()=> setConfirmIdx(null)} footer={
        <>
          <button className="btn" onClick={()=> setConfirmIdx(null)}>Annuler</button>
          <button className="btn btn-primary" onClick={()=> { if (confirmIdx===null) return; setPartners(partners.filter((_,i)=> i!==confirmIdx)); setConfirmIdx(null) }}>Supprimer</button>
        </>
      }>
        <p className="text-sm opacity-80">Cette action est irréversible.</p>
      </Modal>
    </section>
  )
}
