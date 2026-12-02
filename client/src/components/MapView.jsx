import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const pin = (color, label) =>
  L.divIcon({
    className: 'll-pin',
    html: `<div style="background:${color};color:#fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);width:26px;height:26px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.35);border:2px solid #fff"><span style="transform:rotate(45deg);font-size:11px;font-weight:800">${label}</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
  })

export default function MapView({ center, zoom = 11, markers = [], height = '320px' }) {
  const ref = useRef(null)
  const mapRef = useRef(null)

  useEffect(() => {
    if (!ref.current || mapRef.current) return
    const map = L.map(ref.current, { scrollWheelZoom: false })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)
    map.setView(center, zoom)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.eachLayer((l) => {
      if (l instanceof L.Marker) map.removeLayer(l)
    })
    const pts = []
    for (const m of markers) {
      if (typeof m.lat !== 'number' || typeof m.lng !== 'number') continue
      const color = m.type === 'hospital' ? '#DC2626' : m.available === false ? '#94A3B8' : '#2563EB'
      const label = m.type === 'hospital' ? 'H' : (m.label || '+')
      L.marker([m.lat, m.lng], { icon: pin(color, label) })
        .addTo(map)
        .bindPopup(`<strong>${m.title || ''}</strong><br/>${m.subtitle || ''}`)
      pts.push([m.lat, m.lng])
    }
    if (pts.length > 1) map.fitBounds(pts, { padding: [30, 30], maxZoom: 13 })
    else if (pts.length === 1) map.setView(pts[0], Math.max(map.getZoom(), 11))
  }, [markers])

  return (
    <div
      ref={ref}
      style={{ height, width: '100%' }}
      className="rounded-xl overflow-hidden border border-slate-200 z-0"
    />
  )
}
