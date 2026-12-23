import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api';

const ContactContext = createContext({ contact: null, reload: () => {} });

export function ContactProvider({ children }) {
  const [contact, setContact] = useState(null);
  const reload = useCallback(() => {
    api.get('/contact').then((r) => setContact(r.data)).catch(() => setContact(null));
  }, []);
  useEffect(reload, [reload]);
  return <ContactContext.Provider value={{ contact, reload }}>{children}</ContactContext.Provider>;
}

export const useContact = () => useContext(ContactContext);
