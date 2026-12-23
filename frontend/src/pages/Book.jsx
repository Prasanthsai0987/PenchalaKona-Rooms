
import { useState } from 'react';
import api, { errorInfo, todayISO } from '../api';
import { useContact } from '../context/ContactContext';
import ContactButtons from '../components/ContactButtons';

const MOBILE = /^(\+91[- ]?|91[- ]?|0)?[6-9]\d{9}$/;

const EMPTY = {
  fullName: '',
  contactNumber: '',
  numberOfPilgrims: '',
  numberOfDays: '',
  nativeLocation: '',
  checkInDate: '',
  additionalRequirements: '',
};

function validate(f) {
  const e = {};

  if (!f.fullName.trim()) {
    e.fullName = 'Full name is required';
  }

  if (!f.contactNumber.trim()) {
    e.contactNumber = 'Contact number is required';
  } else if (!MOBILE.test(f.contactNumber.trim())) {
    e.contactNumber = 'Enter a valid 10-digit Indian mobile number';
  }

  if (!(Number(f.numberOfPilgrims) >= 1)) {
    e.numberOfPilgrims = 'Enter at least 1 pilgrim';
  }

  if (!(Number(f.numberOfDays) >= 1)) {
    e.numberOfDays = 'Enter at least 1 day';
  }

  if (!f.nativeLocation.trim()) {
    e.nativeLocation = 'Native location is required';
  }

  if (!f.checkInDate) {
    e.checkInDate = 'Check-in date is required';
  } else if (f.checkInDate < todayISO()) {
    e.checkInDate = 'Check-in date cannot be in the past';
  }

  return e;
}

export default function Book() {
  const { contact } = useContact();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const set = (k) => (e) => {
    setForm((previous) => ({
      ...previous,
      [k]: e.target.value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    setServerError('');

    const validationErrors = validate(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setBusy(true);

    try {
      const r = await api.post('/bookings', {
        ...form,
        contactNumber: form.contactNumber.trim(),
        numberOfPilgrims: Number(form.numberOfPilgrims),
        numberOfDays: Number(form.numberOfDays),
      });

      setDone(r.data);
    } catch (err) {
      const info = errorInfo(err);
      setErrors(info.fields);
      setServerError(info.message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="container section narrow">
        <div className="card card-body success">
          <h1>Request submitted</h1>

          <p>{done.message}</p>

          <p className="ref">
            Your booking reference:{' '}
            <strong>{done.bookingReference}</strong>
          </p>

          <p className="muted">
            Please keep this number. Status: Pending confirmation.
          </p>

          {contact && (
            <p>
              Administrator: {contact.adminName}, {contact.contactNumber}
            </p>
          )}

          <ContactButtons
            message={`Namaste, my booking reference is ${done.bookingReference}.`}
          />

          <button
            className="btn btn-outline"
            onClick={() => {
              setDone(null);
              setForm(EMPTY);
              setErrors({});
              setServerError('');
            }}
          >
            Make another request
          </button>
        </div>
      </div>
    );
  }

  const field = (k, label, props = {}) => (
    <label className={errors[k] ? 'has-error' : ''}>
      {label}

      <input
        value={form[k]}
        onChange={set(k)}
        {...props}
      />

      {errors[k] && (
        <span className="field-error">{errors[k]}</span>
      )}
    </label>
  );

  return (
    <div className="container section narrow">
      <h1>Book a stay</h1>

      <p className="lead">
        Fill in this form. The administrator will check rooms
        and contact you. No account is needed.
      </p>

      <form
        className="card card-body form-grid"
        onSubmit={submit}
        noValidate
      >
        {field('fullName', 'Full name', {
          autoComplete: 'name',
        })}

        {field('contactNumber', 'Contact number', {
          type: 'tel',
          inputMode: 'tel',
          placeholder: '98765 43210',
          autoComplete: 'tel',
        })}

        {field('numberOfPilgrims', 'Number of pilgrims', {
          type: 'number',
          min: 1,
        })}

        {field('numberOfDays', 'Number of days staying', {
          type: 'number',
          min: 1,
        })}

        {field('nativeLocation', 'Native location (town / district)')}

        {field('checkInDate', 'Preferred check-in date', {
          type: 'date',
          min: todayISO(),
        })}

        <label className="full">
          Additional requirements (optional)

          <textarea
            rows="3"
            value={form.additionalRequirements}
            onChange={set('additionalRequirements')}
            placeholder="For example: ground floor for elderly pilgrims"
          />
        </label>

        {serverError && (
          <p className="alert alert-error full">
            {serverError}
          </p>
        )}

        <button
          className="btn btn-primary full"
          disabled={busy}
        >
          {busy ? 'Submitting…' : 'Submit booking request'}
        </button>
      </form>
    </div>
  );
}
