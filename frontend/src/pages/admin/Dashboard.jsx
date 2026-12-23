import { useEffect, useState } from 'react';
import api, { errorInfo } from '../../api';

const TILES = [
  ['totalRooms', 'Total rooms'],
  ['availableRooms', 'Available today'],
  ['occupiedRooms', 'Occupied today'],
  ['maintenanceRooms', 'Under maintenance'],
  ['pendingBookings', 'Pending requests'],
  ['approvedBookings', 'Approved bookings'],
  ['rejectedBookings', 'Rejected bookings'],
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/dashboard').then((r) => setStats(r.data)).catch((e) => setError(errorInfo(e).message)); }, []);
  return (
    <>
      <h1>Dashboard</h1>
      {error && <p className="alert alert-error">{error}</p>}
      {!stats && !error && <p className="muted">Loading…</p>}
      {stats && <div className="stat-grid">
        {TILES.map(([k, label]) => (
          <div key={k} className={`stat ${k === 'pendingBookings' && stats[k] > 0 ? 'stat-alert' : ''}`}>
            <span className="stat-num">{stats[k]}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>}
    </>
  );
}
