import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import { useState } from 'react'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 4.5 6.2 4.5c2.2 0 3.6 1.2 4.4 2.6.8-1.4 2.2-2.6 4.4-2.6 3.9 0 5.8 4.1 4.2 7.2C19.5 16.3 12 21 12 21z" />
        </svg>
      </span>
      <span className="text-xl font-extrabold tracking-tight text-ink">
        Life<span className="text-primary">Link</span>
      </span>
    </Link>
  )
}

export default function Navbar() {
  const { sessionUser, logout } = useStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const linkCls = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'text-primary bg-red-50' : 'text-ink hover:bg-slate-100'
    }`

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={linkCls} end>Home</NavLink>
          <NavLink to="/request/new" className={linkCls}>Emergency Request</NavLink>
          <NavLink to="/donate" className={linkCls}>Become a Donor</NavLink>
          {sessionUser && <NavLink to={sessionUser.role === 'admin' ? '/admin' : sessionUser.role === 'donor' ? '/donor' : '/requests'} className={linkCls}>Dashboard</NavLink>}
          {sessionUser?.role === 'admin' && <NavLink to="/admin" className={linkCls}>Admin</NavLink>}
          {sessionUser ? (
            <div className="ml-2 flex items-center gap-2">
              <span className="badge bg-slate-100 text-ink">{sessionUser.displayName}</span>
              <button className="btn-ghost text-sm" onClick={handleLogout}>Log out</button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary ml-2 !py-2">Log in</Link>
          )}
        </div>
        <button
          className="md:hidden rounded-lg p-2 text-ink hover:bg-slate-100"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {open ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </nav>
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/" className={linkCls} end onClick={() => setOpen(false)}>Home</NavLink>
            <NavLink to="/request/new" className={linkCls} onClick={() => setOpen(false)}>Emergency Request</NavLink>
            <NavLink to="/donate" className={linkCls} onClick={() => setOpen(false)}>Become a Donor</NavLink>
            {sessionUser && <NavLink to={sessionUser.role === 'admin' ? '/admin' : sessionUser.role === 'donor' ? '/donor' : '/requests'} className={linkCls} onClick={() => setOpen(false)}>Dashboard</NavLink>}
            {sessionUser?.role === 'admin' && <NavLink to="/admin" className={linkCls} onClick={() => setOpen(false)}>Admin</NavLink>}
            {sessionUser ? (
              <button className="btn-secondary mt-2" onClick={handleLogout}>Log out ({sessionUser.displayName})</button>
            ) : (
              <Link to="/login" className="btn-primary mt-2" onClick={() => setOpen(false)}>Log in</Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
