import { StatusBadge } from './ui'

const bloodColor = (bg) => {
  if (bg === 'O-') return 'bg-red-700'
  if (bg === 'O+') return 'bg-red-500'
  return 'bg-ink'
}

export default function DonorCard({ match, rank, onRespond, onConsent, busy }) {
  const d = match.donor
  if (!d) return null
  const consentActive = match.consentActive

  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-12 w-12 items-center justify-center rounded-xl text-white font-extrabold text-sm ${bloodColor(d.bloodGroup)}`}>
            {d.bloodGroup}
          </span>
          <div>
            <h3 className="font-bold text-ink">{d.name}</h3>
            <p className="text-xs text-muted">
              {d.city}{d.area ? ` · ${d.area}` : ''} · ~{match.distanceKm} km away
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge bg-info/10 text-info" title="Match score">Score {Math.round(match.matchScore * 100)}%</span>
          <StatusBadge kind="match" value={match.responseStatus} />
          {match.responseStatus === 'accepted' && <StatusBadge kind="consent" value={match.consentStatus} />}
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted">Availability</dt>
          <dd className="font-medium text-ink">{d.available ? 'Available now' : 'Unavailable'}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Windows</dt>
          <dd className="font-medium text-ink">{d.availabilityWindows?.[0] || '—'}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Last donation</dt>
          <dd className="font-medium text-ink">{d.lastDonationAt || 'No record'}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Rank</dt>
          <dd className="font-medium text-ink">#{rank}</dd>
        </div>
      </dl>

      {/* Privacy-first contact area */}
      <div className="mt-4 rounded-lg border border-slate-200 bg-page p-3">
        {consentActive && (d.phone || d.email) ? (
          <div className="text-sm">
            <p className="font-semibold text-success">Contact authorized</p>
            <p className="text-ink mt-1">
              {d.phone && <span className="mr-4">📞 {d.phone}</span>}
              {d.email && <span>✉ {d.email}</span>}
            </p>
            <p className="text-xs text-muted mt-1">Relay expires {new Date(match.consentExpiresAt).toLocaleTimeString()}</p>
          </div>
        ) : (
          <p className="text-xs text-muted">
            Contact details are hidden until the donor explicitly consents to share them for this request.
          </p>
        )}
      </div>

      {(onRespond || onConsent) && match.responseStatus === 'pending' && (
        <div className="mt-4 flex gap-2">
          {onRespond && (
            <>
              <button className="btn-primary flex-1" disabled={busy} onClick={() => onRespond(true)}>Accept request</button>
              <button className="btn-secondary flex-1" disabled={busy} onClick={() => onRespond(false)}>Decline</button>
            </>
          )}
        </div>
      )}
      {onConsent && match.responseStatus === 'accepted' && (
        <div className="mt-4">
          {consentActive ? (
            <button className="btn-secondary w-full" disabled={busy} onClick={() => onConsent(false)}>
              Revoke contact sharing
            </button>
          ) : (
            <button className="btn-primary w-full" disabled={busy} onClick={() => onConsent(true)}>
              Share my contact details for this request
            </button>
          )}
        </div>
      )}
    </article>
  )
}
