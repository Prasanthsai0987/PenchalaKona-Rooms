import { useEffect, useMemo, useState } from 'react';
import api, { errorInfo, telHref, waHref } from '../../api';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED'];

export default function Bookings() {
  const [list, setList] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filters, setFilters] = useState({ q: '', status: '', checkIn: '' });
  const [sel, setSel] = useState(null);     // selected booking
  const [mode, setMode] = useState('view'); // view | approve | reject | edit
  const [msg, setMsg] = useState({ text: '', error: false });

  const roomName = useMemo(() => Object.fromEntries(rooms.map((r) => [r.id, r.roomNumber])), [rooms]);

  const load = () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api.get('/admin/bookings', { params }).then((r) => setList(r.data)).catch((e) => setMsg({ text: errorInfo(e).message, error: true }));
  };
  useEffect(() => { api.get('/admin/rooms').then((r) => setRooms(r.data)); }, []);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [filters]); // eslint-disable-line

  const close = () => { setSel(null); setMode('view'); };
  const done = (text) => { setMsg({ text, error: false }); close(); load(); };
  const fail = (err) => setMsg({ text: errorInfo(err).message, error: true });

  const cancel = async (b) => {
    if (!window.confirm(`Cancel booking ${b.bookingReference}? The room will be released.`)) return;
    try { await api.put(`/admin/bookings/${b.id}/cancel`); done('Booking cancelled.'); } catch (e) { fail(e); }
  };
  const complete = async (b) => {
    if (!window.confirm(`Mark ${b.bookingReference} as completed?`)) return;
    try { await api.put(`/admin/bookings/${b.id}/complete`); done('Booking marked completed.'); } catch (e) { fail(e); }
  };

  return (
    <>
      <h1>Bookings</h1>
      {msg.text && <p className={`alert ${msg.error ? 'alert-error' : 'alert-ok'}`}>{msg.text}</p>}

      <div className="card form-inline">
        <label>Search name, number or reference
          <input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} placeholder="Search…" />
        </label>
        <label>Status
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Check-in date
          <input type="date" value={filters.checkIn} onChange={(e) => setFilters({ ...filters, checkIn: e.target.value })} />
        </label>
        <button className="btn btn-link" onClick={() => setFilters({ q: '', status: '', checkIn: '' })}>Clear filters</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Reference</th><th>Name</th><th>Contact</th><th>Pilgrims</th><th>Stay</th><th>Room</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.id}>
                <td>{b.bookingReference}</td><td>{b.fullName}</td><td>{b.contactNumber}</td><td>{b.numberOfPilgrims}</td>
                <td>{b.checkInDate} to {b.checkOutDate}<br /><span className="muted small">{b.numberOfDays} day(s)</span></td>
                <td>{roomName[b.assignedRoomId] || '—'}</td>
                <td><span className={`badge badge-${b.bookingStatus.toLowerCase()}`}>{b.bookingStatus}</span></td>
                <td className="actions"><button className="btn btn-sm" onClick={() => { setSel(b); setMode('view'); }}>Open</button></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="8" className="muted">No bookings match these filters.</td></tr>}
          </tbody>
        </table>
      </div>

      {sel && (
        <div className="modal-back" onClick={close}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {mode === 'view' && <View b={sel} roomName={roomName} setMode={setMode} cancel={cancel} complete={complete} close={close} />}
            {mode === 'approve' && <Approve b={sel} onDone={done} onFail={fail} back={() => setMode('view')} />}
            {mode === 'reject' && <Reject b={sel} onDone={done} onFail={fail} back={() => setMode('view')} />}
            {mode === 'edit' && <Edit b={sel} rooms={rooms} onDone={done} back={() => setMode('view')} />}
          </div>
        </div>
      )}
    </>
  );
}

function View({ b, roomName, setMode, cancel, complete, close }) {
  const pending = b.bookingStatus === 'PENDING';
  const approved = b.bookingStatus === 'APPROVED';
  return (
    <>
      <h2>{b.bookingReference} <span className={`badge badge-${b.bookingStatus.toLowerCase()}`}>{b.bookingStatus}</span></h2>
      <dl className="details">
        <dt>Name</dt><dd>{b.fullName}</dd>
        <dt>Contact</dt><dd>{b.contactNumber}</dd>
        <dt>Native location</dt><dd>{b.nativeLocation}</dd>
        <dt>Pilgrims</dt><dd>{b.numberOfPilgrims}</dd>
        <dt>Stay</dt><dd>{b.checkInDate} to {b.checkOutDate} ({b.numberOfDays} days)</dd>
        <dt>Preferred room</dt><dd>{b.preferredRoomType}</dd>
        <dt>Assigned room</dt><dd>{roomName[b.assignedRoomId] || 'Not assigned'}</dd>
        <dt>Requirements</dt><dd>{b.additionalRequirements || '—'}</dd>
        {b.rejectionReason && <><dt>Rejection reason</dt><dd>{b.rejectionReason}</dd></>}
        <dt>Submitted</dt><dd>{new Date(b.createdAt).toLocaleString()}</dd>
      </dl>
      <div className="btn-row">
        <a className="btn btn-sm" href={telHref(b.contactNumber)}>Call</a>
        <a className="btn btn-sm" href={waHref(b.contactNumber, `Namaste ${b.fullName}, regarding your booking ${b.bookingReference}.`)} target="_blank" rel="noreferrer">WhatsApp</a>
      </div>
      <div className="btn-row">
        {pending && <button className="btn btn-primary" onClick={() => setMode('approve')}>Approve</button>}
        {pending && <button className="btn btn-danger" onClick={() => setMode('reject')}>Reject</button>}
        {(pending || approved) && <button className="btn btn-outline" onClick={() => cancel(b)}>Cancel booking</button>}
        {approved && <button className="btn btn-outline" onClick={() => complete(b)}>Mark completed</button>}
        <button className="btn btn-outline" onClick={() => setMode('edit')}>Edit details</button>
        <button className="btn btn-link" onClick={close}>Close</button>
      </div>
    </>
  );
}

function Approve({ b, onDone, onFail, back }) {
  const [options, setOptions] = useState(null);
  const [roomId, setRoomId] = useState('');
  useEffect(() => { api.get(`/admin/bookings/${b.id}/suitable-rooms`).then((r) => setOptions(r.data)); }, [b.id]);
  const go = async () => {
    try { await api.put(`/admin/bookings/${b.id}/approve`, { roomId: roomId || null }); onDone('Booking approved.'); }
    catch (e) { onFail(e); }
  };
  return (
    <>
      <h2>Approve {b.bookingReference}</h2>
      <p>{b.numberOfPilgrims} pilgrims, {b.checkInDate} to {b.checkOutDate}. Preferred type: {b.preferredRoomType}.</p>
      {!options ? <p className="muted">Checking rooms…</p>
        : options.length === 0 ? <p className="alert alert-error">No room is free and large enough for these dates. Add a room or edit the dates before approving.</p>
        : <label>Assign room
            <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
              <option value="">Choose the best match automatically</option>
              {options.map((r) => <option key={r.id} value={r.id}>Room {r.roomNumber} · {r.category} · sleeps {r.capacity}</option>)}
            </select>
          </label>}
      <div className="btn-row">
        <button className="btn btn-primary" disabled={!options || options.length === 0} onClick={go}>Approve booking</button>
        <button className="btn btn-outline" onClick={back}>Back</button>
      </div>
    </>
  );
}

function Reject({ b, onDone, onFail, back }) {
  const [reason, setReason] = useState('');
  const go = async () => {
    try { await api.put(`/admin/bookings/${b.id}/reject`, { reason }); onDone('Booking rejected.'); } catch (e) { onFail(e); }
  };
  return (
    <>
      <h2>Reject {b.bookingReference}</h2>
      <label>Reason (optional)<textarea rows="3" value={reason} onChange={(e) => setReason(e.target.value)} /></label>
      <div className="btn-row">
        <button className="btn btn-danger" onClick={go}>Reject booking</button>
        <button className="btn btn-outline" onClick={back}>Back</button>
      </div>
    </>
  );
}

function Edit({ b, rooms, onDone, back }) {
  const [f, setF] = useState({ ...b, additionalRequirements: b.additionalRequirements || '', assignedRoomId: b.assignedRoomId || '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setErrors({});
    try {
      await api.put(`/admin/bookings/${b.id}`, {
        fullName: f.fullName, contactNumber: f.contactNumber, numberOfPilgrims: Number(f.numberOfPilgrims),
        numberOfDays: Number(f.numberOfDays), nativeLocation: f.nativeLocation, checkInDate: f.checkInDate,
        preferredRoomType: f.preferredRoomType, additionalRequirements: f.additionalRequirements,
        assignedRoomId: f.assignedRoomId || null,
      });
      onDone('Booking updated.');
    } catch (err) { const i = errorInfo(err); setErrors({ ...i.fields, _: i.message }); }
  };
  const inp = (k, label, type = 'text') => (
    <label className={errors[k] ? 'has-error' : ''}>{label}
      <input type={type} min={type === 'number' ? 1 : undefined} value={f[k]} onChange={set(k)} required />
      {errors[k] && <span className="field-error">{errors[k]}</span>}
    </label>
  );
  return (
    <form className="form-grid" onSubmit={save}>
      <h2 className="full">Edit {b.bookingReference}</h2>
      {inp('fullName', 'Full name')}{inp('contactNumber', 'Contact number', 'tel')}
      {inp('numberOfPilgrims', 'Pilgrims', 'number')}{inp('numberOfDays', 'Days', 'number')}
      {inp('nativeLocation', 'Native location')}{inp('checkInDate', 'Check-in date', 'date')}
      {inp('preferredRoomType', 'Preferred room type')}
      <label>Assigned room
        <select value={f.assignedRoomId} onChange={set('assignedRoomId')}>
          <option value="">None</option>
          {rooms.map((r) => <option key={r.id} value={r.id}>Room {r.roomNumber} · sleeps {r.capacity}</option>)}
        </select>
      </label>
      <label className="full">Additional requirements<textarea rows="2" value={f.additionalRequirements} onChange={set('additionalRequirements')} /></label>
      {errors._ && <p className="alert alert-error full">{errors._}</p>}
      <div className="btn-row full">
        <button className="btn btn-primary">Save changes</button>
        <button type="button" className="btn btn-outline" onClick={back}>Back</button>
      </div>
    </form>
  );
}
