import { useState } from 'react'
import { store } from '../../lib/store'
import type { Trusted } from '../../data/trusted'
import Modal from '../../components/Modal'

export default function AdminTrust() {
  const [trust, setTrust] = useState<Trusted[]>(() => {
    const t = store.getTrust()
    if (t.length === 0) {
      return [{ id: crypto.randomUUID(), name: 'Entreprise Exemple', logo: 'https://example.com/logo.png' }]
    }
    return t
  })
  const [confirmIdx, setConfirmIdx] = useState<number | null>(null)
  async function save() { await store.setTrust(trust); alert('Liste enregistrée') }
  return (
    <section className="glass rounded-2xl p-5 space-y-4 shadow-xl border border-black/10 theme-dark:border-white/15">
      <h2 className="font-semibold">Ils nous font confiance</h2>
      <div className="space-y-4">
        {trust.map((t, i) => (
          <div key={t.id || i} className="border border-black/10 theme-dark:border-white/15 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Client #{i + 1}</h3>
              <button className="btn btn-sm" onClick={()=> setConfirmIdx(i)}>Supprimer</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs opacity-70">Nom</span>
                <input value={t.name ?? ''} onChange={e => { const next = trust.slice(); next[i].name = e.target.value; setTrust(next) }} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
              </label>
              <label className="block">
                <span className="text-xs opacity-70">Logo (URL)</span>
                <input value={t.logo ?? ''} onChange={e => { const next = trust.slice(); next[i].logo = e.target.value; setTrust(next) }} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
              </label>
            </div>
          </div>
        ))}
        <button className="btn w-full" onClick={()=> setTrust([...trust, { id: crypto.randomUUID(), name: 'Nouveau client', logo: '' }])}>+ Ajouter un client</button>
      </div>
      <div className="flex justify-end"><button className="btn btn-primary" onClick={save}>Enregistrer</button></div>

      <Modal open={confirmIdx!==null} title="Supprimer le client" onClose={()=> setConfirmIdx(null)} footer={
        <>
          <button className="btn" onClick={()=> setConfirmIdx(null)}>Annuler</button>
          <button className="btn btn-primary" onClick={()=> { if (confirmIdx===null) return; setTrust(trust.filter((_,i)=> i!==confirmIdx)); setConfirmIdx(null) }}>Supprimer</button>
        </>
      }>
        <p className="text-sm opacity-80">Cette action est irréversible.</p>
      </Modal>
    </section>
  )
}
