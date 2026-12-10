// Shared helpers for project listing and detail pages
import { getMapLink } from './contactUtils';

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

// [{bhk:'1 BHK Apartment'},{bhk:'2 BHK'},{bhk:'2 BHK'}] → "1, 2 BHK"
// Falls back to the raw names when they have no numbers (e.g. "Office Suite")
export function bhkSummary(configs = []) {
  const names = configs.map(c => (c.bhk || '').trim()).filter(Boolean);
  if (!names.length) return '';
  const nums = [...new Set(names.map(n => n.match(/(\d+(?:\.\d+)?)\s*bhk/i)?.[1]).filter(Boolean))]
    .sort((a, b) => parseFloat(a) - parseFloat(b));
  if (nums.length) return `${nums.join(', ')} BHK`;
  return [...new Set(names)].join(', ');
}

// "Whitefield Road, Bangalore" → "Whitefield Road"
// Google Plus Codes ("4MWJ+QCR", "7J494MWJ+QCR") are skipped so the real place name is used:
// "4MWJ+QCR, Kalkere, Bengaluru" → "Kalkere"
const PLUS_CODE = /\b[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/gi;
// Door/unit/ward numbers ("Unit No. 05", "No. 71", "Ward 10") are not localities either.
const NON_PLACE = /^(unit|no\.?|door|plot|flat|ward|survey|sy\.?|#)\b|^[\d\s./-]+$/i;
const DIRECTION = /^(off|near|opp\.?|opposite|behind|beside|next to)\s+/i;
const capitalize = (s) => s.replace(/(^|\s)([a-z])/g, (_, sp, c) => sp + c.toUpperCase());
export const localityOf = (location = '') => {
  const parts = location.split(/,|\s-\s/).map(p => p.replace(PLUS_CODE, '').trim()).filter(Boolean);
  const places = parts.filter(p => !NON_PLACE.test(p));
  // Prefer a plain place name over "Off ..." / "Near ..." directions
  const place = places.find(p => !DIRECTION.test(p))
    || (places[0] || parts[0] || location.trim()).replace(DIRECTION, '').trim();
  return capitalize(place);
};export const statusLabel = (s) => (s === 'Ongoing' ? 'Under Construction' : s);

export const digitsOnly = (s = '') => s.replace(/\D/g, '');

// The project's own Maps link if set, otherwise a search by name and location
export const mapUrl = (p) =>
  getMapLink({ mapEmbed: p.mapLink, address: `${p.name} ${p.location}` });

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

export const isVideoUrl = (u = '') => /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(u) || /^data:video\//.test(u);
