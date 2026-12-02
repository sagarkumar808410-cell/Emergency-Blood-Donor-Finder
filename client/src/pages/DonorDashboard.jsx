import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import DonorCard from '../components/DonorCard'
import { ConfirmDialog, EmptyState, SectionTitle, Spinner, StatusBadge } from '../components/ui'
import { PRIORITIES } from '../lib/constants'

export default function DonorDashboard() {
  const { sessionUser, myDonor, state, busy, updateAvailability, respondToMatch, setConsent } = useStore()
  const [confirmAvail, setConfirmAvail] = useState(null)
  const [notice, setNotice] = useState('')

  const incoming = useMemo(() => {
    if (!myDonor) return []
    return state.matches
      .filter((m) => m.donorId === myDonor.donorId)
      .map((m) => {
        const req = state.requests.find((r) => r.requestId === m.requestId)
        return { ...m, request: req }
      })
      .sort((a, b) => (a.responseStatus === 'pending' ? -1 : 1) - (b.responseStatus === 'pending' ? -1 : 1))
  }, [state.matches, state.requests, myDonor])

  if (!sessionUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <EmptyState
          title="Please log in"
          message="You need a donor account to view your dashboard."
          action={<Link to="/login" className="btn-primary">Log in</Link>}
        />
      </div>
    )
  }

  if (!myDonor) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <EmptyState
          title="Complete your donor profile"
          message="Register as a donor to start receiving emergency requests near you."
          action={<Link to="/donate" className="btn-primary">Become a donor</Link>}
        />
      </div>
    )
  }

  const pending = incoming.filter((m) => m.responseStatus === 'pending')
  const accepted = incoming.filter((m) => m.responseStatus === 'accepted')
  const history = incoming.filter((m) => m.responseStatus !== 'pending' && m.responseStatus !== 'accepted')

  const toggleAvailability = async () => {
    setConfirmAvail(null)
    await updateAvailability(!myDonor.available)
    setNotice(myDonor.available ? 'You are now marked as Unavailable.' : 'You are now marked as Available.')
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Donor Dashboard</h1>
          <p className="text-sm text-muted">Welcome, {myDonor.name}</p>
        </div>
        <Link to="/donate" className="btn-secondary">Edit profile</Link>
      </div>

      {/* Profile summary */}
      <div className="card mt-6 grid gap-4 p-6 sm:grid-cols-4">
        <div>
          <p className="text-xs text-muted">Blood group</p>
          <p className="mt-1 text-xl font-extrabold text-ink">{myDonor.bloodGroup}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Location</p>
          <p className="mt-1 font-semibold text-ink">{myDonor.city}{myDonor.area ? ` · ${myDonor.area}` : ''}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Status</p>
          <p className={`mt-1 badge ${myDonor.available ? 'bg-success/10 text-success' : 'bg-slate-100 text-muted'}`}>
            {myDonor.available ? 'Available now' : 'Unavailable'}
          </p>
        </div>
        <div className="flex items-end">
          <button className={myDonor.available ? 'btn-secondary' : 'btn-primary'} onClick={() => setConfirmAvail(true)}>
            {myDonor.available ? 'Mark unavailable' : 'Mark available'}
          </button>
        </div>
      </div>
      {notice && <p className="mt-3 text-sm font-medium text-success">{notice}</p>}

      {/* Incoming requests */}
      <div className="mt-10">
        <SectionTitle title="Incoming requests" subtitle="Compatible emergency requests near you. Respond quickly — donors who respond first are prioritized." />
        {pending.length === 0 && accepted.length === 0 ? (
          <EmptyState
            title="No pending requests"
            message="When an emergency request matches your blood group and location, it will appear here."
          />
        ) : (
          <div className="space-y-4">
            {[...pending, ...accepted].map((m) => (
              <DonorCard
                key={m.matchId}
                match={{
                  ...m,
                  donor: {
                    donorId: myDonor.donorId,
                    name: 'Anonymous requester',
                    bloodGroup: myDonor.bloodGroup,
                    city: m.request?.hospitalAddress?.split(',').pop()?.trim() || 'Nearby hospital',
                    area: m.request?.hospitalName,
                    availabilityWindows: ['Emergency'],
                    lastDonationAt: myDonor.lastDonationAt,
                    available: true,
                  },
                  distanceKm: m.distanceKm,
                  matchScore: m.matchScore,
                  responseStatus: m.responseStatus,
                  consentStatus: m.consentStatus,
                  consentExpiresAt: m.consentExpiresAt,
                  consentActive: m.consentStatus === 'granted' && m.consentExpiresAt && new Date(m.consentExpiresAt) > new Date(),
                }}
                rank={0}
                busy={busy}
                onRespond={(accept) => respondToMatch(m.matchId, accept)}
                onConsent={(grant) => setConsent(m.matchId, grant)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Request summary inside card header — show request context */}
      {(pending.length > 0 || accepted.length > 0) && (
        <div className="mt-4 space-y-2">
          {[...pending, ...accepted].map((m) => m.request && (
            <div key={m.matchId} className="text-xs text-muted">
              Request: {m.request.bloodGroup} × {m.request.units} units · {PRIORITIES.find(p => p.value === m.request.priority)?.label || m.request.priority} · {m.request.hospitalName}
            </div>
          ))}
        </div>
      )}

      {/* History */}
      <div className="mt-10">
        <SectionTitle title="Response history" />
        {history.length === 0 ? (
          <p className="text-sm text-muted">No responses yet.</p>
        ) : (
          <div className="card divide-y divide-slate-100">
            {history.map((m) => (
              <div key={m.matchId} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <div>
                  <span className="font-medium text-ink">{m.request?.bloodGroup} request</span>
                  <span className="text-muted"> · {m.request?.hospitalName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge kind="match" value={m.responseStatus} />
                  {m.responseStatus === 'accepted' && <StatusBadge kind="consent" value={m.consentStatus} />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmAvail !== null}
        title={myDonor.available ? 'Mark yourself unavailable?' : 'Mark yourself available?'}
        message={myDonor.available
          ? 'You will stop receiving new emergency request alerts until you mark yourself available again.'
          : 'You will start receiving emergency request alerts that match your blood group and location.'}
        confirmLabel={myDonor.available ? 'Mark unavailable' : 'Mark available'}
        onConfirm={toggleAvailability}
        onCancel={() => setConfirmAvail(null)}
      />
      {busy && <div className="mt-4"><Spinner /></div>}
    </div>
  )
}
