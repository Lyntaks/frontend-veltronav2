import { useState } from 'react'
import { store } from '../../lib/store'
import type { Project, Tech } from '../../data/projects'
import Modal from '../../components/Modal'

export default function AdminProjects() {
  const [projects, setProjects] = useState<Project[]>(() => {
    const p = store.getProjects()
    if (p.length === 0) {
      return [{ id: crypto.randomUUID(), title: 'Projet Exemple', description: 'Description du projet exemple', url: 'https://example.com', year: 2024, status: 'en cours', tags: ['web', 'react'], tech: ['react', 'typescript'] }]
    }
    return p
  })
  const [confirmIdx, setConfirmIdx] = useState<number | null>(null)
  async function save() { await store.setProjects(projects); alert('Créations enregistrées') }
  return (
    <section className="glass rounded-2xl p-5 space-y-4 shadow-xl border border-black/10 theme-dark:border-white/15">
      <h2 className="font-semibold">Créations</h2>
      <div className="space-y-4">
        {projects.map((p, i) => (
          <div key={p.id || i} className="border border-black/10 theme-dark:border-white/15 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Projet #{i + 1}</h3>
              <button className="btn btn-sm" onClick={()=> setConfirmIdx(i)}>Supprimer</button>
            </div>
            <ProjectForm value={p} onChange={(v)=> { const next = projects.slice(); next[i] = v; setProjects(next) }} />
          </div>
        ))}
        <button className="btn w-full" onClick={()=> setProjects([...projects, { id: crypto.randomUUID(), title: 'Nouveau projet', description: '', url: '', year: new Date().getFullYear(), status: 'en cours', tags: [], tech: [] }])}>+ Ajouter un projet</button>
      </div>
      <div className="flex justify-end"><button className="btn btn-primary" onClick={save}>Enregistrer</button></div>

      <Modal open={confirmIdx!==null} title="Supprimer le projet" onClose={()=> setConfirmIdx(null)} footer={
        <>
          <button className="btn" onClick={()=> setConfirmIdx(null)}>Annuler</button>
          <button className="btn btn-primary" onClick={()=> { if (confirmIdx===null) return; setProjects(projects.filter((_,i)=> i!==confirmIdx)); setConfirmIdx(null) }}>Supprimer</button>
        </>
      }>
        <p className="text-sm opacity-80">Cette action est irréversible.</p>
      </Modal>
    </section>
  )
}

function ProjectForm({ value, onChange }: { value: Project; onChange: (v: Project)=>void }) {
  const techs: Tech[] = ['react','typescript','tailwind','vite','node','vercel','netlify']
  const addTag = (tag: string) => {
    const t = tag.trim(); if (!t) return
    const cur = Array.isArray(value.tags) ? (value.tags as string[]) : []
    onChange({ ...value, tags: Array.from(new Set([ ...cur, t ])) })
  }
  const delTag = (tag: string) => {
    const cur = Array.isArray(value.tags) ? (value.tags as string[]) : []
    onChange({ ...value, tags: cur.filter(x => x !== tag) })
  }
  const toggleTech = (t: Tech) => {
    const cur = Array.isArray(value.tech) ? (value.tech as Tech[]) : []
    onChange({ ...value, tech: cur.includes(t) ? cur.filter(x => x !== t) : [ ...cur, t ] })
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <label className="block md:col-span-2">
        <span className="text-xs opacity-70">Titre</span>
        <input value={value.title ?? ''} onChange={e => onChange({ ...value, title: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
      </label>
      <label className="block md:col-span-2">
        <span className="text-xs opacity-70">Description</span>
        <input value={value.description ?? ''} onChange={e => onChange({ ...value, description: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
      </label>
      <label className="block">
        <span className="text-xs opacity-70">URL</span>
        <input value={value.url ?? ''} onChange={e => onChange({ ...value, url: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
      </label>
      <label className="block">
        <span className="text-xs opacity-70">Année</span>
        <input type="number" value={value.year ?? ''} onChange={e => onChange({ ...value, year: e.target.value ? Number(e.target.value) : undefined })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15" />
      </label>
      <label className="block">
        <span className="text-xs opacity-70">Statut</span>
        <select value={value.status ?? 'en cours'} onChange={e => onChange({ ...value, status: e.target.value as any })} className="w-full mt-1 px-3 py-2 rounded-md border border-black/10 theme-dark:border-white/15">
          <option value="en cours">en cours</option>
          <option value="en ligne">en ligne</option>
          <option value="archivé">archivé</option>
        </select>
      </label>
      <div className="md:col-span-2">
        <span className="text-xs opacity-70">Tags</span>
        <div className="mt-1 flex flex-wrap gap-2 items-center">
          {(value.tags ?? []).map(t => (
            <span key={t} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-black/5 theme-dark:bg-white/10">
              {t}
              <button className="text-xs opacity-70 hover:opacity-100" onClick={() => delTag(t)} aria-label={`Supprimer ${t}`}>×</button>
            </span>
          ))}
          <input placeholder="Ajouter un tag et Entrée" className="px-2 py-1.5 rounded-md border border-black/10 theme-dark:border-white/15"
            onKeyDown={e => { if (e.key==='Enter') { addTag((e.target as HTMLInputElement).value); (e.target as HTMLInputElement).value='' } }} />
        </div>
      </div>
      <div className="md:col-span-2">
        <span className="text-xs opacity-70">Technologies</span>
        <div className="mt-1 flex flex-wrap gap-1">
          {techs.map(t => (
            <button key={t} type="button" onClick={() => toggleTech(t)} className={`text-xs px-2 py-1 rounded-md border ${ (value.tech??[]).includes(t)? 'bg-black/5 theme-dark:bg-white/10 border-black/20 theme-dark:border-white/25' : 'border-black/10 theme-dark:border-white/15 opacity-80'}`}>{t}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
