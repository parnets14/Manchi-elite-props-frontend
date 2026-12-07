import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MdOutlineLocationOn, MdOutlineVerifiedUser, MdCheck, MdOutlineMap, MdPhoneInTalk, MdChevronLeft, MdChevronRight,
  MdPhotoLibrary, MdPlayCircleOutline, MdOutlineHolidayVillage, MdOutlineFileDownload,
  MdFavorite, MdFavoriteBorder, MdOutlineHome,
} from 'react-icons/md';
import { FaWhatsapp } from 'react-icons/fa';
import { ConstructionIcon, UnitsIcon, AreaIcon } from './FactIcons';
import ProjectImage from './ProjectImage';
import { parsePrice, formatLakhs, statusLabel, digitsOnly, mapUrl, whatsappUrl } from '../utils/projectUtils';

// ── Shortlist (saved in the browser) ─────────────────────────────────────────
const KEY = 'mep_shortlist';
const readList = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

function useShortlist(id) {
  const [on, setOn] = useState(() => readList().includes(id));
  useEffect(() => {
    const sync = () => setOn(readList().includes(id));
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [id]);
  const toggle = () => {
    const list = readList();
    const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    setOn(next.includes(id));
  };
  return [on, toggle];
}

const initials = (s = '') => s.split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();

// Small vertical divider between fact items
// "strong" puts the bold line first (status), otherwise label first, value bold below
const Fact = ({ icon: Icon, top, bottom, strong }) => (
  <div className="flex items-center gap-2.5 min-w-0">
    <Icon className="w-9 h-9 shrink-0" />
    <div className="min-w-0 leading-snug">
      <p className={`truncate ${strong ? 'text-gray-900 text-[15px] font-bold' : 'text-gray-600 text-[15px]'}`}>{top}</p>
      {bottom && <p className={`truncate ${strong ? 'text-gray-700 text-sm' : 'text-gray-900 text-[15px] font-bold'}`}>{bottom}</p>}
    </div>
  </div>
);

export default function ProjectListCard({ p, whatsapp, onCallBack, onBrochure, onBuilder }) {
  const range = parsePrice(p.price);
  const highlights = p.highlights || [];
  const configs = p.configs || [];
  const photos = [...new Set([p.img, ...(p.gallery || [])].filter(Boolean))];
  const [slide, setSlide] = useState(0);
  const [saved, toggleSaved] = useShortlist(p.id);
  const configRef = useRef(null);
  const url = `/projects/${p.id}`;

  // Controls sit inside the image link, so stop clicks from opening the project
  const stop = (fn) => (e) => { e.preventDefault(); e.stopPropagation(); fn(); };
  const go = (dir) => stop(() => setSlide(s => (s + dir + photos.length) % photos.length));

  const facts = [
    { key: 'status', icon: ConstructionIcon, top: statusLabel(p.status), bottom: p.possession ? `Possession ${p.possession}` : '', strong: true },
    // Always shown; missing values read "On Request"
    { key: 'units', icon: UnitsIcon, top: 'Number of Units', bottom: p.units || 'On Request' },
    { key: 'area',  icon: AreaIcon,  top: 'Total area',      bottom: p.totalArea || 'On Request' },
  ];

  return (
    <article className="bg-white rounded-2xl shadow-[0_1px_6px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_24px_rgba(0,0,0,0.12)] transition-shadow duration-300 p-3">
      <div className="flex flex-col md:flex-row gap-4">

        {/* ── Image slider ── */}
        <Link to={url} className="relative block md:w-[240px] lg:w-[250px] shrink-0 h-60 md:h-auto md:min-h-[270px] rounded-xl overflow-hidden bg-gray-100 group">
          {photos.length ? (
            <div className="absolute inset-0 flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${slide * 100}%)` }}>
              {photos.map((src, i) => (
                <ProjectImage key={src + i} src={src} alt={`${p.name} ${i + 1}`} label="Image coming soon" className="w-full h-full object-cover shrink-0" />
              ))}
            </div>
          ) : <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">No Image</div>}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />

          {/* Shortlist */}
          <button type="button" onClick={stop(toggleSaved)} aria-label={saved ? 'Remove from shortlist' : 'Shortlist'}
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 shadow flex items-center justify-center hover:scale-105 transition-transform">
            {saved ? <MdFavorite className="w-5 h-5 text-red-500" /> : <MdFavoriteBorder className="w-5 h-5 text-gray-700" />}
          </button>

          {p.featured && (
            <span className="absolute top-3 left-3 bg-gold text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">Featured</span>
          )}

          {photos.length > 1 && (
            <>
              {slide > 0 && (
                <button type="button" onClick={go(-1)} aria-label="Previous photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75">
                  <MdChevronLeft className="w-5 h-5" />
                </button>
              )}
              <button type="button" onClick={go(1)} aria-label="Next photo"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75">
                <MdChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1">
                {photos.slice(0, 5).map((_, i) => (
                  <span key={i} className={`rounded-full transition-all ${i === Math.min(slide, 4) ? 'w-2 h-2 bg-white' : 'w-1.5 h-1.5 bg-white/60'}`} />
                ))}
              </div>
            </>
          )}

          {p.zone && (
            <span className="absolute bottom-2.5 left-2.5 bg-black/60 text-white text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded">
              {p.zone} Blr
            </span>
          )}
          <div className="absolute bottom-2.5 right-2.5 flex gap-1.5">
            {photos.length > 0 && (
              <span className="flex items-center gap-1 bg-black/60 text-white text-[11px] font-semibold px-2 py-1 rounded">
                <MdPhotoLibrary className="w-3.5 h-3.5" /> {photos.length}
              </span>
            )}
            {p.video && (
              <span className="flex items-center gap-1 bg-black/60 text-white text-[11px] font-semibold px-2 py-1 rounded">
                <MdPlayCircleOutline className="w-3.5 h-3.5" /> 1
              </span>
            )}
          </div>
        </Link>

        {/* ── Details ── */}
        <div className="flex-1 min-w-0 py-1">
          {/* Header: builder logo + name */}
          <div className="flex items-start gap-3">
            <div className="w-14 h-14 shrink-0 rounded-lg border border-gray-200 bg-white flex items-center justify-center overflow-hidden">
              {p.builderLogo
                ? <img src={p.builderLogo} alt={p.developer || ''} className="w-full h-full object-contain p-1" />
                : <span className="font-heading font-black text-lg gold-text">{initials(p.developer || p.name)}</span>}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg md:text-xl font-bold text-gray-900 leading-snug truncate">
                <Link to={url} className="hover:text-gold transition-colors">{p.name}</Link>
              </h3>
              <div className="flex items-center justify-between gap-3 mt-0.5">
                <p className="flex items-center gap-1 text-gray-700 text-sm min-w-0">
                  <MdOutlineLocationOn className="w-4 h-4 shrink-0" />
                  <span className="truncate">{p.location}</span>
                </p>
                <a href={mapUrl(p)} target="_blank" rel="noopener noreferrer"
                  className="hidden sm:flex items-center gap-1 text-gray-700 text-sm underline underline-offset-2 hover:text-gold shrink-0">
                  <MdOutlineMap className="w-4 h-4" /> See on map
                </a>
              </div>
              {p.developer && onBuilder && (
                <button onClick={() => onBuilder(p.developer.trim())} className="text-gray-500 text-xs hover:text-gold">
                  by <span className="font-semibold text-gray-700 hover:text-gold">{p.developer}</span>
                </button>
              )}
            </div>
          </div>

          {/* RERA + tag */}
          {(p.rera || p.tag) && (
            <div className="flex flex-wrap items-center gap-2 mt-3">
              {p.rera && (
                <span className="inline-flex items-center gap-1.5 bg-[#fdf6dc] text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-md max-w-full">
                  <MdOutlineVerifiedUser className="w-4 h-4 text-green-600 shrink-0" />
                  <span className="truncate">RERA: {p.rera}</span>
                  <MdChevronRight className="w-4 h-4 shrink-0" />
                </span>
              )}
              {p.tag && (
                <span className="inline-flex items-center gap-1.5 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-md">
                  <MdOutlineHolidayVillage className="w-4 h-4" /> {p.tag}
                </span>
              )}
            </div>
          )}

          {/* Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-3 py-3 border-y border-gray-200">
            {facts.map(({ key, ...fc }) => <Fact key={key} {...fc} />)}
          </div>

          {/* Highlights */}
          {highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 py-3 border-b border-gray-200">
              {highlights.slice(0, 2).map(h => (
                <span key={h} className="flex items-center gap-1.5 border border-gray-200 text-gray-800 text-sm px-2.5 py-1 rounded-md">
                  <MdCheck className="w-4 h-4 text-green-600" /> {h}
                </span>
              ))}
              {highlights.length > 2 && (
                <span className="border border-gray-200 text-gray-700 text-sm px-2.5 py-1 rounded-md" title={highlights.slice(2).join(', ')}>
                  +{highlights.length - 2}
                </span>
              )}
            </div>
          )}

          {/* Configurations */}
          {configs.length > 0 ? (
            <div className="mt-3">
              <p className="text-gray-900 text-sm font-bold mb-2">Available Configurations</p>
              <div className="relative">
                <div ref={configRef} className="flex gap-2 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pr-8">
                  {configs.map((c, i) => (
                    <div key={i} className="shrink-0 w-[140px] border border-gray-200 rounded-md px-2.5 py-2 hover:border-gold transition-colors">
                      <p className="text-gray-900 text-sm font-bold whitespace-nowrap truncate">
                        {c.bhk}{c.price && <span> • {c.price}</span>}
                      </p>
                      {c.size && <p className="text-gray-600 text-xs mt-0.5 whitespace-nowrap">{c.size}</p>}
                    </div>
                  ))}
                </div>
                {configs.length > 2 && (
                  <button type="button" onClick={() => configRef.current?.scrollBy({ left: 300, behavior: 'smooth' })} aria-label="More configurations"
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-gray-600 text-white flex items-center justify-center shadow hover:bg-gray-800">
                    <MdChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-1.5">
              {p.bedrooms && (
                <p className="flex items-center gap-1.5 text-gray-800 text-sm font-semibold">
                  <MdOutlineHome className="w-4 h-4 text-gray-500" /> {p.bedrooms}
                </p>
              )}
              {p.desc && <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">{p.desc}</p>}
            </div>
          )}
        </div>

        {/* ── Price + actions ── */}
        <div className="md:w-[180px] lg:w-[190px] shrink-0 bg-[#f2f5fa] rounded-xl p-4 flex flex-col">
          <p className="text-gray-600 text-sm">Starting from</p>
          <p className="text-2xl font-bold text-gray-900 leading-tight mt-0.5">
            {range ? formatLakhs(range.lo) : p.price}
          </p>
          {p.pricePerSqft && <p className="text-gray-700 text-xs mt-1">{p.pricePerSqft} <span className="text-gray-500">/Sq. Ft</span></p>}
          {range && range.hi > range.lo && <p className="text-gray-500 text-xs mt-0.5">up to {formatLakhs(range.hi)}</p>}
          <Link to={url} className="text-gray-700 text-xs underline underline-offset-2 mt-1 hover:text-gold">View details</Link>

          <div className="mt-auto pt-5 space-y-2">
            <Link to={`/contact?project=${encodeURIComponent(p.name)}`}
              className="w-full flex items-center justify-center gap-2 bg-gold-gradient text-white font-bold text-sm py-3 rounded-lg hover:opacity-90 transition-opacity">
              <MdPhoneInTalk className="w-4 h-4" /> Get a Call Back
            </Link>
            {p.brochure ? (
              <button onClick={() => onBrochure(p)}
                className="w-full flex items-center justify-center gap-2 bg-white border border-gray-900 text-gray-900 font-bold text-sm py-3 rounded-lg hover:bg-gray-900 hover:text-white transition-colors">
                <MdOutlineFileDownload className="w-4 h-4" /> Get Brochure
              </button>
            ) : digitsOnly(whatsapp) && (
              <a href={whatsappUrl(whatsapp, p)} target="_blank" rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-white border border-[#25D366] text-[#128C7E] font-bold text-sm py-3 rounded-lg hover:bg-[#25D366] hover:text-white transition-colors">
                <FaWhatsapp className="w-4 h-4" /> WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
