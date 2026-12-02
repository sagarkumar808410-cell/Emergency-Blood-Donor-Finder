export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 4.5 6.2 4.5c2.2 0 3.6 1.2 4.4 2.6.8-1.4 2.2-2.6 4.4-2.6 3.9 0 5.8 4.1 4.2 7.2C19.5 16.3 12 21 12 21z" />
                </svg>
              </span>
              <span className="text-lg font-extrabold text-ink">Life<span className="text-primary">Link</span></span>
            </div>
            <p className="mt-3 text-sm text-muted max-w-xs">
              Every Second Counts. Every Drop Matters.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-ink">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><a href="/request/new" className="hover:text-primary">Emergency Request</a></li>
              <li><a href="/donate" className="hover:text-primary">Become a Donor</a></li>
              <li><a href="/login" className="hover:text-primary">Log in</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-ink">Important</h4>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              BloodBridge is a hackathon prototype using simulated donor data. Matches are preliminary only —
              blood-bank testing and crossmatching are required before any transfusion. BloodBridge does not
              determine clinical eligibility.
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-muted">
          © 2026 BloodBridge — Team -- codex5
        </div>
      </div>
    </footer>
  )
}
