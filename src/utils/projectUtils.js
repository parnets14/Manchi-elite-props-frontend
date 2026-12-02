// Shared helpers for project listing and detail pages

const UNIT_TO_LAKH = { cr: 100, crore: 100, crores: 100, l: 1, lac: 1, lacs: 1, lakh: 1, lakhs: 1 };

// "₹85L – ₹2.4Cr" / "₹ 60.00 Lac to 3.10 Cr" → { lo: 85, hi: 240 } (in lakhs)
export function parsePrice(str = '') {
  const re = /(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|lac|l)?\b/gi;
  const parts = [...str.replace(/,/g, '').matchAll(re)].map(m => ({ n: parseFloat(m[1]), u: (m[2] || '').toLowerCase() }));
  if (!parts.length) return null;
  const vals = parts.map((p, i) => {
    const unit = p.u || parts.slice(i + 1).find(x => x.u)?.u || parts.slice(0, i).reverse().find(x => x.u)?.u;
    return p.n * (UNIT_TO_LAKH[unit] ?? 1);
  });
  return { lo: Math.min(...vals), hi: Math.max(...vals) };
}

export function formatLakhs(l) {
  if (l >= 100) return `₹${+(l / 100).toFixed(2)} Cr`;
  return `₹${+l.toFixed(2)} Lac`;
}

// "Whitefield Road, Bangalore" → "Whitefield Road"
export const localityOf = (location = '') => location.split(',')[0].trim();

export const statusLabel = (s) => (s === 'Ongoing' ? 'Under Construction' : s);

export const digitsOnly = (s = '') => s.replace(/\D/g, '');

export const mapUrl = (p) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.location}`)}`;

export const whatsappUrl = (number, p) =>
  `https://wa.me/${digitsOnly(number)}?text=${encodeURIComponent(`Hi, I'm interested in ${p.name}, ${p.location}. Please share details.`)}`;

// Returns a YouTube embed URL, or '' if the link is not YouTube
export function youtubeEmbed(url = '') {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : '';
}

export const youtubeThumb = (url = '') => {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : '';
};
