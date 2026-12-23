
import { useEffect, useState } from 'react';
import api, { errorInfo, todayISO } from '../../api';

const BLANK = {
  roomNumber: '',
  price: '',
  underMaintenance: false
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');

  const [check, setCheck] = useState({
    checkIn: todayISO(),
    days: 1
  });

  const [checked, setChecked] = useState(null);

  const load = async () => {
    try {
      const response = await api.get('/admin/rooms');
      setRooms(response.data);
    } catch (error) {
      setMsg(errorInfo(error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const open = (room) => {
    setErrors({});
    setMsg('');

    setEditing(
      room
        ? {
            id: room.id,
            roomNumber: room.roomNumber || '',
            price: room.price ?? '',
            underMaintenance: room.underMaintenance || false
          }
        : { ...BLANK }
    );
  };

  const set = (key) => (e) => {
    const value =
      e.target.type === 'checkbox'
        ? e.target.checked
        : e.target.value;

    setEditing((previous) => ({
      ...previous,
      [key]: value
    }));
  };

  const save = async (e) => {
    e.preventDefault();

    setErrors({});
    setMsg('');

    const body = {
      roomNumber: editing.roomNumber.trim(),
      price: Number(editing.price),
      underMaintenance: editing.underMaintenance
    };

    if (!body.roomNumber) {
      setErrors({ roomNumber: 'Room number is required.' });
      return;
    }

    if (editing.price === '' || !Number.isFinite(body.price) || body.price < 0) {
      setErrors({ price: 'Enter a valid room price.' });
      return;
    }

    try {
      if (editing.id) {
        await api.put(`/admin/rooms/${editing.id}`, body);
      } else {
        await api.post('/admin/rooms', body);
      }

      setEditing(null);
      setMsg('Room saved successfully.');
      await load();
    } catch (error) {
      const info = errorInfo(error);

      setErrors({
        ...info.fields,
        _: info.message
      });
    }
  };

  const checkout = async (room) => {
    if (!window.confirm(
      `Check out the current guest from room ${room.roomNumber}?`
    )) {
      return;
    }

    try {
      // Find approved bookings assigned to this room.
      const response = await api.get('/admin/bookings', {
        params: { status: 'APPROVED' }
      });

      const booking = response.data.find(
        (item) => item.assignedRoomId === room.id
      );

      if (!booking) {
        setMsg(`No active approved booking found for room ${room.roomNumber}.`);
        return;
      }

      // Mark the booking as completed.
      await api.put(`/admin/bookings/${booking.id}/complete`);

      setMsg(`Checkout completed for room ${room.roomNumber}.`);

      await load();

      if (checked !== null) {
        await runAvailabilityCheck();
      }
    } catch (error) {
      setMsg(errorInfo(error).message);
    }
  };


  const remove = async (room) => {
    if (!window.confirm(
      `Delete room ${room.roomNumber}? This cannot be undone.`
    )) {
      return;
    }

    try {
      await api.delete(`/admin/rooms/${room.id}`);
      setMsg('Room deleted successfully.');
      await load();
    } catch (error) {
      setMsg(errorInfo(error).message);
    }
  };

  const toggleMaintenance = async (room) => {
    const next = !room.underMaintenance;

    if (!window.confirm(
      `${next ? 'Mark' : 'Unmark'} room ${room.roomNumber} ${
        next ? 'as under maintenance' : 'as in service'
      }?`
    )) {
      return;
    }

    try {
      await api.put(`/admin/rooms/${room.id}`, {
        roomNumber: room.roomNumber,
        price: room.price,
        underMaintenance: next
      });

      setMsg('Room maintenance status updated.');
      await load();

      if (checked !== null) {
        await runAvailabilityCheck();
      }
    } catch (error) {
      setMsg(errorInfo(error).message);
    }
  };

  const runAvailabilityCheck = async () => {
    const response = await api.get('/rooms/available', {
      params: {
        checkIn: check.checkIn,
        days: Number(check.days)
      }
    });

    setChecked(response.data);
  };

  const runCheck = async (e) => {
    e.preventDefault();
    setMsg('');

    try {
      if (check.checkIn < todayISO()) {
        setMsg('Check-in date cannot be in the past.');
        return;
      }

      if (Number(check.days) < 1) {
        setMsg('Number of days must be at least 1.');
        return;
      }

      await runAvailabilityCheck();
    } catch (error) {
      setMsg(errorInfo(error).message);
    }
  };

  const displayedRooms = checked !== null ? checked : rooms;

  return (
    <>
      <div className="page-head">
        <h1>Rooms</h1>

        <button
          className="btn btn-primary"
          onClick={() => open(null)}
        >
          Add room
        </button>
      </div>

      {msg && <p className="alert alert-ok">{msg}</p>}

      <form className="card form-inline" onSubmit={runCheck}>
        <label>
          Check availability from
          <input
            type="date"
            min={todayISO()}
            value={check.checkIn}
            onChange={(e) =>
              setCheck({ ...check, checkIn: e.target.value })
            }
            required
          />
        </label>

        <label>
          Number of days
          <input
            type="number"
            min="1"
            value={check.days}
            onChange={(e) =>
              setCheck({ ...check, days: e.target.value })
            }
            required
          />
        </label>

        <button className="btn btn-outline" type="submit">
          Check
        </button>

        {checked !== null && (
          <button
            type="button"
            className="btn btn-link"
            onClick={() => setChecked(null)}
          >
            Clear
          </button>
        )}
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Room number</th>
              <th>Price per night</th>
              <th>
                {checked !== null
                  ? 'Status for selected dates'
                  : 'Status today'}
              </th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {displayedRooms.map((room) => (
              <tr key={room.id}>
                <td>
                  <strong>{room.roomNumber}</strong>
                </td>

                <td>
                  {room.price != null
                    ? `₹${room.price}`
                    : '—'}
                </td>

                <td>
                  <span
                    className={`badge badge-${(
                      room.status || 'unknown'
                    ).toLowerCase()}`}
                  >
                    {room.status || 'UNKNOWN'}
                  </span>
                </td>

                <td className="actions">
                  <button
                    className="btn btn-sm"
                    onClick={() => open(room)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-sm"
                    onClick={() => toggleMaintenance(room)}
                  >
                    {room.underMaintenance
                      ? 'Back in service'
                      : 'Maintenance'}
                  </button>

                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => remove(room)}
                  >
                    Delete
                  </button>

                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => checkout(room)}
                  >
                    Checkout
                  </button>

                </td>
              </tr>
            ))}

            {displayedRooms.length === 0 && (
              <tr>
                <td colSpan="4" className="muted">
                  No rooms available to display.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div
          className="modal-back"
          onClick={() => setEditing(null)}
        >
          <form
            className="modal form-grid"
            onClick={(e) => e.stopPropagation()}
            onSubmit={save}
          >
            <h2 className="full">
              {editing.id ? 'Edit room' : 'Add room'}
            </h2>

            <label className={errors.roomNumber ? 'has-error' : ''}>
              Room number

              <input
                type="text"
                value={editing.roomNumber}
                onChange={set('roomNumber')}
                placeholder="e.g. 101"
                required
              />

              {errors.roomNumber && (
                <span className="field-error">
                  {errors.roomNumber}
                </span>
              )}
            </label>

            <label className={errors.price ? 'has-error' : ''}>
              Price per night (₹)

              <input
                type="number"
                min="0"
                step="0.01"
                value={editing.price}
                onChange={set('price')}
                placeholder="e.g. 500"
                required
              />

              {errors.price && (
                <span className="field-error">
                  {errors.price}
                </span>
              )}
            </label>

            <label className="check full">
              <input
                type="checkbox"
                checked={editing.underMaintenance}
                onChange={set('underMaintenance')}
              />

              Under maintenance
            </label>

            {errors._ && (
              <p className="alert alert-error full">
                {errors._}
              </p>
            )}

            <div className="btn-row full">
              <button
                className="btn btn-primary"
                type="submit"
              >
                Save room
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
