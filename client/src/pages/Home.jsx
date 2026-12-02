import { Link } from 'react-router-dom'
import MapView from '../components/MapView'
import { CITIES } from '../lib/constants'

const steps = [
  {
    n: '1',
    title: 'Create an emergency request',
    text: 'Enter the required blood group, units, hospital and location. Takes under a minute.',
  },
  {
    n: '2',
    title: 'We match compatible donors',
    text: 'Available donors are filtered by blood-group compatibility, then ranked by distance and availability.',
  },
  {
    n: '3',
    title: 'Coordinate with consent',
    text: 'Donors accept or decline privately. Contact details are shared only after explicit consent.',
  },
]

export default function Home() {
  const demoMarkers = [
    { type: 'hospital', lat: 19.096, lng: 72.867, title: 'City Hospital Blood Bank', subtitle: 'Mumbai · demo facility' },
    ...CITIES.slice(0, 6).map((c, i) => ({ lat: c.lat, lng: c.lng, title: `Donor area ${i + 1}`, subtitle: c.name, available: true, label: '+' })),
  ]

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-deep-red via-primary to-red-500 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-red-100">Emergency Blood Donor Finder</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
              Every Second Counts. Every Drop Matters.
            </h1>
            <p className="mt-4 text-lg text-red-50">
              BloodBridge connects hospitals in emergency with nearby, compatible and available blood donors —
              fast, private and consent-first.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/request/new" className="btn bg-white text-primary hover:bg-red-50 px-6 py-3 text-base">
                Create Emergency Request
              </Link>
              <Link to="/donate" className="btn border-2 border-white/70 text-white hover:bg-white/10 px-6 py-3 text-base">
                Become a Donor
              </Link>
            </div>
            <p className="mt-4 text-xs text-red-100">
              Demo build — all donors and facilities are simulated.
            </p>
          </div>
        </div>
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 right-40 h-64 w-64 rounded-full bg-black/10 blur-2xl" />
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-extrabold text-ink">How BloodBridge works</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="card p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-extrabold">{s.n}</span>
              <h3 className="mt-4 font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Map preview + privacy */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-ink">Location-aware matching</h2>
            <p className="mt-3 text-muted leading-relaxed">
              Donors are ranked by distance from the hospital using geographic coordinates.
              Maps show approximate positions only — exact donor addresses are never exposed.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-ink">
              <li className="flex gap-2"><span className="text-primary font-bold">✓</span> Blood-group compatibility filter</li>
              <li className="flex gap-2"><span className="text-primary font-bold">✓</span> Availability-aware ranking</li>
              <li className="flex gap-2"><span className="text-primary font-bold">✓</span> Consent-based contact reveal with expiry</li>
            </ul>
          </div>
          <MapView center={[19.05, 72.85]} zoom={5} markers={demoMarkers} height="340px" />
        </div>
      </section>

      {/* Clinical notice */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-warning/30 bg-warning/5 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-ink">A note on safety</h2>
          <p className="mt-2 text-sm text-muted leading-relaxed max-w-3xl">
            BloodBridge's matching is a preliminary software filter for coordination only. Actual transfusion
            requires qualified blood-bank verification, testing and crossmatching. BloodBridge does not determine
            clinical eligibility or guarantee safe donation.
          </p>
        </div>
      </section>
    </div>
  )
}
