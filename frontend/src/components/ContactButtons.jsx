import { useContact } from '../context/ContactContext';
import { telHref, waHref } from '../api';

export default function ContactButtons({ message = 'Namaste, I would like to enquire about a room.' }) {
  const { contact } = useContact();
  if (!contact) return null;
  return (
    <div className="btn-row">
      <a className="btn btn-primary" href={telHref(contact.contactNumber)}>Call admin</a>
      <a className="btn btn-green" href={waHref(contact.whatsappNumber, message)} target="_blank" rel="noreferrer">WhatsApp admin</a>
      {contact.email && <a className="btn btn-outline" href={`mailto:${contact.email}`}>Email admin</a>}
    </div>
  );
}
