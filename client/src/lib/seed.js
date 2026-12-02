import { BLOOD_GROUPS, CITIES } from './constants'

const jitter = (base, spread) => base + (Math.random() - 0.5) * spread
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)]

const FIRST = ['Aarav', 'Ananya', 'Arjun', 'Diya', 'Ishaan', 'Kavya', 'Krishna', 'Meera', 'Nikhil', 'Priya', 'Rahul', 'Sana', 'Vikram', 'Zoya', 'Rohan', 'Ishita', 'Kabir', 'Neha', 'Aditya', 'Pooja']
const LAST = ['Sharma', 'Verma', 'Patel', 'Mehta', 'Iyer', 'Reddy', 'Nair', 'Singh', 'Khan', 'Das', 'Joshi', 'Kulkarni', 'Rao', 'Chopra', 'Malhotra']

function donor(name, bloodGroup, city, available, phone) {
  return {
    donorId: `donor_${Math.random().toString(36).slice(2, 10)}`,
    name,
    bloodGroup,
    city: city.name,
    state: city.state,
    latitude: jitter(city.lat, 0.12),
    longitude: jitter(city.lng, 0.12),
    area: `${rand(['Andheri', 'Koramangala', 'Indiranagar', 'Whitefield', 'Powai', 'Hinjewadi', 'Baner', 'Connaught Place', 'Karol Bagh', 'Anna Nagar', 'Banjara Hills', 'Salt Lake', 'Satellite', 'Vaishali', 'Malviya Nagar'])}`,
    available,
    availabilityWindows: ['Any time today', 'Evenings 5–9 PM', 'Weekends'],
    consentSettings: { shareContact: false },
    lastDonationAt: rand([null, null, '2025-11-02', '2025-10-18', '2025-09-30']),
    createdAt: '2025-10-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    // Private — never returned by match APIs
    phone,
    email: `${name.toLowerCase().replace(/\s/g, '.')}@demo.bloodbridge`,
  }
}

// ~45 simulated donors spread across cities
function seedDonors() {
  const donors = []
  for (const city of CITIES) {
    const count = 3 + Math.floor(Math.random() * 3)
    for (let j = 0; j < count; j++) {
      const name = `${rand(FIRST)} ${rand(LAST)}`
      donors.push(
        donor(
          name,
          rand(BLOOD_GROUPS),
          city,
          Math.random() < 0.62,
          `+91 9${Math.floor(100000000 + Math.random() * 899999999)}`
        )
      )
    }
  }
  // Ensure a few guaranteed near-hospital donors for the demo (Mumbai)
  const guaranteed = [
    donor('Demo Donor A+', 'A+', CITIES[0], true, '+91 9000000001'),
    donor('Demo Donor O-', 'O-', CITIES[0], true, '+91 9000000002'),
    donor('Demo Donor B+', 'B+', CITIES[0], true, '+91 9000000003'),
    donor('Demo Donor AB+', 'AB+', CITIES[0], false, '+91 9000000004'),
  ]
  donors.push(...guaranteed)
  return donors
}

const seedRequests = [
  {
    requestId: 'req_seed_001',
    requesterId: 'user_requester',
    requesterName: 'City Hospital — Blood Bank',
    bloodGroup: 'O-',
    units: 2,
    hospitalName: 'City Hospital Blood Bank',
    hospitalAddress: 'Marine Drive, Mumbai',
    latitude: CITIES[0].lat + 0.02,
    longitude: CITIES[0].lng - 0.01,
    priority: 'critical',
    requiredAt: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
    notes: 'Post-surgery patient needs O- urgently.',
    status: 'open',
    createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
  },
]

export function buildSeedState() {
  return {
    users: [
      {
        uid: 'user_admin',
        displayName: 'Admin User',
        email: 'admin@bloodbridge.demo',
        role: 'admin',
        accountStatus: 'active',
        createdAt: '2025-10-01T00:00:00Z',
      },
      {
        uid: 'user_donor',
        displayName: 'Demo Donor',
        email: 'donor@bloodbridge.demo',
        role: 'donor',
        accountStatus: 'active',
        createdAt: '2025-10-01T00:00:00Z',
      },
      {
        uid: 'user_requester',
        displayName: 'Demo Requester',
        email: 'requester@bloodbridge.demo',
        role: 'requester',
        accountStatus: 'active',
        createdAt: '2025-10-01T00:00:00Z',
      },
    ],
    donors: seedDonors(),
    requests: seedRequests,
    matches: [],
    responses: [],
    consents: [],
    auditLogs: [],
    sessionUid: null,
  }
}

// Attach a donor profile to the demo donor account so login shows data
export function attachDemoDonorProfile(state) {
  const demo = state.donors.find((d) => d.name === 'Demo Donor O-')
  if (demo) {
    demo.ownerUid = 'user_donor'
    demo.name = 'Demo Donor'
    demo.bloodGroup = 'O-'
    demo.city = 'Mumbai'
    demo.state = 'Maharashtra'
    demo.available = true
  }
  return state
}
