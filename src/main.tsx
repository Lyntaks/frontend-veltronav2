import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import './index.css'
import App from './App'
import { Suspense, lazy } from 'react'
const Home = lazy(() => import('./pages/Home'))
const Projects = lazy(() => import('./pages/Projects'))
const Partners = lazy(() => import('./pages/Partners'))
const About = lazy(() => import('./pages/About'))
const Services = lazy(() => import('./pages/Services'))
const Team = lazy(() => import('./pages/Team'))
const Support = lazy(() => import('./pages/Support'))
const Panel = lazy(() => import('./pages/Panel'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const NotFound = lazy(() => import('./pages/NotFound'))
// old AdminPanel removed; use new admin pages
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const AdminGeneral = lazy(() => import('./pages/admin/AdminGeneral'))
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects'))
const AdminPartners = lazy(() => import('./pages/admin/AdminPartners'))
const AdminTrust = lazy(() => import('./pages/admin/AdminTrust'))
const AdminBans = lazy(() => import('./pages/admin/AdminBans'))
const AdminTickets = lazy(() => import('./pages/admin/AdminTickets'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'creations', element: <Projects /> },
      { path: 'creations/*', element: <Projects /> },
      { path: 'projets', element: <Navigate to='/creations' replace /> },
      { path: 'partenaires', element: <Partners /> },
      { path: 'studio', element: <About /> },
      { path: 'services', element: <Services /> },
      { path: 'equipe', element: <Team /> },
      { path: 'support', element: <Support /> },
      { path: 'panel', element: <Panel /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      // old panel removed; admin is under /admin/*
      { path: 'admin', element: <AdminLayout />, children: [
        { index: true, element: <AdminGeneral /> },
        { path: 'users', element: <AdminUsers /> },
        { path: 'general', element: <AdminGeneral /> },
        { path: 'projects', element: <AdminProjects /> },
        { path: 'partners', element: <AdminPartners /> },
        { path: 'trust', element: <AdminTrust /> },
        { path: 'bans', element: <AdminBans /> },
        { path: 'tickets', element: <AdminTickets /> },
      ] },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<div style={{position:'fixed',inset:0,display:'grid',placeItems:'center'}} aria-busy>
      <div style={{width:48,height:48,border:'3px solid rgba(255,255,255,.25)',borderTopColor:'#fff',borderRadius:'50%',animation:'spin 1s linear infinite'}} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>}>
      <RouterProvider router={router} />
    </Suspense>
  </StrictMode>,
)
