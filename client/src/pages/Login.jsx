import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import { Field, Spinner } from '../components/ui'

export default function Login() {
  const { login, busy } = useStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }
    const res = await login(email, password)
    if (!res.ok) {
      setError(res.error)
      return
    }
    const role = res.user.role
    navigate(role === 'admin' ? '/admin' : role === 'donor' ? '/donor' : '/requests')
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Log in to coordinate blood donations.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Email" required>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
          </Field>
          <Field label="Password" required>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
          </Field>
          {error && <p className="text-sm font-medium text-primary" role="alert">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? <Spinner label="Signing in…" /> : 'Log in'}
          </button>
        </form>

        <div className="mt-6 rounded-lg bg-page border border-slate-200 p-3 text-xs text-muted">
          <p className="font-semibold text-ink mb-1">Demo accounts (any password):</p>
          <p>donor@bloodbridge.demo · requester@bloodbridge.demo · admin@bloodbridge.demo</p>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          New donor? <Link to="/donate" className="font-semibold text-primary hover:underline">Register here</Link>
        </p>
      </div>
    </div>
  )
}
