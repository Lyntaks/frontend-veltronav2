import { useState } from 'react'
import { store } from '../../lib/store'
import type { Member, RoleType } from '../../data/team'
import Modal from '../../components/Modal'

export default function AdminTeam() {
  const [team, setTeam] = useState<Member[]>(() => {
    const t = store.getTeam()
    if (t.length === 0) {
      return [{ id: crypto.randomUUID(), name: 'Exemple Membre', role: 'Développeur Full Stack', roleType: 'developpeur' as any, avatar: 'https://example.com/avatar.jpg', admin: true, moderator: false }]
    }
    return t
  })
  const [confirmIdx, setConfirmIdx] = useState<number | null>(null)
  async function save() { await store.setTeam(team); alert('Équipe enregistrée') }
  return (
    <section className="glass rounded-2xl p-5 space-y-4 shadow-xl border border-black/10 theme-dark:border-white/15">
      <h2 className="font-semibold">Équipe</h2>
      <div className="space-y-4">
        {team.map((m, i) => (
          <div key={m.id || i} className="border border-black/10 theme-dark:border-white/15 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Membre #{i + 1}</h3>
              <button className="btn btn-sm" onClick={() => setConfirmIdx(i)}>Supprimer</button>
            </div>
            <EditorForm value={m} onChange={(v) => { const next = team.slice(); next[i] = v; setTeam(next) }} />
          </div>
        ))}
        <button className="btn w-full" onClick={() => setTeam([...team, { id: crypto.randomUUID(), name: 'Nouveau membre', role: 'Rôle', roleType: 'developpeur' as any, avatar: '', admin: false, moderator: false }])}>+ Ajouter un membre</button>
      </div>
      <div className="flex justify-end"><button className="btn btn-primary" onClick={save}>Enregistrer</button></div>

      <Modal open={confirmIdx !== null} title="Supprimer le membre" onClose={() => setConfirmIdx(null)} footer={
        <>
          <button className="btn" onClick={() => setConfirmIdx(null)}>Annuler</button>
          <button className="btn btn-primary" onClick={() => { if (confirmIdx === null) return; setTeam(team.filter((_, i) => i !== confirmIdx)); setConfirmIdx(null) }}>Supprimer</button>
        </>
      }>
        <p className="text-sm opacity-80">Cette action est irréversible.</p>
      </Modal>
    </section>
  )
}

function EditorForm({ value, onChange }: { value: Member; onChange: (v: Member) => void }) {
  const roleTypes: RoleType[] = ['fondateur', 'co-fondateur', 'directeur-projet', 'developpeur', 'graphiste', 'monteur', 'partenaires', 'client', 'membres']
  const selectedRoles = Array.isArray(value.roles) ? value.roles : (value.roleType ? [value.roleType] : [])
  const toggleRole = (role: RoleType) => {
    const roles = Array.isArray(value.roles) ? value.roles : []
    const newRoles = roles.includes(role) ? roles.filter(r => r !== role) : [...roles, role]
    onChange({ ...value, roles: newRoles, roleType: newRoles[0] || 'membres' })
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <label className="block">
        <span className="text-xs opacity-70">Nom</span>
        <input value={value.name ?? ''} onChange={e => onChange({ ...value, name: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
      </label>
      <label className="block">
        <span className="text-xs opacity-70">Rôle (texte)</span>
        <input value={typeof value.role === 'number' ? '' : (value.role ?? '')} onChange={e => onChange({ ...value, role: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
      </label>
      <div className="md:col-span-2">
        <span className="text-xs opacity-70">Rôles (plusieurs possibles)</span>
        <div className="mt-1 flex flex-wrap gap-1">
          {roleTypes.map(rt => (
            <button key={rt} type="button" onClick={() => toggleRole(rt)} className={`text-xs px-2 py-1 rounded-md border ${selectedRoles.includes(rt) ? 'bg-black/5 theme-dark:bg-white/10 border-black/20 theme-dark:border-white/25' : 'border-black/10 theme-dark:border-white/15 opacity-80'}`}>{rt}</button>
          ))}
        </div>
      </div>
      <label className="block md:col-span-2">
        <span className="text-xs opacity-70">Avatar (URL)</span>
        <input value={value.avatar ?? ''} onChange={e => onChange({ ...value, avatar: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
      </label>
      <div className="flex gap-4 md:col-span-2">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={!!value.admin} onChange={e => onChange({ ...value, admin: e.target.checked })} />
          <span className="text-xs">Admin</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={!!value.moderator} onChange={e => onChange({ ...value, moderator: e.target.checked })} />
          <span className="text-xs">Modérateur</span>
        </label>
      </div>
    </div>
  )
}
