import { Link } from 'react-router-dom'
import ProjectCard from '../components/ProjectCard'
import PartnerLogo from '../components/PartnerLogo'
import Reveal from '../components/Reveal'
import Logo from '../components/Logo'
import TrustedMarquee from '../components/TrustedMarquee'
import { store } from '../lib/store'
import { useEffect, useState } from 'react'
import { branding } from '../config/branding'
import Icon from '../components/Icon'

export default function Home() {
  const [projects, setProjects] = useState(() => store.getProjects())
  const [partners, setPartners] = useState(() => store.getPartners())

  useEffect(() => {
    const updProjects = () => setProjects(store.getProjects())
    const updPartners = () => setPartners(store.getPartners())
    window.addEventListener('app_projects_updated', updProjects)
    window.addEventListener('app_partners_updated', updPartners)
    window.addEventListener('storage', updProjects)
    window.addEventListener('storage', updPartners)
    return () => {
      window.removeEventListener('app_projects_updated', updProjects)
      window.removeEventListener('app_partners_updated', updPartners)
      window.removeEventListener('storage', updProjects)
      window.removeEventListener('storage', updPartners)
    }
  }, [])

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="grid gap-6 items-center lg:grid-cols-2">
        <Reveal>
          <div className="space-y-5">
            <Logo className="h-16 sm:h-24 md:h-28 w-auto drop-shadow-xl animate-floatSlow" variant="full" loading="eager" />
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight title-gradient">
              {branding.slogan ?? 'Innovation, design et développement réunis sous une même signature'}
            </h1>
            <p className="opacity-80 text-lg">Nous concevons des plugins, sites, bots et visuels pour des marques et communautés.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/creations" className="btn btn-primary">Voir nos créations</Link>
            </div>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div className="grid gap-4" />
        </Reveal>
      </section>

      {/* Nos créations */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold title-gradient">Nos créations</h2>
          <Link to="/creations" className="text-sm glass px-3 py-1.5 rounded-md hover:bg-white/10">Toutes les créations</Link>
        </div>
        {projects.length === 0 ? (
          <div className="glass rounded-xl p-6 flex items-center gap-3">
            <Icon name="eye-off" className="w-6 h-6 opacity-70" />
            <div className="text-sm opacity-80">Nous travaillons sur notre premier projet.</div>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {projects.slice(0, 3).map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
            {projects.length > 2 && (
              <div className="pt-1">
                <Link to="/creations" className="btn btn-outline">Voir plus</Link>
              </div>
            )}
          </>
        )}
      </section>

      {/* Ils nous font confiance */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold title-gradient">Ils nous font confiance</h2>
        <TrustedMarquee />
      </section>

      {/* Partenaires (bannières) */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold title-gradient">Partenaires</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {partners.map((p, i) => (
            <Reveal key={p.id} delay={i * 60}>
              <PartnerLogo partner={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA Contact */}
      <section className="glass rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-center sm:text-left w-full sm:w-auto">
          <h3 className="font-semibold">Un projet en tête ?</h3>
          <p className="text-sm opacity-80">Contactez-nous sur Discord.</p>
        </div>
        <div className="flex gap-3 flex-wrap justify-center sm:justify-end w-full sm:w-auto">
          <a href={store.getLinks().discord} target="_blank" rel="noopener noreferrer" className="btn btn-accent">Nous contacter</a>
        </div>
      </section>
    </div>
  )
}
