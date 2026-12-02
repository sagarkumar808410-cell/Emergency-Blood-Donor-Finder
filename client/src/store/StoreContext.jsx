import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { buildSeedState, attachDemoDonorProfile } from '../lib/seed'
import { COMPATIBLE } from '../lib/constants'
import { haversineKm, distanceScore } from '../lib/geo'

const StoreContext = createContext(null)
const STORAGE_KEY = 'bloodbridge_state_v1'

const delay = (ms = 450) => new Promise((r) => setTimeout(r, ms))
const uid = (p) => `${p}_${Math.random().toString(36).slice(2, 10)}`

// Stable ~1km jitter per donor so public map positions don't flicker between renders
const jitterCache = new Map()
function approxPosition(donor) {
  if (!jitterCache.has(donor.donorId)) {
    const seedNum = [...donor.donorId].reduce((a, c) => a + c.charCodeAt(0), 0)
    const j = (n) => (((seedNum * (n + 3) * 2654435761) % 1000) / 1000 - 0.5) * 0.02
    jitterCache.set(donor.donorId, { lat: donor.latitude + j(1), lng: donor.longitude + j(2) })
  }
  return jitterCache.get(donor.donorId)
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.users) && Array.isArray(parsed.donors)) {
        return parsed
      }
    }
  } catch {
    /* corrupted storage — reseed */
  }
  return attachDemoDonorProfile(buildSeedState())
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage full — ignore */
    }
  }, [state])

  const update = useCallback((fn) => {
    setState((s) => {
      const copy = structuredClone(s)
      fn(copy)
      return copy
    })
  }, [])

  const audit = (s, actorUid, action, targetId, metadata = {}) => {
    s.auditLogs.unshift({
      eventId: uid('evt'),
      actorUid,
      action,
      targetId,
      timestamp: new Date().toISOString(),
      metadata,
    })
    s.auditLogs = s.auditLogs.slice(0, 200)
  }

  // ---------- Auth ----------
  const login = useCallback(async (email, _password) => {
    setBusy(true)
    await delay(500)
    const s = loadState()
    const user = s.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    // Hackathon demo: any password works for seeded accounts; new accounts store a flag
    if (!user) {
      setBusy(false)
      return { ok: false, error: 'No account found for this email. Please register first.' }
    }
    update((st) => {
      st.sessionUid = user.uid
      audit(st, user.uid, 'login', user.uid)
    })
    setBusy(false)
    return { ok: true, user }
  }, [update])

  const register = useCallback(async (payload) => {
    setBusy(true)
    await delay(600)
    const exists = loadState().users.some(
      (u) => u.email.toLowerCase() === payload.email.toLowerCase()
    )
    if (exists) {
      setBusy(false)
      return { ok: false, error: 'An account with this email already exists.' }
    }
    const newUser = {
      uid: uid('user'),
      displayName: payload.name,
      email: payload.email,
      role: 'donor',
      accountStatus: 'active',
      createdAt: new Date().toISOString(),
    }
    const newDonor = {
      donorId: uid('donor'),
      ownerUid: newUser.uid,
      name: payload.name,
      bloodGroup: payload.bloodGroup,
      city: payload.city,
      state: payload.state,
      latitude: payload.latitude,
      longitude: payload.longitude,
      area: payload.area || payload.city,
      available: payload.available ?? true,
      availabilityWindows: payload.availabilityWindows || ['Any time'],
      consentSettings: { shareContact: false },
      lastDonationAt: null,
      phone: payload.phone || null,
      email: payload.email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    update((s) => {
      s.users.push(newUser)
      s.donors.push(newDonor)
      s.sessionUid = newUser.uid
      audit(s, newUser.uid, 'register', newDonor.donorId)
    })
    setBusy(false)
    return { ok: true, user: newUser }
  }, [update])

  const logout = useCallback(() => {
    update((s) => {
      s.sessionUid = null
    })
  }, [update])

  // ---------- Donor profile ----------
  const updateDonorProfile = useCallback(
    async (donorPatch) => {
      setBusy(true)
      await delay(350)
      update((s) => {
        const uidNow = s.sessionUid
        const donor = s.donors.find((d) => d.ownerUid === uidNow) || s.donors.find((d) => d.donorId === donorPatch.donorId)
        if (!donor) return
        Object.assign(donor, donorPatch, { updatedAt: new Date().toISOString() })
        const user = s.users.find((u) => u.uid === uidNow)
        if (user && donorPatch.name) user.displayName = donorPatch.name
        audit(s, uidNow, 'update_profile', donor.donorId)
      })
      setBusy(false)
      return { ok: true }
    },
    [update]
  )

  const updateAvailability = useCallback(
    async (available) => {
      setBusy(true)
      await delay(300)
      update((s) => {
        const donor = s.donors.find((d) => d.ownerUid === s.sessionUid)
        if (donor) {
          donor.available = available
          donor.updatedAt = new Date().toISOString()
        }
        audit(s, s.sessionUid, available ? 'go_available' : 'go_unavailable', donor?.donorId)
      })
      setBusy(false)
      return { ok: true }
    },
    [update]
  )

  // ---------- Requests ----------
  const createRequest = useCallback(
    async (payload) => {
      setBusy(true)
      await delay(600)
      const req = {
        requestId: uid('req'),
        requesterId: state.sessionUid || 'user_requester',
        requesterName: payload.requesterName || 'Demo Requester',
        bloodGroup: payload.bloodGroup,
        units: Number(payload.units),
        hospitalName: payload.hospitalName,
        hospitalAddress: payload.hospitalAddress || '',
        latitude: payload.latitude,
        longitude: payload.longitude,
        priority: payload.priority,
        requiredAt: payload.requiredAt,
        notes: payload.notes || '',
        status: 'open',
        createdAt: new Date().toISOString(),
      }
      update((s) => {
        s.requests.unshift(req)
        audit(s, req.requesterId, 'create_request', req.requestId)
      })
      setBusy(false)
      return { ok: true, request: req }
    },
    [state.sessionUid, update]
  )

  // Matching engine — mirrors the TRD algorithm:
  // compatibility filter → availability filter → haversine distance →
  // score = distance*0.6 + availability*0.4 → top-N
  const runMatching = useCallback(
    async (requestId, topN = 10) => {
      setBusy(true)
      await delay(700)
      const result = { ok: false }
      update((s) => {
        const req = s.requests.find((r) => r.requestId === requestId)
        if (!req) return
        const compatibleGroups = COMPATIBLE[req.bloodGroup] || []
        const eligible = s.donors.filter(
          (d) =>
            compatibleGroups.includes(d.bloodGroup) &&
            d.available &&
            typeof d.latitude === 'number' &&
            typeof d.longitude === 'number'
        )
        const scored = eligible.map((d) => {
          const km = haversineKm(req.latitude, req.longitude, d.latitude, d.longitude)
          const dScore = distanceScore(km, 150)
          const aScore = d.available ? 1 : 0
          const matchScore = dScore * 0.6 + aScore * 0.4
          return { donor: d, distanceKm: km, matchScore }
        })
        scored.sort((a, b) => b.matchScore - a.matchScore)
        const top = scored.slice(0, topN)
        // Remove old matches for this request and re-create
        s.matches = s.matches.filter((m) => m.requestId !== requestId)
        for (const m of top) {
          s.matches.push({
            matchId: uid('match'),
            requestId,
            donorId: m.donor.donorId,
            distanceKm: Math.round(m.distanceKm * 10) / 10,
            matchScore: Math.round(m.matchScore * 100) / 100,
            responseStatus: 'pending',
            consentStatus: 'none',
            consentExpiresAt: null,
            createdAt: new Date().toISOString(),
          })
        }
        audit(s, req.requesterId, 'run_matching', requestId, { matches: top.length })
        result.ok = true
        result.count = top.length
      })
      setBusy(false)
      return result
    },
    [update]
  )

  // ---------- Donor responses & consent ----------
  const respondToMatch = useCallback(
    async (matchId, accept) => {
      setBusy(true)
      await delay(400)
      update((s) => {
        const m = s.matches.find((x) => x.matchId === matchId)
        if (!m) return
        m.responseStatus = accept ? 'accepted' : 'declined'
        s.responses.unshift({
          responseId: uid('resp'),
          matchId,
          donorId: m.donorId,
          requestId: m.requestId,
          response: accept ? 'accept' : 'decline',
          respondedAt: new Date().toISOString(),
        })
        audit(s, m.donorId, accept ? 'accept_request' : 'decline_request', matchId)
      })
      setBusy(false)
      return { ok: true }
    },
    [update]
  )

  const setConsent = useCallback(
    async (matchId, grant) => {
      setBusy(true)
      await delay(400)
      update((s) => {
        const m = s.matches.find((x) => x.matchId === matchId)
        if (!m) return
        m.consentStatus = grant ? 'granted' : 'revoked'
        m.consentExpiresAt = grant
          ? new Date(Date.now() + 4 * 3600 * 1000).toISOString()
          : null
        s.consents.unshift({
          consentId: uid('consent'),
          matchId,
          donorId: m.donorId,
          action: grant ? 'grant' : 'revoke',
          timestamp: new Date().toISOString(),
        })
        audit(s, m.donorId, grant ? 'grant_consent' : 'revoke_consent', matchId)
      })
      setBusy(false)
      return { ok: true }
    },
    [update]
  )

  // Privacy-safe match payload: no phone, no exact coords beyond ~1km jitter
  const getMatchesForRequest = useCallback(
    (requestId) => {
      const matches = state.matches
        .filter((m) => m.requestId === requestId)
        .map((m) => {
          const donor = state.donors.find((d) => d.donorId === m.donorId)
          const consentActive =
            m.consentStatus === 'granted' &&
            m.consentExpiresAt &&
            new Date(m.consentExpiresAt) > new Date()
          return {
            ...m,
            donor: donor
              ? {
                  donorId: donor.donorId,
                  name: donor.name,
                  bloodGroup: donor.bloodGroup,
                  city: donor.city,
                  area: donor.area,
                  availabilityWindows: donor.availabilityWindows,
                  lastDonationAt: donor.lastDonationAt,
                  available: donor.available,
                  // Approximate public position — exact coords never exposed
                  ...approxPosition(donor),
                  phone: consentActive ? donor.phone : null,
                  email: consentActive ? donor.email : null,
                }
              : null,
            consentActive,
          }
        })
        .sort((a, b) => b.matchScore - a.matchScore)
      return matches
    },
    [state.matches, state.donors]
  )

  const value = useMemo(
    () => ({
      state,
      busy,
      sessionUser: state.users.find((u) => u.uid === state.sessionUid) || null,
      myDonor: state.donors.find((d) => d.ownerUid === state.sessionUid) || null,
      login,
      register,
      logout,
      updateDonorProfile,
      updateAvailability,
      createRequest,
      runMatching,
      respondToMatch,
      setConsent,
      getMatchesForRequest,
    }),
    [
      state,
      busy,
      login,
      register,
      logout,
      updateDonorProfile,
      updateAvailability,
      createRequest,
      runMatching,
      respondToMatch,
      setConsent,
      getMatchesForRequest,
    ]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
