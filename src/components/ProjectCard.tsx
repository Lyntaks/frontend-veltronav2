import type { Project, Tech } from '../data/projects'
import Icon from './Icon'
import { memo } from 'react'

function ProjectCardImpl({ project }: { project: Project }) {
  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="card rounded-xl p-5 block h-full transition-all hover:-translate-y-0.5 hover:shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold leading-tight break-words whitespace-normal">
          {project.title}
        </h3>
        {project.year && (
          <span className="text-xs opacity-70 shrink-0">{project.year}</span>
        )}
      </div>
      {project.status && (
        <span className="inline-block mt-2 text-xs px-2 py-1 rounded-md border border-black/10 theme-dark:border-white/15 opacity-80">
          {project.status}
        </span>
      )}
      <p className="text-sm opacity-80 mt-2 break-words whitespace-normal">{project.description}</p>
      {(project.tags?.length || 0) > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {project.tags!.map(t => (
            <span key={t} className="text-xs px-2 py-1 rounded-md bg-black/5 theme-dark:bg-white/10">
              {t}
            </span>
          ))}
        </div>
      )}
      {(project.tech?.length || 0) > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 opacity-80">
          {project.tech!.map(k => <TechBadge key={k} tech={k} />)}
        </div>
      )}
    </a>
  )
}

export default memo(ProjectCardImpl)

function TechBadge({ tech }: { tech: Tech }) {
  const label: Record<Tech, string> = {
    react: 'React', typescript: 'TypeScript', tailwind: 'Tailwind', vite: 'Vite', node: 'Node.js', vercel: 'Vercel', netlify: 'Netlify'
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-black/10 theme-dark:border-white/15">
      <Icon name={techIconName(tech)} /> {label[tech]}
    </span>
  )
}

type IconKey = 'react' | 'typescript' | 'tailwind' | 'vite' | 'node' | 'vercel' | 'netlify'
function techIconName(t: Tech): IconKey { return t }
