import { useContact } from '../context/ContactContext';
import ContactButtons from '../components/ContactButtons';

export default function Contact() {
  const { contact } = useContact();
  if (!contact) return <div className="container section"><p className="muted">Loading contact details…</p></div>;
  const map = contact.mapEmbedUrl || `https://www.google.com/maps?q=${encodeURIComponent(contact.address || contact.hostelName)}&output=embed`;
  return (
    <div className="container section">
      <h1>Contact</h1>
      <div className="two-col">
        <div className="card card-body">
          <h2>{contact.hostelName}</h2>
          <p>{contact.address}</p>
          <dl className="details">
            <dt>Administrator</dt><dd>{contact.adminName}</dd>
            <dt>Phone</dt><dd>{contact.contactNumber}</dd>
            <dt>WhatsApp</dt><dd>{contact.whatsappNumber}</dd>
            {contact.email && <><dt>Email</dt><dd>{contact.email}</dd></>}
          </dl>
          <ContactButtons />
        </div>
        <iframe className="map" title="Hostel location" src={map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
    </div>
  );
}
