export type Tech = 'react' | 'typescript' | 'tailwind' | 'vite' | 'node' | 'vercel' | 'netlify'

export type Project = {
  id: string
  title: string
  description: string
  url: string
  year?: number
  status?: 'en cours' | 'en ligne' | 'archivé'
  tags?: string[]
  tech?: Tech[]
}

export const projects: Project[] = [
  {
    id: 'site-react',
    title: 'Site Veltrona (React)',
    description: 'Site vitrine moderne en React + Vite, déploiement edge, accessibilité et SEO soignés.',
    url: '#',
    year: 2025,
    status: 'en ligne',
    tags: ['site vitrine', 'SEO', 'accessibilité'],
    tech: ['react', 'typescript', 'vite', 'tailwind', 'vercel'],
  },
  {
    id: 'design-system',
    title: 'Design System',
    description: 'Composants réutilisables, thèmes light/dark, tokens, docs.',
    url: '#',
    year: 2025,
    status: 'en cours',
    tags: ['UI', 'composants', 'design tokens'],
    tech: ['react', 'typescript', 'tailwind'],
  },
  {
    id: 'tools',
    title: 'Outils Open‑source',
    description: 'Scripts et utilitaires CLI pour pipeline front.',
    url: '#',
    year: 2024,
    status: 'en ligne',
    tags: ['devtools', 'automation'],
    tech: ['node', 'typescript'],
  },
  {
    id: 'starter',
    title: 'Starter React Pro',
    description: 'Starter opinionated: TS, routing, theming, tests, CI/CD.',
    url: '#',
    year: 2024,
    status: 'en ligne',
    tags: ['starter', 'CI/CD'],
    tech: ['react', 'typescript', 'vite', 'tailwind', 'vercel'],
  },
  {
    id: 'landing',
    title: 'Landing Pages',
    description: 'Templates optimisés pour conversion, AMP‑like speed.',
    url: '#',
    year: 2023,
    status: 'archivé',
    tags: ['landing', 'performance'],
    tech: ['react', 'vite', 'tailwind', 'netlify'],
  },
  {
    id: 'docs',
    title: 'Docs & Guides',
    description: 'Documentation technique, guides et cookbooks front‑end.',
    url: '#',
    year: 2025,
    status: 'en cours',
    tags: ['documentation'],
    tech: ['react', 'typescript'],
  },
]
