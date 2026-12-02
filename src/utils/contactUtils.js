// Contact points (phones / emails) with fallback to the older single fields

// No upper limit; at least one of each is required in admin
export const MAX_PHONES = Infinity;
export const MAX_EMAILS = Infinity;

const clean = (list = []) =>
  list.map(x => ({ label: (x?.label || '').trim(), value: (x?.value || '').trim() })).filter(x => x.value);

export function getPhones(c = {}) {
  const list = clean(c.phones);
  return list.length ? list : (c.phone ? [{ label: '', value: c.phone }] : []);
}

export function getEmails(c = {}) {
  const list = clean(c.emails);
  return list.length ? list : (c.email ? [{ label: '', value: c.email }] : []);
}

export const telHref = (n = '') => `tel:${n.replace(/[^\d+]/g, '')}`;
export const mailHref = (e = '') => `mailto:${e}`;

export const isValidPhone = (n = '') => n.replace(/\D/g, '').length >= 10;
export const isValidEmail = (e = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
