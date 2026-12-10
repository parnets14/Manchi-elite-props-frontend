import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../admin/context/DataContext';
import { MdCheck, MdSearch, MdTune, MdRefresh, MdClose } from 'react-icons/md';
import CallBackModal from '../components/CallBackModal';
import ProjectListCard from '../components/ProjectListCard';
import { WHATSAPP_NUMBER } from '../utils/whatsapp';
import { parsePrice, localityOf } from '../utils/projectUtils';

// ── Filter options ───────────────────────────────────────────────────────────
const STATUS_CHIPS = [
  { label: 'Ready to Move',      value: 'Ready to Move' },
  { label: 'Under Construction', value: 'Ongoing'       },
  { label: 'New Launch',         value: 'New Launch'    },
  { label: 'Upcoming',           value: 'Upcoming'      },
  { label: 'Available',          value: 'Available'     },
];

const ZONES = ['East', 'North', 'South', 'Central', 'West'];

const PROPERTY_TYPES = [
  { label: 'Apartment',  value: 'apartment'  },
  { label: 'Villa',      value: 'villa'      },
  { label: 'Plot',       value: 'plot'       },
  { label: 'Commercial', value: 'commercial' },
];

const BHK_OPTIONS = [1, 2, 3, 4, 5];

const SORTS = [
  { label: 'Relevance',          value: 'relevance' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Newest First',       value: 'newest'    },
];



const projectStats = [
  { val: '120+', lbl: 'Projects Completed' },
  { val: '8',    lbl: 'Active Projects' },
  { val: '15+',  lbl: 'Locations Covered' },
  { val: '100%', lbl: 'RERA Compliant' },
];

function getBhks(p) {
  const text = [p.bedrooms, ...(p.configs || []).map(c => c.bhk)].join(' ');
  return new Set((text.match(/\d+/g) || []).map(Number));
}

// ── Sidebar pieces ───────────────────────────────────────────────────────────
function FilterBlock({ title, children }) {
  return (
    <div className="py-5 border-b border-gray-100 last:border-b-0">
      <p className="text-gray-900 font-bold text-sm mb-3">{title}</p>
      {children}
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border transition-colors ${
        active ? 'bg-gold/10 border-gold text-gray-900 font-semibold' : 'border-gray-200 text-gray-600 hover:border-gold'
      }`}>
      <MdCheck className={`w-3.5 h-3.5 ${active ? 'text-gold' : 'text-gray-300'}`} />
      {children}
    </button>
  );
}

// Searchable checkbox list (Localities, Builders)
function CheckList({ options, selected, onToggle, placeholder }) {
  const [term, setTerm] = useState('');
  const shown = options.filter(o => o.value.toLowerCase().includes(term.trim().toLowerCase()));
  if (!options.length) return <p className="text-gray-400 text-xs">None added yet.</p>;
  return (
    <>
      {options.length > 5 && (
        <div className="flex items-center gap-2 border border-gray-300 rounded-md px-3 mb-3 focus-within:border-gold">
          <MdSearch className="w-5 h-5 text-gray-400" />
          <input type="text" value={term} onChange={e => setTerm(e.target.value)} placeholder={placeholder}
            className="w-full py-2 text-sm outline-none bg-transparent" />
        </div>
      )}
      <div className="max-h-48 overflow-y-auto pr-1 space-y-0.5 [scrollbar-width:thin]">
        {shown.map(({ value, count }) => {
          const on = selected.includes(value);
          return (
            <label key={value} className="flex items-center gap-3 py-1.5 cursor-pointer group">
              <input type="checkbox" checked={on} onChange={() => onToggle(value)}
                className="w-4 h-4 accent-[#c9a84c] cursor-pointer" />
              <span className={`flex-1 text-sm truncate ${on ? 'text-gray-900 font-semibold' : 'text-gray-600 group-hover:text-gray-900'}`}>{value}</span>
              <span className="text-gray-400 text-xs">{count}</span>
            </label>
          );
        })}
        {shown.length === 0 && <p className="text-gray-400 text-xs py-1">No match.</p>}
      </div>
    </>
  );
}

// Unique values with counts, most common first
function countBy(items, getKey) {
  const m = new Map();
  items.forEach(it => { const k = getKey(it); if (k) m.set(k, (m.get(k) || 0) + 1); });
  return [...m].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v]);

const EMPTY_FILTERS = {
  q: '', zones: [], localities: [], builders: [], building: '', types: [], bhks: [], statuses: [],
};

// ── Page ─────────────────────────────────────────────────────────────────────
export default function Projects() {
  const { projects: allProjects, contact } = useData();
  const [params, setParams] = useSearchParams();
  const [f, setF] = useState(() => ({
    ...EMPTY_FILTERS,
    builders:   params.getAll('builder'),
    localities: params.getAll('locality'),
    zones:      params.getAll('zone'),
  }));
  const [sort, setSort] = useState('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [callBack, setCallBack] = useState(null);

  // Keep builder / locality / zone in the URL so builder pages can be shared and linked
  useEffect(() => {
    const next = new URLSearchParams();
    f.builders.forEach(b => next.append('builder', b));
    f.localities.forEach(l => next.append('locality', l));
    f.zones.forEach(z => next.append('zone', z));
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  }, [f.builders, f.localities, f.zones, params, setParams]);

  const builderOptions  = useMemo(() => countBy(allProjects, p => (p.developer || '').trim()), [allProjects]);
  const localityOptions = useMemo(() => countBy(allProjects, p => localityOf(p.location)), [allProjects]);

  const set = (k, v) => setF(prev => ({ ...prev, [k]: v }));
  const activeCount =
    (f.q ? 1 : 0) + f.zones.length + f.localities.length + f.builders.length +
    (f.building ? 1 : 0) + f.types.length + f.bhks.length + f.statuses.length;

  const oneBuilder = f.builders.length === 1 ? f.builders[0] : '';
  const oneLocality = f.localities.length === 1 ? f.localities[0] : '';
  const place = oneLocality ? `${oneLocality}, Bangalore` : f.zones.length === 1 ? `${f.zones[0]} Bangalore` : 'Bangalore';

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase();

    const filtered = allProjects.filter(p => {
      const cat = (p.category || '').toLowerCase();
      if (q && !`${p.name} ${p.location} ${p.zone || ''} ${p.developer || ''}`.toLowerCase().includes(q)) return false;
      if (f.zones.length && !f.zones.includes(p.zone)) return false;
      if (f.localities.length && !f.localities.includes(localityOf(p.location))) return false;
      if (f.builders.length && !f.builders.includes((p.developer || '').trim())) return false;
      if (f.statuses.length && !f.statuses.includes(p.status)) return false;
      if (f.building === 'residential' && cat === 'commercial') return false;
      if (f.building === 'commercial' && cat !== 'commercial') return false;
      if (f.types.length && !f.types.includes(cat)) return false;
      if (f.bhks.length) {
        const have = getBhks(p);
        if (!f.bhks.some(n => have.has(n) || (n === 5 && [...have].some(x => x >= 5)))) return false;
      }
      return true;
    });

    const priceLo = p => parsePrice(p.price)?.lo ?? Infinity;
    const sorted = [...filtered];
    if (sort === 'price-asc')  sorted.sort((a, b) => priceLo(a) - priceLo(b));
    if (sort === 'price-desc') sorted.sort((a, b) => (parsePrice(b.price)?.lo ?? -1) - (parsePrice(a.price)?.lo ?? -1));
    if (sort === 'newest')     sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    // 'relevance' keeps upload order: the first project added is shown first
    if (sort === 'relevance')  sorted.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    return sorted;
  }, [allProjects, f, sort]);

  const sidebar = (
    <div className="bg-white border border-gray-200 rounded-xl px-5">
      <div className="flex items-center justify-between pt-5 pb-3 border-b border-gray-100">
        <p className="text-gray-900 font-bold text-sm tracking-widest uppercase">Filters</p>
        <button onClick={() => setF(EMPTY_FILTERS)} className="flex items-center gap-1 text-gray-600 text-sm underline underline-offset-2 hover:text-gold">
          <MdRefresh className="w-4 h-4" /> Reset
        </button>
      </div>

      <FilterBlock title="Search">
        <div className="flex items-center gap-2 border border-gray-300 rounded-md px-3 focus-within:border-gold">
          <MdSearch className="w-5 h-5 text-gray-400" />
          <input type="text" value={f.q} onChange={e => set('q', e.target.value)}
            placeholder="Project, locality or builder"
            className="w-full py-2.5 text-sm outline-none bg-transparent" />
        </div>
      </FilterBlock>

      <FilterBlock title="Zone">
        <div className="flex flex-wrap gap-2">
          {ZONES.map(z => (
            <Chip key={z} active={f.zones.includes(z)} onClick={() => set('zones', toggle(f.zones, z))}>
              {z} Bangalore
            </Chip>
          ))}
        </div>
      </FilterBlock>

      <FilterBlock title="Localities">
        <CheckList options={localityOptions} selected={f.localities} placeholder="Search"
          onToggle={v => set('localities', toggle(f.localities, v))} />
      </FilterBlock>

      <FilterBlock title="Builders">
        <CheckList options={builderOptions} selected={f.builders} placeholder="Search"
          onToggle={v => set('builders', toggle(f.builders, v))} />
      </FilterBlock>

      <FilterBlock title="Building Type">
        <div className="grid grid-cols-2 gap-2">
          {[['residential', 'Residential'], ['commercial', 'Commercial']].map(([v, l]) => (
            <button key={v} onClick={() => set('building', f.building === v ? '' : v)}
              className={`py-2.5 text-sm font-semibold rounded-md border transition-colors ${
                f.building === v ? 'bg-gold/10 border-gold text-gray-900' : 'border-gray-200 text-gray-700 hover:border-gold'
              }`}>
              {l}
            </button>
          ))}
        </div>
      </FilterBlock>

      <FilterBlock title="Property Type">
        <div className="flex flex-wrap gap-2">
          {PROPERTY_TYPES.map(({ label, value }) => (
            <Chip key={value} active={f.types.includes(value)} onClick={() => set('types', toggle(f.types, value))}>
              {label}
            </Chip>
          ))}
        </div>
      </FilterBlock>

      <FilterBlock title="Bedrooms">
        <div className="flex flex-wrap gap-2">
          {BHK_OPTIONS.map(n => (
            <Chip key={n} active={f.bhks.includes(n)} onClick={() => set('bhks', toggle(f.bhks, n))}>
              {n === 5 ? '5+ BHK' : `${n} BHK`}
            </Chip>
          ))}
        </div>
      </FilterBlock>
    </div>
  );

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative pt-44 pb-28 md:min-h-[440px] flex items-end overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1594484208280-efa00f96fc21?w=1800&q=80')` }} />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gold-gradient" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <p className="text-white/50 text-sm mb-3">
            <Link to="/" className="hover:text-gold">Home</Link> <span className="mx-1">›</span>{' '}
            {oneBuilder ? (
              <>
                <button onClick={() => set('builders', [])} className="hover:text-gold">Projects in Bangalore</button>
                <span className="mx-1">›</span> {oneBuilder}
              </>
            ) : `Projects in ${place}`}
          </p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold !text-white">
            {oneBuilder
              ? <>Projects by <span className="text-gold">{oneBuilder}</span> in {place}</>
              : <>New Projects in <span className="text-gold">{place}</span></>}
          </h1>
          <p className="text-white/60 max-w-2xl text-base leading-relaxed mt-4">
            {oneBuilder
              ? `${list.length} project${list.length === 1 ? '' : 's'} by ${oneBuilder}. Compare prices, configurations and possession dates, then get a call back from our advisors.`
              : 'Apartments, villas, plots and commercial spaces across every zone of the city. Filter by builder, locality, budget and configuration to find the right fit.'}
          </p>
        </div>
      </section>

      {/* ── Listing ── */}
      <section className="py-10 bg-[#f6f6f6]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex gap-6 items-start">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:block w-72 shrink-0 sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto [scrollbar-width:thin]">
            {sidebar}
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3 mb-4">
              <p className="text-gray-700 text-sm">
                Showing <span className="font-bold text-gray-900">{list.length}</span> Project{list.length === 1 ? '' : 's'}
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowFilters(true)}
                  className="lg:hidden flex items-center gap-1.5 bg-white border border-gray-300 rounded-md px-3 py-2 text-sm font-semibold">
                  <MdTune className="w-4 h-4" /> Filters{activeCount > 0 && <span className="text-gold">({activeCount})</span>}
                </button>
                <select value={sort} onChange={e => setSort(e.target.value)}
                  className="bg-white border border-gray-300 rounded-md px-3 py-2 text-sm outline-none focus:border-gold">
                  {SORTS.map(s => <option key={s.value} value={s.value}>Sort: {s.label}</option>)}
                </select>
              </div>
            </div>

            {/* Status chips */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {STATUS_CHIPS.map(({ label, value }) => {
                const on = f.statuses.includes(value);
                return (
                  <button key={value} onClick={() => set('statuses', toggle(f.statuses, value))}
                    className={`shrink-0 px-4 py-2 text-sm font-semibold rounded-md border transition-colors ${
                      on ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-800 border-gray-200 hover:border-gold'
                    }`}>
                    {label}
                  </button>
                );
              })}
            </div>

            {list.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl text-center py-20 text-gray-500">
                <p>No projects match these filters.</p>
                <button onClick={() => setF(EMPTY_FILTERS)} className="mt-3 text-gold text-sm font-semibold hover:underline">
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {list.map(p => (
                  <ProjectListCard key={p.id || p.name} p={p} whatsapp={WHATSAPP_NUMBER}
                    onCallBack={pr => setCallBack({ project: pr, mode: 'callback' })}
                    onBrochure={pr => setCallBack({ project: pr, mode: 'brochure' })}
                    onBuilder={b => { set('builders', [b]); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="lg:hidden fixed inset-0 z-[55] bg-black/60" onClick={() => setShowFilters(false)}>
          <div className="absolute inset-y-0 left-0 w-[88%] max-w-sm bg-[#f6f6f6] overflow-y-auto p-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-end mb-2">
              <button onClick={() => setShowFilters(false)} className="p-1 text-gray-500"><MdClose className="w-6 h-6" /></button>
            </div>
            {sidebar}
            <button onClick={() => setShowFilters(false)}
              className="w-full mt-4 bg-gold-gradient text-white font-bold text-sm py-3 rounded-md">
              Show {list.length} Project{list.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      )}

      {callBack && <CallBackModal project={callBack.project} mode={callBack.mode} onClose={() => setCallBack(null)} />}

      {/* ── Stats Bar ── */}
      <section className="py-20 bg-[#0a0a0a]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {projectStats.map(({ val, lbl }) => (
            <div key={lbl} className="border-r border-gold/10 last:border-r-0 px-4">
              <p className="font-heading text-4xl font-black text-gold mb-2">{val}</p>
              <p className="text-white/50 text-xs tracking-widest uppercase">{lbl}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-[#f9f7f4]">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-px bg-gold" />
            <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Exclusive Listings</p>
            <div className="w-8 h-px bg-gold" />
          </div>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            Can't Find What You're <span className="text-gold">Looking For?</span>
          </h2>
          <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-8 mx-auto" />
          <p className="text-gray-500 text-base leading-relaxed mb-8">
            Our advisors have access to exclusive off-market listings. Tell us what you need and we'll find it.
          </p>
          <Link to="/contact" className="btn-gold">Talk to an Advisor</Link>
        </div>
      </section>
    </>
  );
}
