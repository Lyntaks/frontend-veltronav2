import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <Link to="/" className="btn">Retour à l’accueil</Link>
    </div>
  )
}

