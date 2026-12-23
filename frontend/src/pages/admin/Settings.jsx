import { useEffect, useState } from 'react';
import api, { errorInfo } from '../../api';
import { useContact } from '../../context/ContactContext';

export default function Settings() {
  const { reload } = useContact();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => { api.get('/admin/settings').then((r) => setForm(r.data)); }, []);
  if (!form) return <p className="muted">Loading…</p>;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setMsg(''); setErrors({});
    try {
      await api.put('/admin/settings', form);
      setMsg('Saved. The public website now shows these details.');
      reload();
    } catch (err) {
      const info = errorInfo(err);
      setErrors(info.fields); setMsg(info.message);
    }
  };

  const f = (k, label, props = {}) => (
    <label className={errors[k] ? 'has-error' : ''}>{label}
      <input value={form[k] || ''} onChange={set(k)} {...props} />
      {errors[k] && <span className="field-error">{errors[k]}</span>}
    </label>
  );

  return (
    <>
      <h1>Contact settings</h1>
      <form className="card card-body form-grid" onSubmit={save}>
        {f('hostelName', 'Hostel name')}
        {f('adminName', 'Administrator name')}
        {f('contactNumber', 'Contact number', { type: 'tel' })}
        {f('whatsappNumber', 'WhatsApp number', { type: 'tel' })}
        {f('email', 'Email (optional)', { type: 'email' })}
        {f('address', 'Address')}
        <label className="full">Google Maps embed link (optional)
          <input value={form.mapEmbedUrl || ''} onChange={set('mapEmbedUrl')} placeholder="https://www.google.com/maps/embed?pb=..." />
          <span className="muted small">In Google Maps: Share, Embed a map, then copy only the src link.</span>
        </label>
        {msg && <p className={`alert full ${Object.keys(errors).length ? 'alert-error' : 'alert-ok'}`}>{msg}</p>}
        <button className="btn btn-primary full">Save changes</button>
      </form>
    </>
  );
}
