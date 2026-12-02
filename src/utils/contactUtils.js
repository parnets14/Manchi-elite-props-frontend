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

/**
 * Turn whatever the admin pasted into a URL Google lets us show in an iframe.
 * Accepts: an <iframe ...> snippet, a /maps/embed link, a normal Google Maps
 * link (place / @lat,lng / ?q=), or just an address. Falls back to the address.
 */
export function getMapEmbedSrc(c = {}) {
  const raw = (c.mapEmbed || c.directions || '').trim();
  const fromTag = raw.match(/src=["']([^"']+)["']/i)?.[1];   // pasted <iframe> code
  const url = (fromTag || raw).replace(/&amp;/g, '&');

  if (/google\.[^/]+\/maps\/embed/i.test(url)) return url;   // already embeddable
  if (/output=embed/i.test(url)) return url;

  const embed = (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`;

  // Exact pin from the data part of a share link: !3d<lat>!4d<lng>
  const pin = url.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (pin) return embed(`${pin[1]},${pin[2]}`);

  // Map centre: @<lat>,<lng>
  const at = url.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (at) return embed(`${at[1]},${at[2]}`);

  // ?q= / ?query= in a search link
  const q = url.match(/[?&](?:q|query)=([^&]+)/);
  if (q) return embed(decodeURIComponent(q[1].replace(/\+/g, ' ')));

  // Nothing usable pasted: search by address
  const address = (c.address || '').trim();
  return address ? embed(address) : '';
}

/** One link for "Get Directions" / "Open in Maps": the saved Maps link, else an address search. */
export function getMapLink(c = {}) {
  const raw = (c.mapEmbed || c.directions || '').trim();
  const fromTag = raw.match(/src=["']([^"']+)["']/i)?.[1];
  const url = (fromTag || raw).replace(/&amp;/g, '&');
  if (/^https?:\/\//i.test(url)) return url;
  const address = (c.address || '').trim();
  return address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : '';
}

export const telHref = (n = '') => `tel:${n.replace(/[^\d+]/g, '')}`;
export const mailHref = (e = '') => `mailto:${e}`;

export const isValidPhone = (n = '') => n.replace(/\D/g, '').length >= 10;
export const isValidEmail = (e = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
