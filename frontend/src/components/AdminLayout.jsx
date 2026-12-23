
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useContact } from '../context/ContactContext';
import api from '../api';

export default function AdminLayout() {
  const { contact } = useContact();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post('/admin/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      sessionStorage.removeItem('adminToken');
      sessionStorage.removeItem('adminLoggedIn');
      navigate('/admin/login', { replace: true });
    }
  };

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="sidebar-title">
          🛕 {contact?.hostelName || 'Temple Hostel'}
          <small>Admin</small>
        </div>

        <NavLink to="/admin" end>Dashboard</NavLink>
        <NavLink to="/admin/bookings">Bookings</NavLink>
        <NavLink to="/admin/rooms">Rooms</NavLink>
        <NavLink to="/admin/settings">Contact settings</NavLink>

        <Link to="/" className="back-link">
          View public site
        </Link>

        <button
          type="button"
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          ↪ Logout
        </button>
      </aside>

      <section className="admin-main">
        <Outlet />
      </section>
    </div>
  );
}
