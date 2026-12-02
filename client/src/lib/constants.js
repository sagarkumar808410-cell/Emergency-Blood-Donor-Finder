// Demo cities with representative coordinates (approximate, synthetic demo data)
export const CITIES = [
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  { name: 'Delhi', state: 'Delhi', lat: 28.6139, lng: 77.209 },
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867 },
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
]

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

// Preliminary red-cell compatibility matrix (software filter only —
// real transfusion requires blood-bank testing and crossmatching)
export const COMPATIBLE = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
}

export const PRIORITIES = [
  { value: 'critical', label: 'Critical — needed within 1 hour' },
  { value: 'urgent', label: 'Urgent — needed within 4 hours' },
  { value: 'routine', label: 'Routine — needed today' },
]

export const REQUEST_STATUS = {
  open: { label: 'Open', cls: 'bg-info/10 text-info' },
  fulfilled: { label: 'Fulfilled', cls: 'bg-success/10 text-success' },
  closed: { label: 'Closed', cls: 'bg-slate-100 text-muted' },
  cancelled: { label: 'Cancelled', cls: 'bg-slate-100 text-muted' },
}

export const MATCH_STATUS = {
  pending: { label: 'Pending', cls: 'bg-warning/10 text-warning' },
  accepted: { label: 'Accepted', cls: 'bg-success/10 text-success' },
  declined: { label: 'Declined', cls: 'bg-slate-100 text-muted' },
  expired: { label: 'Expired', cls: 'bg-slate-100 text-muted' },
}

export const CONSENT_STATUS = {
  none: { label: 'No consent', cls: 'bg-slate-100 text-muted' },
  granted: { label: 'Consent granted', cls: 'bg-success/10 text-success' },
  revoked: { label: 'Consent revoked', cls: 'bg-slate-100 text-muted' },
}
