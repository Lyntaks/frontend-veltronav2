export type Partner = {
  id: string
  name: string
  url?: string
  logo?: string
}

export const partners: Partner[] = [
  { id: 'partner-1', name: 'Hostlabs', url: 'https://hostlabs.fr', logo: 'https://hostlabs.fr/img/logo.png' },
  { id: 'partner-2', name: 'GitHub', url: 'https://github.com', logo: '/vite.svg' },
  { id: 'partner-3', name: 'Vercel', url: 'https://vercel.com', logo: '/vite.svg' },
  { id: 'partner-4', name: 'Netlify', url: 'https://netlify.com', logo: '/vite.svg' },
  { id: 'partner-5', name: 'Tailwind', url: 'https://tailwindcss.com', logo: '/vite.svg' },
  { id: 'partner-6', name: 'React', url: 'https://react.dev', logo: '/vite.svg' },
]
