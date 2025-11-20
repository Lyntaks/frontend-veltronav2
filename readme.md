# Déploiement Veltrona — Netlify + Firebase (front‑only)

Ce guide décrit le déploiement de l’app (Vite/React) sur Netlify et l’usage de Firebase/Firestore pour les données, la maintenance, et les bans IP. Plus de backend Render/Express.

---

## 1) Pré‑requis

- Projet Firebase (console.firebase.google.com) avec Firestore activé (mode production).
- Config Web Firebase (API key, projectId, etc.).

---

## 2) Variables d’environnement (prod)

Fichier `veltrona-react/.env.production` (ou variables Netlify):

```
VITE_USE_FIREBASE=1

# Firebase Web App config
VITE_FIREBASE_API_KEY=... 
VITE_FIREBASE_AUTH_DOMAIN=....firebaseapp.com
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=....appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...

# Admin (côté client): ADMIN_TOKEN_HASH = sha256(token + VITE_ADMIN_SALT)
VITE_ADMIN_SALT=...
VITE_ADMIN_TOKEN_HASH=...
```

Calcul du hash admin:

```
node -e "const c=require('crypto'); const t='TON_TOKEN'; const s='TON_SEL'; console.log(c.createHash('sha256').update(t.normalize('NFKC').trim()+s).digest('hex'))"
```

---

## 3) Modèle Firestore

- Document `settings/main`:
  - `{ links: { github, discord }, maintenance: boolean, notice: { version, message, iconLight, iconDark } }`
- Collections:
  - `team` (docId = id): `{ id, name, role, roleType, admin, moderator, avatar }`
  - `partners` (docId = id): `{ id, name, url, logo }`
  - `projects` (docId = id): `{ id, title, description, url, year, status, tags[], tech[] }`
  - `trust` (docId = id): `{ id, name, logo }`
  - `bans` (docId = ip): `{ ip, reason, createdAt }`

---

## 4) Règles Firestore (recommandé – base)

- Lecture publique: OK si souhaité.
- Écritures: restreindre (idéalement via Firebase Auth + règles par rôle). Pour tests, limiter l’accès admin.

---

## 5) Netlify (front)

- Base directory: `veltrona-react/`
- Build command: `npm run build`
- Publish directory: `dist`
- Si tu préfères, définis les variables `.env.production` dans Netlify (Build & Deploy > Environment).
- Headers de sécurité: `veltrona-react/public/_headers` inclut CSP avec `connect-src` pour Firestore et ipify.

---

## 6) Déploiement

```
cd veltrona-react
npm install
npm run build
```

Déploie `dist/` sur Netlify (ou connecte Git et laisse Netlify builder).

---

## 7) Vérifications

- Public:
  - Les pages chargent sans erreur Réseau.
- Admin:
  - `/admin/panel` → connexion avec `TON_TOKEN` → “Enregistrer” persiste dans Firestore.
- Maintenance:
  - Active “Mode maintenance” (panneau) → overlay maintenance (incontournable) côté public.
- Ban:
  - Ajoute ton IP dans `bans` (panneau) → overlay “Accès refusé” + raison (incontournable) côté public.

---

## 8) Dépannage

- Erreurs Réseau → vérifie que les variables Firebase sont correctes et que Firestore est en mode production.
- Admin invalide → recalculer le hash avec le bon token + sel.
- Overlays maintenance/ban ne s’affichent pas → vérifie les docs `settings/main` et `bans/<ip>`.

