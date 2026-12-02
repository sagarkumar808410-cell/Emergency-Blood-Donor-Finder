import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import DonorCard from '../components/DonorCard'
import MapView from '../components/MapView'
import { EmptyState, SectionTitle } from '../components/ui'
import { PRIORITIES, REQUEST_STATUS } from '../lib/constants'

export default function RequestDetails() {
  const { requestId } = useParams()
  const { state, getMatchesForRequest } = useStore()

  const req = state.requests.find((r) => r.requestId === requestId)
  const matches = useMemo(() => getMatchesForRequest(requestId), [getMatchesForRequest, requestId])

  if (!req) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="Request not found" message="This request does not exist." action={<Link to="/requests" className="btn-primary">My requests</Link>} />
      </div>
    )
  }

  const status = REQUEST_STATUS[req.status] || REQUEST_STATUS.open
  const accepted = matches.filter((m) => m.responseStatus === 'accepted')
  const consented = accepted.filter((m) => m.consentActive)

  // Progress summary
  const progress = [
    { label: 'Request created', done: true },
    { label: `Donors matched (${matches.length})`, done: matches.length > 0 },
    { label: `Accepted (${accepted.length})`, done: accepted.length > 0 },
    { label: `Contact authorized (${consented.length})`, done: consented.length > 0 },
  ]

  const markers = [
    { type: 'hospital', lat: req.latitude, lng: req.longitude, title: req.hospitalName, subtitle: 'Hospital / facility' },
    ...matches.filter((m) => m.donor).map((m, i) => ({
      lat: m.donor.latitude, lng: m.donor.longitude,
      title: `Match #${i + 1} · ${m.donor.bloodGroup}`,
      subtitle: `${m.responseStatus}${m.consentActive ? ' · contact authorized' : ''}`,
      available: m.donor.available, label: String(i + 1),
    })),
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link to="/requests" className="text-sm font-medium text-primary hover:underline">← All requests</Link>

      <div className="card mt-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-ink">{req.hospitalName}</h1>
              <span className={`badge ${status.cls}`}>{status.label}</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {req.bloodGroup} × {req.units} units · {PRIORITIES.find((p) => p.value === req.priority)?.label}
            </p>
          </div>
          <Link to={`/requests/${requestId}/matches`} className="btn-secondary !py-2">View matches & map</Link>
        </div>

        {/* Progress */}
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          {progress.map((p) => (
            <div key={p.label} className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm ${p.done ? 'border-success/30 bg-success/5' : 'border-slate-200 bg-page'}`}>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${p.done ? 'bg-success text-white' : 'bg-slate-300 text-white'}`}>
                {p.done ? '✓' : '·'}
              </span>
              <span className={p.done ? 'font-medium text-ink' : 'text-muted'}>{p.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SectionTitle title="Donor responses" subtitle="Contact details appear only after a donor accepts and explicitly authorizes sharing." />
          {matches.length === 0 ? (
            <EmptyState
              title="Matching not run yet"
              message="Run matching to find compatible donors for this request."
              action={<Link to={`/requests/${requestId}/matches`} className="btn-primary">Find donors</Link>}
            />
          ) : (
            <div className="space-y-4">
              {matches.map((m, i) => <DonorCard key={m.matchId} match={m} rank={i + 1} />)}
            </div>
          )}
        </div>
        <div className="lg:col-span-2">
          <SectionTitle title="Map" subtitle="Approximate donor positions only." />
          <MapView center={[req.latitude, req.longitude]} zoom={11} markers={markers} height="400px" />
          <div className="card mt-4 p-4 text-xs text-muted leading-relaxed">
            <p className="font-semibold text-ink mb-1">Privacy & consent</p>
            Donor phone numbers and email addresses stay hidden until the donor grants consent.
            Consent is temporary and expires automatically. Every grant, revocation and reveal is audit-logged.
          </div>
        </div>
      </div>
    </div>
  )
}
