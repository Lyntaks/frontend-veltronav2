export default function Services() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Services</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="glass rounded-xl p-5">
          <h3 className="font-semibold mb-2">Conception UI/UX</h3>
          <p className="text-sm opacity-80">Design systems, maquettes, prototypes et tests utilisateurs.</p>
        </div>
        <div className="glass rounded-xl p-5">
          <h3 className="font-semibold mb-2">Développement Web</h3>
          <p className="text-sm opacity-80">Sites vitrines et applications, performance et accessibilité.</p>
        </div>
        <div className="glass rounded-xl p-5">
          <h3 className="font-semibold mb-2">Plugins & Bots</h3>
          <p className="text-sm opacity-80">Extensions, intégrations et automatisations (ex : Discord).</p>
        </div>
        <div className="glass rounded-xl p-5 sm:col-span-2 lg:col-span-3">
          <h3 className="font-semibold mb-2">Accompagnement & Maintenance</h3>
          <p className="text-sm opacity-80">Suivi, évolutions et support technique pour garder vos produits fiables et à jour.</p>
        </div>
      </div>
    </div>
  )
}
