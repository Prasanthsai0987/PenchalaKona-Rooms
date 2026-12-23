
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function AdminLogin() {
  const navigate = useNavigate();

  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await api.post('/admin/auth/login', {
        passkey
      });

      sessionStorage.setItem(
        'adminToken',
        response.data.token
      );

      navigate('/admin', { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Invalid passkey. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleLogin}>
        <h2>Admin Login</h2>
        <p>Enter your admin access passkey to continue.</p>

        <label htmlFor="passkey">Access Passkey</label>

        <input
          id="passkey"
          type="password"
          value={passkey}
          onChange={(e) => setPasskey(e.target.value)}
          placeholder="Enter your passkey"
          required
          autoComplete="current-password"
        />

        {error && (
          <p className="error-message">{error}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Verifying...' : 'Login'}
        </button>
      </form>
    </div>
  );
}
