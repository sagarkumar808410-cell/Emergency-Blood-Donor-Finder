import { Link } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import { EmptyState, SectionTitle } from '../components/ui'
import { PRIORITIES, REQUEST_STATUS } from '../lib/constants'

export default function RequesterDashboard() {
  const { state, sessionUser } = useStore()

  const myRequests = state.requests
    .filter((r) => !sessionUser || r.requesterId === sessionUser.uid || sessionUser.role === 'admin')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">My Requests</h1>
          <p className="text-sm text-muted">Track emergency blood requests and donor responses.</p>
        </div>
        <Link to="/request/new" className="btn-primary">New emergency request</Link>
      </div>

      <div className="mt-8">
        <SectionTitle title="All requests" subtitle="Demo data includes simulated requests for showcase." />
        {myRequests.length === 0 ? (
          <EmptyState
            title="No requests yet"
            message="Create your first emergency blood request to find compatible donors."
            action={<Link to="/request/new" className="btn-primary">Create request</Link>}
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-page text-left text-xs uppercase tracking-wide text-muted">
                    <th className="px-5 py-3 font-semibold">Request</th>
                    <th className="px-5 py-3 font-semibold">Blood</th>
                    <th className="px-5 py-3 font-semibold">Hospital</th>
                    <th className="px-5 py-3 font-semibold">Priority</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Created</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myRequests.map((r) => {
                    const st = REQUEST_STATUS[r.status] || REQUEST_STATUS.open
                    const matches = state.matches.filter((m) => m.requestId === r.requestId)
                    const accepted = matches.filter((m) => m.responseStatus === 'accepted').length
                    return (
                      <tr key={r.requestId} className="hover:bg-page/60">
                        <td className="px-5 py-3 font-mono text-xs text-muted">{r.requestId}</td>
                        <td className="px-5 py-3 font-bold text-ink">{r.bloodGroup} ×{r.units}</td>
                        <td className="px-5 py-3 text-ink">{r.hospitalName}</td>
                        <td className="px-5 py-3 text-muted">{PRIORITIES.find((p) => p.value === r.priority)?.label?.split('—')[0].trim() || r.priority}</td>
                        <td className="px-5 py-3"><span className={`badge ${st.cls}`}>{st.label}</span></td>
                        <td className="px-5 py-3 text-muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Link to={`/requests/${r.requestId}/matches`} className="text-xs font-semibold text-info hover:underline">
                              Matches{matches.length ? ` (${matches.length})` : ''}
                            </Link>
                            {accepted > 0 && <span className="badge bg-success/10 text-success">{accepted} accepted</span>}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
