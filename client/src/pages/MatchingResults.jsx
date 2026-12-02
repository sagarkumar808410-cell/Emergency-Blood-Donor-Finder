import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import DonorCard from '../components/DonorCard'
import MapView from '../components/MapView'
import { EmptyState, SectionTitle, Spinner } from '../components/ui'
import { MATCH_STATUS, PRIORITIES, REQUEST_STATUS } from '../lib/constants'

export default function MatchingResults() {
  const { requestId } = useParams()
  const { state, getMatchesForRequest, runMatching, busy } = useStore()
  const [rerunning, setRerunning] = useState(false)

  const req = state.requests.find((r) => r.requestId === requestId)
  const matches = useMemo(() => getMatchesForRequest(requestId), [getMatchesForRequest, requestId])

  useEffect(() => {
    // Auto-run matching if none exist yet
    if (req && matches.length === 0 && !busy) {
      runMatching(requestId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId])

  if (!req) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Request not found"
          message="This emergency request does not exist or has been removed."
          action={<Link to="/request/new" className="btn-primary">Create a new request</Link>}
        />
      </div>
    )
  }

  const markers = [
    { type: 'hospital', lat: req.latitude, lng: req.longitude, title: req.hospitalName, subtitle: `${req.city || ''} · hospital` },
    ...matches.filter((m) => m.donor).map((m, i) => ({
      lat: m.donor.latitude,
      lng: m.donor.longitude,
      title: `Donor #${i + 1} · ${m.donor.bloodGroup}`,
      subtitle: `~${m.distanceKm} km · score ${Math.round(m.matchScore * 100)}%`,
      available: m.donor.available,
      label: String(i + 1),
    })),
  ]

  const summary = PRIORITIES.find((p) => p.value === req.priority)?.label || req.priority
  const status = REQUEST_STATUS[req.status] || REQUEST_STATUS.open

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Request summary */}
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-ink">Match results</h1>
              <span className={`badge ${status.cls}`}>{status.label}</span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {req.bloodGroup} · {req.units} unit{req.units > 1 ? 's' : ''} · {req.hospitalName}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="btn-secondary !py-2"
              disabled={busy || rerunning}
              onClick={async () => { setRerunning(true); await runMatching(requestId); setRerunning(false) }}
            >
              {rerunning ? <Spinner label="Matching…" /> : 'Re-run matching'}
            </button>
            <Link to={`/requests/${requestId}`} className="btn-primary !py-2">Track request</Link>
          </div>
        </div>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
          <div><dt className="text-xs text-muted">Priority</dt><dd className="font-semibold text-ink">{summary}</dd></div>
          <div><dt className="text-xs text-muted">Required by</dt><dd className="font-semibold text-ink">{req.requiredAt ? new Date(req.requiredAt).toLocaleString() : '—'}</dd></div>
          <div><dt className="text-xs text-muted">Donors found</dt><dd className="font-semibold text-ink">{matches.length}</dd></div>
          <div><dt className="text-xs text-muted">Created</dt><dd className="font-semibold text-ink">{new Date(req.createdAt).toLocaleString()}</dd></div>
        </dl>
        <p className="mt-4 rounded-lg bg-info/5 border border-info/20 px-4 py-2.5 text-xs text-ink">
          Matching is a preliminary software filter. Blood-group compatibility, availability and distance are
          considered — blood-bank testing and crossmatching are still required before transfusion.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        {/* Ranked list */}
        <div className="lg:col-span-3">
          <SectionTitle title={`Ranked donors (${matches.length})`} subtitle="Sorted by match score — distance (60%) + availability (40%). Compatibility is a hard filter." />
          {busy && matches.length === 0 ? (
            <div className="card p-10 text-center"><Spinner label="Finding compatible donors…" /></div>
          ) : matches.length === 0 ? (
            <EmptyState
              title="No compatible donors found"
              message="No compatible available donors were found for this request. Try widening the search area or updating the request."
              action={<Link to="/request/new" className="btn-secondary">New request</Link>}
            />
          ) : (
            <div className="space-y-4">
              {matches.map((m, i) => <DonorCard key={m.matchId} match={m} rank={i + 1} />)}
            </div>
          )}
        </div>

        {/* Map */}
        <div className="lg:col-span-2">
          <SectionTitle title="Donor map" subtitle="Approximate positions only — exact addresses are hidden." />
          <MapView center={[req.latitude, req.longitude]} zoom={11} markers={markers} height="420px" />
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
            <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-primary" /> Hospital</span>
            <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-info" /> Available donor</span>
            <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-slate-400" /> Unavailable</span>
          </div>
          <p className="mt-3 text-xs text-muted">
            Donor response states: {Object.values(MATCH_STATUS).map((s) => s.label).join(' · ')}
          </p>
        </div>
      </div>
    </div>
  )
}
