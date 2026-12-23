
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorInfo, todayISO } from '../api';
import RoomCard from '../components/RoomCard';
import ContactButtons from '../components/ContactButtons';

export default function Rooms() {
  const [all, setAll] = useState([]);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    checkIn: todayISO(),
    pilgrims: 1,
    days: 1
  });

  useEffect(() => {
    api.get('/rooms')
      .then((r) => setAll(r.data))
      .catch((e) => setError(errorInfo(e).message));
  }, []);

  const set = (key) => (e) => {
    setForm((previous) => ({
      ...previous,
      [key]: e.target.value
    }));
  };

  const check = async (e) => {
    e.preventDefault();
    setError('');

    if (form.checkIn < todayISO()) {
      setError('Check-in date cannot be in the past.');
      return;
    }

    if (Number(form.pilgrims) < 1 || Number(form.days) < 1) {
      setError('Pilgrims and days must be at least 1.');
      return;
    }

    try {
      const response = await api.get('/rooms/available', {
        params: {
          checkIn: form.checkIn,
          days: Number(form.days),
          pilgrims: Number(form.pilgrims)
        }
      });

      setResults(response.data);
    } catch (err) {
      setError(errorInfo(err).message);
    }
  };

  const shown = results ?? all;

  const freeCount = results
    ? results.filter((room) => room.status === 'AVAILABLE').length
    : null;

  return (
    <div className="container section">
      <h1>Rooms</h1>

      <form className="card form-inline" onSubmit={check}>
        <label>
          Check-in date
          <input
            type="date"
            min={todayISO()}
            value={form.checkIn}
            onChange={set('checkIn')}
            required
          />
        </label>

        <label>
          Number of pilgrims
          <input
            type="number"
            min="1"
            value={form.pilgrims}
            onChange={set('pilgrims')}
            required
          />
        </label>

        <label>
          Number of days
          <input
            type="number"
            min="1"
            value={form.days}
            onChange={set('days')}
            required
          />
        </label>

        <button className="btn btn-primary" type="submit">
          Check availability
        </button>
      </form>

      {error && (
        <p className="alert alert-error">{error}</p>
      )}

      {results && (
        <p className="lead">
          {freeCount > 0
            ? `${freeCount} room${freeCount > 1 ? 's' : ''} look free for your dates.`
            : 'No room is free for these dates. Try other dates, or contact the admin.'}
          {' '}
          Final confirmation is always done by the administrator.
        </p>
      )}

      {shown.length === 0 ? (
        <p className="muted">No rooms to show yet.</p>
      ) : (
        <div className="grid">
          {shown.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}

      <div className="cta section">
        <h2>Ready to book?</h2>

        <div className="btn-row">
          <Link to="/book" className="btn btn-primary">
            Book a stay
          </Link>
        </div>

        <p className="muted">
          Or contact the admin to book directly:
        </p>

        <ContactButtons message="Namaste, I would like to book a room." />
      </div>
    </div>
  );
}
