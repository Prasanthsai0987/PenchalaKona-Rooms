
import { NavLink, Link, Outlet } from 'react-router-dom';
import { useContact } from '../context/ContactContext';

export default function PublicLayout() {
  const { contact } = useContact();
  const name = contact?.hostelName || 'Temple Pilgrim Hostel';

  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Link to="/" className="brand">
            <span className="logo">🛕</span>{name}
          </Link>

          <nav>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/rooms">Rooms</NavLink>
            <NavLink to="/book">Book a stay</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>

          <Link to="/admin/login" className="admin-login-btn">
  🔐 Admin Login
</Link>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <strong>{name}</strong>
            <p>{contact?.address}</p>
          </div>
          <div>
            <p>{contact?.adminName}</p>
            <p>{contact?.contactNumber}</p>
          </div>
          <div>
            <Link to="/admin" className="admin-link">Admin</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
