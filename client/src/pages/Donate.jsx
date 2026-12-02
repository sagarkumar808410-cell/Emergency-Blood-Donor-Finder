import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import { BLOOD_GROUPS, CITIES } from '../lib/constants'
import { Field, Spinner } from '../components/ui'

export default function Donate() {
  const { register, busy, sessionUser, myDonor } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    bloodGroup: '', city: '', state: '', area: '',
    latitude: '', longitude: '', available: true,
    consent: false,
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setServerError('Geolocation is not supported by your browser. Please enter coordinates manually.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, latitude: pos.coords.latitude.toFixed(5), longitude: pos.coords.longitude.toFixed(5) }))
        setServerError('')
      },
      () => setServerError('Location permission denied. You can enter city coordinates manually or pick a city below.')
    )
  }

  const pickCity = (name) => {
    const c = CITIES.find((x) => x.name === name)
    if (c) setForm((f) => ({ ...f, city: c.name, state: c.state, latitude: c.lat.toFixed(5), longitude: c.lng.toFixed(5) }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Full name is required.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address.'
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters.'
    if (!form.bloodGroup) e.bloodGroup = 'Select your blood group.'
    if (!form.city) e.city = 'Select your city.'
    if (form.latitude === '' || form.longitude === '' || isNaN(form.latitude) || isNaN(form.longitude)) {
      e.location = 'Location coordinates are required — use "Use my location" or pick a city.'
    }
    if (!form.consent) e.consent = 'Please consent to data processing to register.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    setServerError('')
    setSuccess('')
    if (!validate()) return
    const res = await register({ ...form, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude) })
    if (!res.ok) {
      setServerError(res.error)
      return
    }
    setSuccess('Registration successful! Redirecting to your donor dashboard…')
    setTimeout(() => navigate('/donor'), 1200)
  }

  if (sessionUser && myDonor) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="card p-8">
          <h1 className="text-xl font-bold text-ink">You are already registered as a donor</h1>
          <p className="mt-2 text-sm text-muted">Manage your profile and availability from the dashboard.</p>
          <button className="btn-primary mt-6" onClick={() => navigate('/donor')}>Go to dashboard</button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-ink">Become a Donor</h1>
        <p className="mt-2 text-muted">
          Register once. When a compatible emergency request happens near you, you can respond in seconds.
        </p>
      </div>

      <form onSubmit={submit} className="card mt-8 space-y-6 p-6 sm:p-8" noValidate>
        <fieldset>
          <legend className="text-sm font-bold uppercase tracking-wide text-muted">Account</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required error={errors.name}>
              <input className="input" value={form.name} onChange={set('name')} placeholder="Your full name" />
            </Field>
            <Field label="Phone (private)" hint="Never shown publicly — only after your explicit consent.">
              <input className="input" value={form.phone} onChange={set('phone')} placeholder="+91 …" />
            </Field>
            <Field label="Email" required error={errors.email}>
              <input className="input" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />
            </Field>
            <Field label="Password" required error={errors.password}>
              <input className="input" type="password" value={form.password} onChange={set('password')} placeholder="Min. 6 characters" />
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold uppercase tracking-wide text-muted">Donation profile</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Blood group" required error={errors.bloodGroup}>
              <select className="input" value={form.bloodGroup} onChange={set('bloodGroup')}>
                <option value="">Select…</option>
                {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="City" required error={errors.city}>
              <select
                className="input"
                value={form.city}
                onChange={(e) => { set('city')(e); pickCity(e.target.value) }}
              >
                <option value="">Select…</option>
                {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}, {c.state}</option>)}
              </select>
            </Field>
            <Field label="Area / locality" hint="Approximate — shown as a general area only.">
              <input className="input" value={form.area} onChange={set('area')} placeholder="e.g. Andheri West" />
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold uppercase tracking-wide text-muted">Location</legend>
          <p className="mt-2 text-xs text-muted">
            Location is used only to estimate distance to hospitals. Your exact position is never shown publicly.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Latitude" required error={errors.location}>
              <input className="input" value={form.latitude} onChange={set('latitude')} placeholder="19.076" inputMode="decimal" />
            </Field>
            <Field label="Longitude" required>
              <input className="input" value={form.longitude} onChange={set('longitude')} placeholder="72.8777" inputMode="decimal" />
            </Field>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary !py-2" onClick={useMyLocation}>
              Use my location
            </button>
            <span className="self-center text-xs text-muted">or pick a city above to auto-fill coordinates</span>
          </div>
          {serverError && <p className="mt-3 text-sm font-medium text-primary" role="alert">{serverError}</p>}
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold uppercase tracking-wide text-muted">Availability</legend>
          <label className="mt-3 flex items-center gap-3 rounded-lg border border-slate-200 p-3 cursor-pointer">
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={form.available} onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))} />
            <span className="text-sm">
              <span className="font-semibold text-ink">Mark me as available</span>
              <span className="block text-xs text-muted">You can toggle this anytime from your dashboard.</span>
            </span>
          </label>
        </fieldset>

        <label className="flex items-start gap-3 rounded-lg bg-page border border-slate-200 p-4 cursor-pointer">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-primary" checked={form.consent} onChange={set('consent')} />
          <span className="text-sm text-ink">
            I consent to BloodBridge processing my blood group, approximate location and availability to match me
            with emergency requests. I understand contact details are shared only with my explicit approval.
            {errors.consent && <span className="block mt-1 text-xs font-medium text-primary" role="alert">{errors.consent}</span>}
          </span>
        </label>

        {success && <p className="rounded-lg bg-success/10 px-4 py-3 text-sm font-medium text-success" role="status">{success}</p>}

        <button className="btn-primary w-full !py-3 text-base" disabled={busy}>
          {busy ? <Spinner label="Creating profile…" /> : 'Create donor profile'}
        </button>
      </form>
    </div>
  )
}
