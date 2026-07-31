import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { useComplaintStore } from '../../store';
import { generateMockComplaints } from '../../services/api';

// Fix leaflet default icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e',
};

function createMarkerIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width: 24px; height: 24px; border-radius: 50%;
      background: ${color}; border: 3px solid white;
      box-shadow: 0 4px 12px ${color}60;
      display: flex; align-items: center; justify-content: center;
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

export default function MapView() {
  const { complaints, setComplaints } = useComplaintStore();

  useEffect(() => {
    if (complaints.length === 0) setComplaints(generateMockComplaints(30) as any);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>🗺️ Interactive Complaint Map</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Real-time complaint locations with priority heatmap
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {Object.entries(PRIORITY_COLORS).map(([p, c]) => (
            <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: `${c}15`, border: `1px solid ${c}30` }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: c, textTransform: 'capitalize' }}>{p}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Map */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ borderRadius: 20, overflow: 'hidden', boxShadow: 'var(--glass-shadow-lg)', height: '65vh' }}
      >
        <MapContainer
          center={[10.8505, 76.2711]}
          zoom={12}
          style={{ width: '100%', height: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          {complaints.map(complaint => (
            <Marker
              key={complaint.id}
              position={[complaint.location.lat, complaint.location.lng]}
              icon={createMarkerIcon(PRIORITY_COLORS[complaint.priority])}
            >
              <Popup>
                <div style={{ minWidth: 200 }}>
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>{complaint.title}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 4 }}>{complaint.id}</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 20, background: `${PRIORITY_COLORS[complaint.priority]}20`, color: PRIORITY_COLORS[complaint.priority], fontSize: '0.7rem', fontWeight: 700 }}>
                      {complaint.priority.toUpperCase()}
                    </span>
                    <span style={{ padding: '2px 8px', borderRadius: 20, background: 'rgba(79,70,229,0.1)', color: '#4f46e5', fontSize: '0.7rem' }}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 6 }}>
                    📍 {complaint.location.address}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Heatmap circles */}
          {complaints.filter(c => c.priority === 'critical').map(c => (
            <Circle
              key={`circle-${c.id}`}
              center={[c.location.lat, c.location.lng]}
              radius={500}
              pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.1, weight: 1 }}
            />
          ))}
        </MapContainer>
      </motion.div>

      {/* Stats below map */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {[
          { label: 'Total on Map', value: complaints.length, color: '#4f46e5' },
          { label: 'Critical', value: complaints.filter(c => c.priority === 'critical').length, color: '#ef4444' },
          { label: 'Active Officers', value: 23, color: '#10b981' },
          { label: 'Resolved Today', value: 12, color: '#8b5cf6' },
        ].map(stat => (
          <div key={stat.label} style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px)', border: 'var(--glass-border)', borderRadius: 16, padding: '16px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
