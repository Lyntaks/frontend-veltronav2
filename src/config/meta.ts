export type MetaConfig = {
  title: string
  description: string
  keywords: string
  author: string
  robots: string
  themeColor: string
  referrer: string
  og: {
    locale: string
    type: string
    title: string
    description: string
    siteName: string
    image: string
  }
  twitter: {
    card: string
    title: string
    description: string
    image: string
  }
}

// Single source of truth for default SEO/meta (mirrors index.html)
export const defaultMeta: MetaConfig = {
  title: 'Veltrona - Innovation, design et developpement',
  description: 'Studio de creation: plugins, sites, bots et visuels.',
  keywords: 'Veltrona, studio, design, developpement, plugins, bots, sites, visuels',
  author: 'Veltrona',
  robots: 'index, follow',
  themeColor: '#8c82fc',
  referrer: 'strict-origin-when-cross-origin',
  og: {
    locale: 'fr_FR',
    type: 'website',
    title: 'Veltrona - Innovation, design et developpement',
    description: 'Plugins, sites, bots et visuels.',
    siteName: 'Veltrona',
    image: '/images/veltrona-x-banner.png',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Veltrona - Innovation, design et developpement',
    description: 'Plugins, sites, bots et visuels.',
    image: '/images/veltrona-x-banner.png',
  },
}

