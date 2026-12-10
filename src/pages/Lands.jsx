import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { landsAPI } from '../services/api';
import ProjectImage from '../components/ProjectImage';
import { LAND_TYPES, areaText, placeText, statusBadge } from '../utils/landUtils';
import { MdOutlineLocationOn, MdOutlineSquareFoot, MdOutlineArrowForward, MdSearch, MdStar } from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

export default function Lands() {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');
  const [showSold, setShowSold] = useState(true);

  useEffect(() => {
    landsAPI.getAll()
      .then(res => setLands(res.data.data || []))
      .catch(() => setError('Could not load lands. Please try again later.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lands.filter(l =>
      (type === 'all' || l.landType === type) &&
      (showSold || l.status !== 'Sold') &&
      (!q || [l.title, l.location, l.locality, l.city, l.landmark].some(v => (v || '').toLowerCase().includes(q)))
    );
  }, [lands, type, query, showSold]);

  return (
    <>
      <section className="relative pt-40 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1400&q=80')` }} />
        <div className="absolute inset-0 bg-black/75" />
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gold-gradient" />
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-px bg-gold" />
            <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Plots & Land</p>
            <div className="w-8 h-px bg-gold" />
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold !text-white mb-4">
            Land <span className="text-gold">For Sale</span>
          </h1>
          <div className="w-14 h-0.5 bg-gold-gradient mx-auto mt-4 mb-6" />
          <p className="text-white/70 max-w-2xl mx-auto text-base leading-relaxed">
            Clear-title plots and land parcels in high-growth locations, with full details and expert guidance.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[#f9f7f4] min-h-[50vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Filters */}
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between mb-8">
            <div className="flex flex-wrap gap-2">
              {['all', ...LAND_TYPES].map(t => (
                <button key={t} onClick={() => setType(t)}
                  className={`text-xs font-bold tracking-wider uppercase px-4 py-2 border transition-all ${
                    type === t ? 'bg-gold-gradient text-white border-transparent' : 'bg-white border-gray-200 text-gray-500 hover:border-gold hover:text-gold'}`}>
                  {t === 'all' ? 'All' : t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer select-none">
                <input type="checkbox" checked={showSold} onChange={e => setShowSold(e.target.checked)} className="accent-[#c9a84c]" />
                Show sold
              </label>
              <div className="relative">
                <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search location..."
                  className="bg-white border border-gray-200 pl-10 pr-3 py-2.5 text-sm w-60 focus:outline-none focus:border-gold" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-24 text-gold"><AiOutlineLoading3Quarters className="w-8 h-8 animate-spin" /></div>
          ) : error ? (
            <p className="text-center text-gray-500 py-20">{error}</p>
          ) : filtered.length === 0 ? (
            <p className="text-center text-gray-500 py-20">No lands found. Please check back soon or <Link to="/contact" className="text-gold underline">contact us</Link>.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filtered.map(l => (
                <Link key={l._id} to={`/lands/${l._id}`}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-[0_2px_14px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_30px_rgba(0,0,0,0.12)] transition-shadow">
                  <div className="relative h-56 overflow-hidden">
                    <ProjectImage src={l.img || l.gallery?.[0]} alt={l.title} label="Photo coming soon"
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${l.status === 'Sold' ? 'grayscale' : ''}`} />
                    <span className={`absolute top-3 left-3 text-[11px] font-bold uppercase tracking-wider px-3 py-1 ${statusBadge[l.status]}`}>{l.status}</span>
                    {l.featured && (
                      <span className="absolute top-3 right-3 bg-[#0d0d0d]/85 text-gold text-[11px] font-bold uppercase px-2.5 py-1 flex items-center gap-1">
                        <MdStar /> Featured
                      </span>
                    )}
                    <span className="absolute bottom-3 left-3 bg-white/95 text-gray-800 text-xs font-semibold px-3 py-1">{l.landType}</span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-heading font-bold text-gray-900 text-lg leading-snug line-clamp-2 mb-2">{l.title}</h3>
                    <p className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
                      <MdOutlineLocationOn className="text-gold w-4 h-4 shrink-0" />{placeText(l)}
                    </p>
                    <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                      <div>
                        <p className="font-heading font-black text-xl gold-text leading-none">{l.price}</p>
                        {l.pricePerUnit && <p className="text-gray-400 text-xs mt-1">{l.pricePerUnit}</p>}
                      </div>
                      <p className="flex items-center gap-1.5 text-gray-600 text-sm font-medium">
                        <MdOutlineSquareFoot className="text-gold" />{areaText(l)}
                      </p>
                    </div>
                    <p className="mt-4 text-gold text-xs font-bold tracking-widest uppercase flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                      View Details <MdOutlineArrowForward />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
