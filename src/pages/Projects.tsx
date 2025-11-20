import { useEffect, useMemo, useState } from 'react'
import { type Project } from '../data/projects'
import ProjectCard from '../components/ProjectCard'
import { store } from '../lib/store'

export default function Projects() {
  const [q, setQ] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [tech, setTech] = useState<string | null>(null)

  const [data, setData] = useState<Project[]>(() => store.getProjects())
  useEffect(() => {
    const upd = () => setData(store.getProjects())
    window.addEventListener('app_projects_updated', upd)
    window.addEventListener('storage', upd)
    return () => { window.removeEventListener('app_projects_updated', upd); window.removeEventListener('storage', upd) }
  }, [])
  const tags = useMemo(() => Array.from(new Set(data.flatMap(p => p.tags ?? []))).sort(), [data])
  const techs = useMemo(() => Array.from(new Set(data.flatMap(p => p.tech ?? []))).sort(), [data])

  const filtered: Project[] = useMemo(() => {
    return data.filter(p => {
      const matchesQ = !q || [p.title, p.description, ...(p.tags ?? [])].join(' ').toLowerCase().includes(q.toLowerCase())
      const matchesTag = !tag || (p.tags ?? []).includes(tag)
      const matchesTech = !tech || (p.tech ?? []).includes(tech as any)
      return matchesQ && matchesTag && matchesTech
    })
  }, [q, tag, tech, data])

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Créations</h1>
          <p className="opacity-80 text-sm">Recherchez et filtrez par tags ou stack.</p>
        </div>
        <div className="flex gap-2 items-center">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Rechercher."
            className="px-3 py-2 rounded-lg border border-black/15 theme-dark:border-white/15 bg-white/70 theme-dark:bg-white/5 min-w-56"
          />
        </div>
      </div>

      {(tags.length > 0 || techs.length > 0) && (
        <div className="flex flex-wrap gap-2 items-center">
          {tags.map(t => (
            <button key={t} className={`text-xs px-2 py-1 rounded-md border ${tag===t? 'bg-black/10 theme-dark:bg-white/15':''} border-black/10 theme-dark:border-white/15`} onClick={() => setTag(tag===t? null: t)}>
              #{t}
            </button>
          ))}
          {techs.map(t => (
            <button key={t} className={`text-xs px-2 py-1 rounded-md border ${tech===t? 'bg-black/10 theme-dark:bg-white/15':''} border-black/10 theme-dark:border-white/15`} onClick={() => setTech(tech===t? null: t)}>
              {t}
            </button>
          ))}
          {(tag || tech) && (
            <button className="text-xs px-2 py-1 rounded-md border border-black/10 theme-dark:border-white/15" onClick={() => { setTag(null); setTech(null); }}>
              Réinitialiser
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card rounded-xl p-6 flex items-center gap-3">
          <svg viewBox="0 0 24 24" className="w-6 h-6 opacity-70" fill="currentColor" aria-hidden>
            <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1 5h2v6h-2V7zm0 8h2v2h-2v-2z"/>
          </svg>
          <div className="text-sm opacity-80">Nous travaillons sur notre premier projet.</div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(p => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}
    </div>
  )
}
