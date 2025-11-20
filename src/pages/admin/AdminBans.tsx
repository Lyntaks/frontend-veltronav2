import { useEffect, useState } from 'react'
import { bansApi, isValidIP, type Ban } from '../../lib/store'
import { hmacSha256Hex } from '../../lib/crypto'
import Modal from '../../components/Modal'

export default function AdminBans() {
  const [bans, setBans] = useState<Ban[]>([])
  const [confirmIdx, setConfirmIdx] = useState<number | null>(null)
  useEffect(() => { (async () => { try { const b = await bansApi.get(); if (b.length === 0) { setBans([{ ip: '192.168.1.1', reason: 'Exemple de bannissement', createdAt: Date.now() }]) } else { setBans(b) } } catch {} })() }, [])
  async function save() {
    const normalized = (bans||[]).map(b => ({ ip: String(b.ip||'').trim(), reason: String(b.reason||'Banni').trim(), createdAt: b.createdAt || Date.now() })).filter(b => b.ip)
    await bansApi.set(normalized); alert('Bans enregistrés')
  }
  return (
    <section className="glass rounded-2xl p-5 space-y-4 shadow-xl border border-black/10 theme-dark:border-white/15">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Bannissements IP</h2>
        <div className="flex gap-2 items-center">
          <button className="btn btn-sm" onClick={() => exportSecure(bans)}>Exporter (sécurisé)</button>
          <label className="btn btn-sm">
            Importer
            <input type="file" accept="application/json" className="hidden" onChange={(e)=>importSecure(e,setBans)} />
          </label>
        </div>
      </div>
      <div className="space-y-4">
        {bans.map((b, i) => (
          <div key={i} className="border border-black/10 theme-dark:border-white/15 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Ban #{i + 1}</h3>
              <button className="btn btn-sm" onClick={()=> setConfirmIdx(i)}>Supprimer</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs opacity-70">IP {isValidIP(b.ip||'') ? '' : '(invalide)'}</span>
                <input value={b.ip} onChange={e => { const next = bans.slice(); next[i].ip = e.target.value; setBans(next) }} className={`w-full mt-1 px-3 py-2 rounded-md border ${isValidIP(b.ip||'')? 'border-black/10 theme-dark:border-white/15' : 'border-red-500'}`} />
              </label>
              <label className="block">
                <span className="text-xs opacity-70">Raison</span>
                <input value={b.reason} onChange={e => { const next = bans.slice(); next[i].reason = e.target.value; setBans(next) }} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
              </label>
            </div>
            <div className="text-xs opacity-70 mt-2">Ajouté le {new Date(b.createdAt||Date.now()).toLocaleString()}</div>
          </div>
        ))}
        <button className="btn w-full" onClick={()=> setBans([...bans, { ip: '', reason: 'Nouveau ban', createdAt: Date.now() }])}>+ Ajouter un ban</button>
      </div>
      <div className="flex justify-end"><button className="btn btn-primary" onClick={save}>Enregistrer</button></div>

      <Modal open={confirmIdx!==null} title="Supprimer le ban" onClose={()=> setConfirmIdx(null)} footer={
        <>
          <button className="btn" onClick={()=> setConfirmIdx(null)}>Annuler</button>
          <button className="btn btn-primary" onClick={()=> { if (confirmIdx===null) return; setBans(bans.filter((_,i)=> i!==confirmIdx)); setConfirmIdx(null) }}>Supprimer</button>
        </>
      }>
        <p className="text-sm opacity-80">Cette action est irréversible.</p>
      </Modal>
    </section>
  )
}

async function exportSecure(bans: Ban[]) {
  const payload = JSON.stringify(bans||[])
  let key = ''
  try { key = sessionStorage.getItem('admin_jwt') || '' } catch {}
  const mac = await hmacSha256Hex(key || 'admin', payload)
  const blob = new Blob([ JSON.stringify({ v:1, mac, data: payload }) ], { type: 'application/json' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bans.secure.json'; a.click(); URL.revokeObjectURL(a.href)
}

function importSecure(ev: React.ChangeEvent<HTMLInputElement>, setBans: (v: Ban[]) => void) {
  const file = ev.target.files?.[0]; if (!file) return
  const reader = new FileReader()
  reader.onload = async () => {
    try {
      const parsed = JSON.parse(String(reader.result||'{}'))
      const data = String(parsed?.data||'')
      const mac = String(parsed?.mac||'')
      let key = ''
      try { key = sessionStorage.getItem('admin_jwt') || '' } catch {}
      const check = await hmacSha256Hex(key || 'admin', data)
      if (mac.toLowerCase() !== check.toLowerCase()) return alert('Fichier invalide (MAC)')
      const arr = JSON.parse(data)
      if (!Array.isArray(arr)) return alert('Format invalide')
      const cleaned: Ban[] = arr.map((b:any) => ({ ip: String(b.ip||'').trim(), reason: String(b.reason||'Banni').trim(), createdAt: Number(b.createdAt)||Date.now() })).filter(x => x.ip && isValidIP(x.ip))
      setBans(cleaned)
    } catch { alert('Import échoué') }
    ev.target.value = ''
  }
  reader.readAsText(file)
}
