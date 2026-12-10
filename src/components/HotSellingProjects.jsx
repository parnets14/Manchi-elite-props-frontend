import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MdChevronLeft, MdChevronRight, MdOutlineLocationOn, MdOutlineArrowForward, MdOutlineHome } from 'react-icons/md';
import ProjectImage from './ProjectImage';
import { bhkSummary, statusLabel } from '../utils/projectUtils';

// Unit types from configurations first, then the older free-text field
const unitText = (p) => {
  const t = bhkSummary(p.configs || []) || (p.bedrooms || '').trim();
  return t.replace(/\bBH$/i, 'BHK'); // fix truncated "2, 3 & 4 BH"
};

const ZONES = [
  { label: 'All',              value: 'all'     },
  { label: 'East Bangalore',    value: 'East'    },
  { label: 'North Bangalore',   value: 'North'   },
  { label: 'South Bangalore',   value: 'South'   },
  { label: 'Central Bangalore', value: 'Central' },
  { label: 'West Bangalore',    value: 'West'    },
];

// Fallback for projects saved before the "zone" field existed:
// guess the zone from well-known locality names in the location text.
const ZONE_KEYWORDS = {
  East:    ['whitefield', 'marathahalli', 'kr puram', 'varthur', 'sarjapur', 'bellandur', 'brookefield', 'mahadevapura', 'old madras', 'budigere', 'hoskote'],
  North:   ['hebbal', 'yelahanka', 'devanahalli', 'bagalur', 'bagaluru', 'thanisandra', 'hennur', 'jakkur', 'airport', 'sahakar nagar', 'kogilu'],
  South:   ['electronic city', 'jp nagar', 'jayanagar', 'bannerghatta', 'hsr', 'btm', 'kanakapura', 'begur', 'hosur road', 'soukya'],
  Central: ['mg road', 'indiranagar', 'koramangala', 'richmond', 'ulsoor', 'shivajinagar', 'frazer town', 'cunningham', 'lavelle'],
  West:    ['rajajinagar', 'yeshwanthpur', 'malleshwaram', 'vijayanagar', 'kengeri', 'mysore road', 'tumkur road', 'magadi road', 'rr nagar', 'nagarbhavi'],
};

function getZone(p) {
  if (p.zone) return p.zone;
  const loc = (p.location || '').toLowerCase();
  return Object.keys(ZONE_KEYWORDS).find(z => ZONE_KEYWORDS[z].some(k => loc.includes(k))) || '';
}

export default function HotSellingProjects({ projects = [], limit = 10 }) {
  const [zone, setZone] = useState('all');
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const list = useMemo(() => {
    const prioritised = projects.filter(p => p.homePriority > 0).sort((a, b) => a.homePriority - b.homePriority);
    const rest = projects.filter(p => !(p.homePriority > 0));
    const ordered = [...prioritised, ...rest.filter(p => p.featured), ...rest.filter(p => !p.featured)];
    const filtered = zone === 'all' ? ordered : ordered.filter(p => getZone(p) === zone);
    return filtered.slice(0, limit);
  }, [projects, zone, limit]);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [list, updateArrows]);

  const scrollBy = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section className="relative py-20 md:py-24 bg-white overflow-hidden">
      {/* Soft background accents */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gold/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-gold/5 blur-3xl pointer-events-none" />

      <div className="relative w-full px-5 sm:px-8 lg:px-14 2xl:px-24">
        <div>
          {/* Header */}
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-px bg-gold/60" />
              <p className="text-gold tracking-[0.4em] uppercase text-sm font-body">Trending Now</p>
              <div className="w-10 h-px bg-gold/60" />
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900">
              Hot Selling Projects in <span className="gold-text">Bangalore</span>
            </h2>
            <div className="w-16 h-1 bg-gold-gradient mx-auto mt-5" />
            <p className="text-gray-500 text-base md:text-lg leading-relaxed mt-5 max-w-3xl mx-auto">
              Planning a home in Bangalore? These projects are being snapped up the fastest, with great
              locations, strong builder reputations and real lifestyle value.
            </p>
          </div>

          {/* Zone tabs + View all */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div className="flex-1 min-w-0 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-wrap">
              {ZONES.map(({ label, value }) => (
                <button
                  key={value}
                  onClick={() => setZone(value)}
                  className={`shrink-0 px-5 py-2.5 text-sm font-semibold rounded-full border transition-all duration-200 ${
                    zone === value
                      ? 'bg-[#0d0d0d] text-gold border-[#0d0d0d] shadow-md'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-gold hover:text-gold'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <Link to="/projects"
              className="shrink-0 self-start lg:self-auto whitespace-nowrap inline-flex items-center gap-2 border-2 border-gold text-gold font-heading font-bold tracking-widest uppercase px-6 py-2.5 text-sm rounded-full hover:bg-gold hover:text-white transition-all duration-300">
              View All Projects
              <MdOutlineArrowForward className="w-4 h-4" />
            </Link>
          </div>

          {/* Carousel */}
          {list.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              No projects in this zone yet.
              <button onClick={() => setZone('all')} className="ml-2 text-gold hover:underline">Show all</button>
            </div>
          ) : (
            <div className="relative">
              <div
                ref={trackRef}
                onScroll={updateArrows}
                className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pt-2 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {list.map((p, i) => {
                  const z = getZone(p);
                  return (
                    <Link
                      to={`/projects/${p.id}`}
                      key={p.id || p.name}
                      className="group relative snap-start shrink-0 w-[82%] sm:w-[46%] lg:w-[calc(33.333%-14px)] xl:w-[calc(25%-15px)] 2xl:w-[calc(20%-16px)] pl-9 pt-3"
                    >
                      {/* Big outlined rank number, sits over the image corner */}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-0 z-20 font-black leading-none select-none pointer-events-none text-white transition-transform duration-300 group-hover:-translate-y-1"
                        style={{
                          fontFamily: '"Arial Black", "Helvetica Neue", Arial, sans-serif',
                          fontSize: '112px',
                          WebkitTextStroke: '4px #c4c4c4',
                          paintOrder: 'stroke fill',
                          textShadow: '0 4px 12px rgba(0,0,0,0.12)',
                        }}
                      >
                        {i + 1}
                      </span>

                      <div className="relative z-0 h-full flex flex-col bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm transition-all duration-300 group-hover:shadow-xl group-hover:shadow-gold/15 group-hover:border-gold/50 group-hover:-translate-y-1">
                        {/* Image */}
                        <div className="relative h-52 overflow-hidden bg-gray-100">
                          <ProjectImage src={p.img} alt={p.name} label="Image coming soon"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />

                          {p.status && (
                            <span className="absolute top-3 right-3 bg-white/95 text-gray-900 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                              {statusLabel(p.status)}
                            </span>
                          )}
                          {z && (
                            <span className="absolute bottom-3 left-3 bg-gold text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                              {z} Bangalore
                            </span>
                          )}
                        </div>

                        {/* Body */}
                        <div className="flex-1 flex flex-col p-5">
                          <h3 title={p.name} className="font-heading text-lg font-bold text-gray-900 leading-snug line-clamp-2 min-h-[2.75rem] group-hover:text-gold transition-colors">
                            {p.name}
                          </h3>
                          <p className="flex items-center gap-1 text-gray-500 text-sm mt-1.5">
                            <MdOutlineLocationOn className="w-4 h-4 text-gold shrink-0" />
                            <span className="truncate">{p.location}</span>
                          </p>
                          {unitText(p) && (
                            <p className="flex items-center gap-1 text-gray-500 text-sm mt-1">
                              <MdOutlineHome className="w-4 h-4 text-gold shrink-0" />
                              <span className="truncate">{unitText(p)}</span>
                            </p>
                          )}

                          <div className="mt-auto pt-4 flex items-end justify-between gap-2 border-t border-gray-100 mt-4">
                            <div className="min-w-0">
                              <p className="text-gray-400 text-[11px] uppercase tracking-wider">Price</p>
                              <p className="text-gray-900 font-bold text-base truncate">{p.price}</p>
                            </div>
                            <span className="shrink-0 w-9 h-9 rounded-full border border-gold/40 text-gold flex items-center justify-center transition-all duration-300 group-hover:bg-gold group-hover:text-white">
                              <MdOutlineArrowForward className="w-4 h-4" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {canPrev && (
                <button onClick={() => scrollBy(-1)} aria-label="Previous projects"
                  className="hidden md:flex absolute -left-4 top-[110px] z-30 w-11 h-11 items-center justify-center rounded-full bg-[#0d0d0d]/80 text-white hover:bg-gold transition-colors shadow-lg">
                  <MdChevronLeft className="w-6 h-6" />
                </button>
              )}
              {canNext && (
                <button onClick={() => scrollBy(1)} aria-label="Next projects"
                  className="hidden md:flex absolute -right-4 top-[110px] z-30 w-11 h-11 items-center justify-center rounded-full bg-[#0d0d0d]/80 text-white hover:bg-gold transition-colors shadow-lg">
                  <MdChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
