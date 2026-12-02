import { useMemo, useState } from 'react'
import { useStore } from '../store/StoreContext'
import { EmptyState } from '../components/ui'
import { REQUEST_STATUS } from '../lib/constants'

export default function AdminDashboard() {
  const { state, sessionUser } = useStore()
  const [tab, setTab] = useState('requests')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const counts = useMemo(() => ({
    users: state.users.length,
    donors: state.donors.length,
    availableDonors: state.donors.filter((d) => d.available).length,
    requests: state.requests.length,
    openRequests: state.requests.filter((r) => r.status === 'open').length,
    matches: state.matches.length,
    pendingResponses: state.matches.filter((m) => m.responseStatus === 'pending').length,
    consentsGranted: state.matches.filter((m) => m.consentStatus === 'granted').length,
  }), [state])

  const q = query.toLowerCase()
  const users = state.users.filter((u) => !q || u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
  const donors = state.donors.filter((d) => !q || d.name.toLowerCase().includes(q) || d.bloodGroup.toLowerCase().includes(q) || d.city.toLowerCase().includes(q))
  const requests = state.requests.filter((r) =>
    (statusFilter === 'all' || r.status === statusFilter) &&
    (!q || r.hospitalName.toLowerCase().includes(q) || r.bloodGroup.toLowerCase().includes(q) || r.requestId.toLowerCase().includes(q))
  )
  const audits = state.auditLogs.slice(0, 30)

  if (sessionUser && sessionUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <EmptyState title="Access restricted" message="This area is available to administrator accounts only." />
      </div>
    )
  }

  const tabs = [
    { id: 'requests', label: `Requests (${state.requests.length})` },
    { id: 'donors', label: `Donors (${state.donors.length})` },
    { id: 'users', label: `Users (${state.users.length})` },
    { id: 'audit', label: 'Audit log' },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Admin Dashboard</h1>
          <p className="text-sm text-muted">Demo data overview — all records are simulated.</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['Users', counts.users], ['Donors', counts.donors], ['Available', counts.availableDonors],
          ['Requests', counts.requests], ['Open requests', counts.openRequests], ['Pending responses', counts.pendingResponses],
        ].map(([label, val]) => (
          <div key={label} className="card p-4">
            <p className="text-xs text-muted">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{val}</p>
          </div>
        ))}
      </div>

      {/* Tabs + search */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${tab === t.id ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {tab === 'requests' && (
            <select className="input !w-auto !py-2 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              {Object.keys(REQUEST_STATUS).map((s) => <option key={s} value={s}>{REQUEST_STATUS[s].label}</option>)}
            </select>
          )}
          {tab !== 'audit' && (
            <input className="input !w-56 !py-2 text-sm" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} />
          )}
        </div>
      </div>

      {/* Tables */}
      <div className="card mt-4 overflow-hidden">
        {tab === 'requests' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 bg-page text-left text-xs uppercase text-muted">
                <th className="px-5 py-3">ID</th><th className="px-5 py-3">Blood</th><th className="px-5 py-3">Hospital</th><th className="px-5 py-3">Priority</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Matches</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => {
                  const st = REQUEST_STATUS[r.status] || REQUEST_STATUS.open
                  const mc = state.matches.filter((m) => m.requestId === r.requestId)
                  return (
                    <tr key={r.requestId}>
                      <td className="px-5 py-3 font-mono text-xs text-muted">{r.requestId}</td>
                      <td className="px-5 py-3 font-bold text-ink">{r.bloodGroup} ×{r.units}</td>
                      <td className="px-5 py-3">{r.hospitalName}<span className="block text-xs text-muted">{r.city}</span></td>
                      <td className="px-5 py-3 text-muted">{r.priority}</td>
                      <td className="px-5 py-3"><span className={`badge ${st.cls}`}>{st.label}</span></td>
                      <td className="px-5 py-3 text-muted">{mc.length} ({mc.filter(m=>m.responseStatus==='accepted').length} accepted)</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'donors' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 bg-page text-left text-xs uppercase text-muted">
                <th className="px-5 py-3">Name</th><th className="px-5 py-3">Blood</th><th className="px-5 py-3">City</th><th className="px-5 py-3">Area</th><th className="px-5 py-3">Available</th><th className="px-5 py-3">Last donation</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {donors.map((d) => (
                  <tr key={d.donorId}>
                    <td className="px-5 py-3 font-medium text-ink">{d.name}</td>
                    <td className="px-5 py-3"><span className="badge bg-ink text-white">{d.bloodGroup}</span></td>
                    <td className="px-5 py-3">{d.city}</td>
                    <td className="px-5 py-3 text-muted">{d.area || '—'}</td>
                    <td className="px-5 py-3"><span className={`badge ${d.available ? 'bg-success/10 text-success' : 'bg-slate-100 text-muted'}`}>{d.available ? 'Yes' : 'No'}</span></td>
                    <td className="px-5 py-3 text-muted">{d.lastDonationAt || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 bg-page text-left text-xs uppercase text-muted">
                <th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Joined</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.uid}>
                    <td className="px-5 py-3 font-medium text-ink">{u.displayName}</td>
                    <td className="px-5 py-3 text-muted">{u.email}</td>
                    <td className="px-5 py-3"><span className="badge bg-info/10 text-info">{u.role}</span></td>
                    <td className="px-5 py-3"><span className="badge bg-success/10 text-success">{u.accountStatus}</span></td>
                    <td className="px-5 py-3 text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'audit' && (
          <div className="divide-y divide-slate-100">
            {audits.map((a) => (
              <div key={a.eventId} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <div>
                  <span className="font-semibold text-ink">{a.action}</span>
                  <span className="text-muted"> · {a.actorUid} → {a.targetId}</span>
                </div>
                <span className="text-xs text-muted">{new Date(a.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="mt-4 text-xs text-muted">Simulated demo records only — no real patient or donor data.</p>
    </div>
  )
}
