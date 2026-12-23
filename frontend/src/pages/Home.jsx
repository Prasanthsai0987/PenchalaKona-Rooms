import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api';
import { useContact } from '../context/ContactContext';
import ContactButtons from '../components/ContactButtons';
import RoomCard from '../components/RoomCard';

const FACILITIES = ['Clean rooms', 'Drinking water', 'Hot water bathing', 'Near the temple', 'Parking', 'Fans and lighting'];

export default function Home() {
  const { contact } = useContact();
  const [rooms, setRooms] = useState([]);
  useEffect(() => { api.get('/rooms').then((r) => setRooms(r.data)).catch(() => {}); }, []);
  const free = rooms.filter((r) => r.status === 'AVAILABLE').length;

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <h1>Namaste, and welcome, pilgrims</h1>
          <p>
            {contact?.hostelName || 'Our hostel'} offers simple, clean and peaceful rooms close to the temple,
            so you can rest well and spend your time in darshan.
          </p>
          <div className="btn-row">
            
            <Link to="/rooms" className="btn btn-primary">Check room availability</Link>
            <Link to="/book" className="btn btn-light">Book a stay</Link>
            <Link to="/contact" className="btn btn-outline-light">Contact admin</Link>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>About the hostel</h2>
        <p className="lead">
          Our hostel is run for pilgrims. Send a booking request without any sign-up, and the
          administrator will confirm your room by phone or WhatsApp.
        </p>
        <div className="gallery">
          <div className="gallery-tile">🛕<span>Temple view</span></div>
          <div className="gallery-tile">🛏️<span>Family rooms</span></div>
          <div className="gallery-tile">🪔<span>Peaceful courtyard</span></div>
        </div>
      </section>

      <section className="container section">
        <h2>Facilities</h2>
        <ul className="chips big">{FACILITIES.map((f) => <li key={f}>{f}</li>)}</ul>
      </section>

      <section className="container section">
        <h2>Rooms today</h2>
        {rooms.length === 0
          ? <p className="muted">Room information will appear here once the administrator adds rooms.</p>
          : <>
              <p className="lead">{free} of {rooms.length} rooms are free today.</p>
              <div className="grid">{rooms.slice(0, 3).map((r) => <RoomCard key={r.id} room={r} />)}</div>
              <p><Link to="/rooms" className="text-link">See all rooms</Link></p>
            </>}
      </section>

      <section className="container section cta">
        <h2>Need help choosing a room?</h2>
        <ContactButtons />
      </section>
    </>
  );
}
