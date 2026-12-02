import { useMemo, useState } from 'react';
import { MdOutlineBathtub, MdOutlineBalcony, MdOutlineSquareFoot } from 'react-icons/md';
import { bhkSummary } from '../utils/projectUtils';
import ProjectImage from './ProjectImage';

// "1 BHK Apartment" → "1 BHK", "Retail Shop" → "Retail Shop"
const groupOf = (name = '') => {
  const m = name.match(/(\d+(?:\.\d+)?)\s*bhk/i);
  return m ? `${m[1]} BHK` : name.trim() || 'Other';
};

const plural = (n, word) => {
  const num = parseFloat(n);
  return `${n} ${word}${Number.isFinite(num) && num !== 1 ? 's' : ''}`;
};

/**
 * Floor plans & pricing block in the Square Yards style.
 * - Tabs filter by unit type (All, 1 BHK, 2 BHK, Retail Shop…)
 * - One card per configuration with plan image, size, baths, balconies, price
 */
export default function FloorPlansPricing({ project, onEnquire, onViewPlan }) {
  const configs = useMemo(() => project.configs || [], [project.configs]);
  // Extra plan images that are not attached to a configuration
  const loosePlans = (project.floorPlans || []).filter(f => f.img);

  const groups = useMemo(() => {
    const seen = [];
    configs.forEach(c => { const g = groupOf(c.bhk); if (!seen.includes(g)) seen.push(g); });
    return seen.sort((a, b) => {
      const na = parseFloat(a), nb = parseFloat(b);
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      if (Number.isFinite(na)) return -1;
      if (Number.isFinite(nb)) return 1;
      return a.localeCompare(b);
    });
  }, [configs]);

  const [tab, setTab] = useState('All');
  const [open, setOpen] = useState(false);
  const shown = tab === 'All' ? configs : configs.filter(c => groupOf(c.bhk) === tab);

  // Use a config's own image, else a loose plan whose title mentions the same type
  const planFor = (c) => {
    if (c.img) return c.img;
    const g = groupOf(c.bhk).toLowerCase();
    return loosePlans.find(f => (f.title || '').toLowerCase().includes(g))?.img || '';
  };

  const summary = bhkSummary(configs);
  const sizes = configs.map(c => c.size).filter(Boolean);
  const intro = `${project.name} offers ${summary || 'a range of'} ${/bhk/i.test(summary) ? 'homes' : 'units'}`
    + `${sizes.length ? ` with sizes from ${sizes[0]}${sizes.length > 1 ? ` to ${sizes[sizes.length - 1]}` : ''}` : ''}`
    + `, designed to provide comfortable living spaces${project.location ? ` at ${project.location}` : ''}.`
    + ` Prices start at ${configs.find(c => c.price)?.price || project.price}.`
    + ' Every unit is planned for natural light, cross ventilation and efficient use of space.';

  return (
    <div>
      {/* Intro */}
      <div className="mb-5">
        <p className={`text-gray-700 text-[15px] leading-relaxed ${open ? '' : 'line-clamp-2'}`}>{intro}</p>
        <button onClick={() => setOpen(o => !o)} className="text-gray-900 text-sm font-bold underline underline-offset-2 mt-1">
          {open ? 'Read Less' : 'Read More'}
        </button>
      </div>

      {/* Tabs */}
      {groups.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 mb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {['All', ...groups].map(g => (
            <button key={g} onClick={() => setTab(g)}
              className={`shrink-0 px-5 py-2.5 rounded-lg text-sm font-bold border transition-colors ${
                tab === g ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-900 border-gray-300 hover:border-gray-900'
              }`}>
              {g}
            </button>
          ))}
        </div>
      )}

      {/* Cards */}
      <div className="space-y-4">
        {shown.map((c, i) => {
          const plan = planFor(c);
          return (
            <div key={`${c.bhk}-${i}`} className="border border-gray-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-5 hover:shadow-md transition-shadow">
              {/* Plan image */}
              <button type="button" disabled={!plan} onClick={() => plan && onViewPlan(plan, c.bhk)}
                className="w-full sm:w-44 h-40 shrink-0 rounded-xl border border-gray-200 bg-[#f7f7f7] overflow-hidden flex items-center justify-center disabled:cursor-default">
                {plan
                  ? <ProjectImage src={plan} alt={`${c.bhk} floor plan`} className="w-full h-full object-contain hover:scale-105 transition-transform duration-500" />
                  : <MdOutlineSquareFoot className="w-14 h-14 text-gray-300" />}
              </button>

              {/* Details */}
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-4 border-b border-gray-200">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-gray-900 leading-snug">
                      {c.bhk || 'Unit'}{c.size && <> - {c.size}</>}
                      {c.size && <span className="text-gray-500 text-xs font-normal ml-1">(Saleable)</span>}
                    </h3>
                    {(c.bathrooms || c.balconies) && (
                      <div className="flex flex-wrap gap-5 mt-2 text-gray-600 text-sm">
                        {c.bathrooms && <span className="flex items-center gap-1.5"><MdOutlineBathtub className="w-4 h-4" />{plural(c.bathrooms, 'Bathroom')}</span>}
                        {c.balconies && <span className="flex items-center gap-1.5"><MdOutlineBalcony className="w-4 h-4" />{plural(c.balconies, 'Balcony').replace('Balconys', 'Balconies')}</span>}
                      </div>
                    )}
                  </div>
                  <div className="md:text-left shrink-0 md:min-w-[150px]">
                    <p className="text-gray-600 text-sm">Asking price</p>
                    <p className="text-xl font-bold text-gray-900">{c.price || 'On Request'}</p>
                    <p className="text-gray-600 text-sm">+ applicable charges</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-4 mt-auto">
                  <button type="button" disabled={!plan} onClick={() => onViewPlan(plan, c.bhk)}
                    className="px-5 py-2.5 rounded-lg border border-gray-900 text-gray-900 text-sm font-bold hover:bg-gray-900 hover:text-white transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-900">
                    View Floor Plan
                  </button>
                  <button type="button" onClick={() => onEnquire(c)}
                    className="px-6 py-2.5 rounded-lg bg-gold-gradient text-white text-sm font-bold hover:opacity-90">
                    Enquire Now
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Plans that are not linked to any configuration */}
      {configs.length === 0 && loosePlans.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {loosePlans.map((fp, i) => (
            <button key={fp.img + i} onClick={() => onViewPlan(fp.img, fp.title)}
              className="border border-gray-200 rounded-lg overflow-hidden hover:border-gold text-left">
              <div className="h-40 bg-gray-50"><img src={fp.img} alt={fp.title} className="w-full h-full object-contain" /></div>
              <p className="px-3 py-2 text-sm font-semibold text-gray-900 border-t border-gray-100">{fp.title || `Floor Plan ${i + 1}`}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
