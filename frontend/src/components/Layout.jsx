import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LayoutDashboard, FolderKanban, FileText, Users, LogOut, Zap, Menu, X } from 'lucide-react'
import { useState } from 'react'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/invoices', icon: FileText, label: 'Invoices' },
  { to: '/clients', icon: Users, label: 'Clients' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'FF'

  return (
    <div className="min-h-screen flex bg-cream">
      {/* Mobile overlay */}
      {open && <div className="fixed inset-0 bg-charcoal/40 z-20 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-60 z-30 flex flex-col bg-charcoal
        border-r-4 border-rust transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:relative
      `}>
        {/* Logo */}
        <div className="p-5 border-b-2 border-rust/30 flex items-center gap-3">
          <div className="w-8 h-8 bg-rust flex items-center justify-center flex-shrink-0">
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <h1 className="font-heading font-800 text-cream text-base leading-none tracking-tight">FreelanceFlow</h1>
            <p className="text-rust text-xs font-mono mt-0.5">v1.0</p>
          </div>
          <button onClick={() => setOpen(false)} className="lg:hidden ml-auto text-cream/40"><X size={16} /></button>
        </div>

        {/* User strip */}
        <div className="px-4 py-3 stripe-accent border-b border-rust/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-rust text-white flex items-center justify-center font-heading font-bold text-sm flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-cream text-sm font-heading font-semibold truncate leading-none">{user?.name}</p>
              <p className="text-cream/40 text-xs font-mono truncate mt-0.5">{user?.profession}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 text-sm font-heading font-semibold transition-all
                ${isActive ? 'bg-rust text-white' : 'text-cream/60 hover:text-cream hover:bg-white/5'}`
              }>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-rust/20">
          <button onClick={() => { logout(); navigate('/login') }}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-heading font-semibold text-cream/40 hover:text-rust transition-colors">
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden bg-charcoal border-b-2 border-rust px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
          <button onClick={() => setOpen(true)} className="text-cream"><Menu size={20} /></button>
          <span className="font-heading font-bold text-cream">FreelanceFlow</span>
        </header>
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
