
import { Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout from './components/PublicLayout.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import ProtectedAdminRoute from './components/ProtectedAdminRoute.jsx';

import Home from './pages/Home.jsx';
import Rooms from './pages/Rooms.jsx';
import Book from './pages/Book.jsx';
import Contact from './pages/Contact.jsx';

import AdminLogin from './pages/admin/AdminLogin.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import Bookings from './pages/admin/Bookings.jsx';
import AdminRooms from './pages/admin/Rooms.jsx';
import Settings from './pages/admin/Settings.jsx';

export default function App() {
  return (
    <Routes>

      {/* Public website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/book" element={<Book />} />
        <Route path="/contact" element={<Contact />} />
      </Route>

      {/* Admin login */}
      <Route
        path="/admin/login"
        element={<AdminLogin />}
      />

      {/* Protected admin pages */}
      <Route element={<ProtectedAdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="rooms" element={<AdminRooms />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Invalid routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}
