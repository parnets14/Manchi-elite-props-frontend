import {
  MdOutlineHome, MdOutlineBusinessCenter, MdOutlineLayers, MdOutlineSchedule, MdOutlineApartment,
  MdOutlineVilla, MdOutlineTerrain, MdOutlineGavel, MdOutlinePaid, MdOutlineGroups,
  MdOutlineVerifiedUser, MdOutlineSupportAgent, MdOutlineKey, MdOutlineTrendingUp, MdOutlineHandshake,
  MdOutlineLocationOn, MdOutlineSecurity, MdOutlineSell, MdOutlineStorefront, MdOutlineConstruction,
  MdOutlineAccountBalance, MdOutlineHomeWork, MdOutlinePublic, MdOutlineSavings,
} from 'react-icons/md';

// Icons the admin can pick for each service (stored by key)
export const SERVICE_ICONS = {
  home: MdOutlineHome,
  business: MdOutlineBusinessCenter,
  layers: MdOutlineLayers,
  clock: MdOutlineSchedule,
  apartment: MdOutlineApartment,
  villa: MdOutlineVilla,
  land: MdOutlineTerrain,
  legal: MdOutlineGavel,
  money: MdOutlinePaid,
  team: MdOutlineGroups,
  verified: MdOutlineVerifiedUser,
  support: MdOutlineSupportAgent,
  key: MdOutlineKey,
  growth: MdOutlineTrendingUp,
  handshake: MdOutlineHandshake,
  location: MdOutlineLocationOn,
  security: MdOutlineSecurity,
  sell: MdOutlineSell,
  store: MdOutlineStorefront,
  construction: MdOutlineConstruction,
  bank: MdOutlineAccountBalance,
  homework: MdOutlineHomeWork,
  global: MdOutlinePublic,
  savings: MdOutlineSavings,
};

export const DEFAULT_SERVICES = [
  { icon: 'home',     title: 'Residential Properties', desc: 'Luxury apartments, villas, and gated communities curated for elevated living.' },
  { icon: 'business', title: 'Commercial Spaces',      desc: 'Premium office spaces, retail outlets, and business parks in prime locations.' },
  { icon: 'layers',   title: 'Plot & Land Deals',      desc: 'Strategic plot investments in high-growth corridors with clear titles.' },
  { icon: 'clock',    title: 'Investment Advisory',    desc: 'Expert guidance on ROI-driven investments tailored to your financial goals.' },
];

export function ServiceIcon({ name, className = 'w-8 h-8' }) {
  const Icon = SERVICE_ICONS[name] || MdOutlineHome;
  return <Icon className={className} />;
}
