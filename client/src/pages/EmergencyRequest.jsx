import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import { BLOOD_GROUPS, CITIES, PRIORITIES } from '../lib/constants'
import { Field, Spinner } from '../components/ui'

export default function EmergencyRequest() {
  const { createRequest, runMatching, busy, sessionUser } = useStore()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    bloodGroup: '', units: 1, hospitalName: '', hospitalAddress: '',
    city: '', latitude: '', longitude: '',
    priority: 'urgent', requiredAt: '', requesterName: '', contactPhone: '', notes: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const pickCity = (name) => {
    const c = CITIES.find((x) => x.name === name)
    if (c) setForm((f) => ({ ...f, city: name, latitude: c.lat.toFixed(5), longitude: c.lng.toFixed(5) }))
  }

  const useMyLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setForm((f) => ({ ...f, latitude: pos.coords.latitude.toFixed(5), longitude: pos.coords.longitude.toFixed(5) })),
      () => setServerError('Could not get your location. Pick a city or enter coordinates manually.')
    )
  }

  const validateStep1 = () => {
    const e = {}
    if (!form.bloodGroup) e.bloodGroup = 'Select the required blood group.'
    if (!form.units || form.units < 1 || form.units > 20) e.units = 'Enter units between 1 and 20.'
    if (!form.hospitalName.trim()) e.hospitalName = 'Hospital / facility name is required.'
    if (!form.city) e.city = 'Select the hospital city.'
    if (form.latitude === '' || form.longitude === '' || isNaN(form.latitude) || isNaN(form.longitude)) {
      e.location = 'Hospital coordinates are required — pick a city or use your location.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep2 = () => {
    const e = {}
    if (!form.requiredAt) e.requiredAt = 'Required date/time is needed.'
    else if (new Date(form.requiredAt) < new Date()) e.requiredAt = 'Required time must be in the future.'
    if (!form.requesterName.trim()) e.requesterName = 'Your name or facility contact is required.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async () => {
    setServerError('')
    const res = await createRequest({
      ...form,
      units: Number(form.units),
      latitude: parseFloat(form.latitude),
      longitude: parseFloat(form.longitude),
      requesterName: form.requesterName || sessionUser?.displayName || 'Demo Requester',
    })
    if (!res.ok) {
      setServerError(res.error || 'Could not create the request. Please try again.')
      return
    }
    await runMatching(res.request.requestId)
    navigate(`/requests/${res.request.requestId}/matches`)
  }

  const priorityLabel = PRIORITIES.find((p) => p.value === form.priority)?.label

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-ink">Emergency Blood Request</h1>
        <p className="mt-2 text-muted">Submit a request and we will find compatible donors near the hospital.</p>
      </div>

      {/* Stepper */}
      <div className="mt-8 flex items-center gap-2 text-sm">
        {['Blood requirement', 'Hospital & urgency', 'Review'].map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step > i ? 'bg-primary text-white' : 'bg-slate-200 text-muted'}`}>
              {i + 1}
            </span>
            <span className={`hidden sm:inline ${step > i ? 'font-semibold text-ink' : 'text-muted'}`}>{label}</span>
            {i < 2 && <span className="h-px flex-1 bg-slate-200" />}
          </div>
        ))}
      </div>

      <div className="card mt-6 p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="text-sm font-bold uppercase tracking-wide text-muted">Patient / blood requirement</legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Required blood group" required error={errors.bloodGroup}>
                  <select className="input" value={form.bloodGroup} onChange={set('bloodGroup')}>
                    <option value="">Select…</option>
                    {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </Field>
                <Field label="Units required" required error={errors.units} hint="1–20 units">
                  <input className="input" type="number" min="1" max="20" value={form.units} onChange={set('units')} />
                </Field>
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-bold uppercase tracking-wide text-muted">Hospital / location</legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Hospital / facility name" required error={errors.hospitalName}>
                  <input className="input" value={form.hospitalName} onChange={set('hospitalName')} placeholder="e.g. City Hospital Blood Bank" />
                </Field>
                <Field label="City" required error={errors.city}>
                  <select className="input" value={form.city} onChange={(e) => { set('city')(e); pickCity(e.target.value) }}>
                    <option value="">Select…</option>
                    {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}, {c.state}</option>)}
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Address / area" hint="Optional — helps staff locate the facility.">
                    <input className="input" value={form.hospitalAddress} onChange={set('hospitalAddress')} placeholder="Street, area, landmark…" />
                  </Field>
                </div>
                <Field label="Latitude" required error={errors.location}>
                  <input className="input" value={form.latitude} onChange={set('latitude')} inputMode="decimal" placeholder="Auto-filled from city" />
                </Field>
                <Field label="Longitude" required>
                  <input className="input" value={form.longitude} onChange={set('longitude')} inputMode="decimal" placeholder="Auto-filled from city" />
                </Field>
              </div>
              <button type="button" className="btn-secondary mt-3 !py-2" onClick={useMyLocation}>Use my current location</button>
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="text-sm font-bold uppercase tracking-wide text-muted">Urgency / contact</legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Priority" required>
                  <select className="input" value={form.priority} onChange={set('priority')}>
                    {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </Field>
                <Field label="Required by (date & time)" required error={errors.requiredAt}>
                  <input className="input" type="datetime-local" value={form.requiredAt} onChange={set('requiredAt')} />
                </Field>
                <Field label="Your name / facility contact" required error={errors.requesterName}>
                  <input className="input" value={form.requesterName} onChange={set('requesterName')} placeholder={sessionUser?.displayName || 'Dr. Name / Blood bank'} />
                </Field>
                <Field label="Contact phone (private)" hint="Shared with donors only through consent relay.">
                  <input className="input" value={form.contactPhone} onChange={set('contactPhone')} placeholder="+91 …" />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Notes (optional)" hint="Clinical context for coordinators — never shown to donors.">
                    <textarea className="input min-h-[90px]" value={form.notes} onChange={set('notes')} placeholder="e.g. Post-operative patient, O- required…" />
                  </Field>
                </div>
              </div>
            </fieldset>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-ink">Review your request</h3>
            <dl className="grid gap-3 rounded-xl border border-slate-200 bg-page p-5 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-muted">Blood group</dt><dd className="font-bold text-ink text-base">{form.bloodGroup}</dd></div>
              <div><dt className="text-xs text-muted">Units</dt><dd className="font-semibold text-ink">{form.units}</dd></div>
              <div><dt className="text-xs text-muted">Hospital</dt><dd className="font-semibold text-ink">{form.hospitalName}</dd></div>
              <div><dt className="text-xs text-muted">Location</dt><dd className="font-semibold text-ink">{form.city} ({form.latitude}, {form.longitude})</dd></div>
              <div><dt className="text-xs text-muted">Priority</dt><dd className="font-semibold text-ink">{priorityLabel}</dd></div>
              <div><dt className="text-xs text-muted">Required by</dt><dd className="font-semibold text-ink">{form.requiredAt ? new Date(form.requiredAt).toLocaleString() : '—'}</dd></div>
              <div><dt className="text-xs text-muted">Contact</dt><dd className="font-semibold text-ink">{form.requesterName}</dd></div>
              {form.notes && <div className="sm:col-span-2"><dt className="text-xs text-muted">Notes</dt><dd className="text-ink">{form.notes}</dd></div>}
            </dl>
            <p className="rounded-lg border border-info/30 bg-info/5 px-4 py-3 text-xs text-ink">
              By submitting, you confirm this is a simulated demo request. Matching results are preliminary —
              blood-bank verification is required before transfusion.
            </p>
            {serverError && <p className="text-sm font-medium text-primary" role="alert">{serverError}</p>}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          <button className="btn-secondary" onClick={() => (step === 1 ? navigate('/') : setStep(step - 1))} disabled={busy}>
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          {step < 3 ? (
            <button
              className="btn-primary"
              onClick={() => {
                const ok = step === 1 ? validateStep1() : validateStep2()
                if (ok) setStep(step + 1)
              }}
            >
              Continue
            </button>
          ) : (
            <button className="btn-primary" onClick={submit} disabled={busy}>
              {busy ? <Spinner label="Finding donors…" /> : 'Submit & find donors'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
