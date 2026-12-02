import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useData } from '../admin/context/DataContext';
import { enquiriesAPI, projectsAPI } from '../services/api';
import CallBackModal from '../components/CallBackModal';
import {
  parsePrice, formatLakhs, statusLabel, digitsOnly, mapUrl, whatsappUrl, youtubeEmbed, youtubeThumb,
} from '../utils/projectUtils';
import {
  MdOutlineLocationOn, MdOutlineShare, MdOutlineLocalOffer, MdOutlineApartment, MdOutlineEvent,
  MdOutlineVerifiedUser, MdOutlineBed, MdOutlineSquareFoot, MdOutlineDomain, MdOutlineLayers,
  MdPlayArrow, MdPhotoLibrary, MdClose, MdChevronLeft, MdChevronRight, MdArrowBack, MdCheck,
  MdCheckCircle, MdPhoneInTalk, MdOutlinePerson, MdOutlineEmail, MdOutlinePhone,
  MdLocalFireDepartment, MdOutlinePlace, MdOutlineFileDownload,
} from 'react-icons/md';

const MdCrumb = MdChevronRight;
import { FaWhatsapp } from 'react-icons/fa';

const zoneLabel = (z) => (z ? `${z} Bangalore` : '');

// ── Lightbox for photos and floor plans ──────────────────────────────────────
function Lightbox({ items, start, onClose }) {
  const [i, setI] = useState(start);
  const n = items.length;
  const prev = () => setI(x => (x - 1 + n) % n);
  const next = () => setI(x => (x + 1) % n);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setI(x => (x - 1 + n) % n);
      if (e.key === 'ArrowRight') setI(x => (x + 1) % n);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [n, onClose]);

  const item = items[i];
  return (
    <div className="fixed inset-0 z-[70] bg-black/95 flex flex-col" onClick={onClose}>
      <div className="flex items-center justify-between px-5 py-4 text-white" onClick={e => e.stopPropagation()}>
        <p className="text-sm">{item.title || ''} <span className="text-white/50 ml-2">{i + 1} / {n}</span></p>
        <button onClick={onClose} className="p-1 hover:text-gold"><MdClose className="w-7 h-7" /></button>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 relative" onClick={e => e.stopPropagation()}>
        {n > 1 && (
          <button onClick={prev} className="absolute left-4 w-11 h-11 rounded-full bg-white/10 hover:bg-gold text-white flex items-center justify-center">
            <MdChevronLeft className="w-7 h-7" />
          </button>
        )}
        <img src={item.src} alt={item.title || ''} className="max-h-[80vh] max-w-full object-contain" />
        {n > 1 && (
          <button onClick={next} className="absolute right-4 w-11 h-11 rounded-full bg-white/10 hover:bg-gold text-white flex items-center justify-center">
            <MdChevronRight className="w-7 h-7" />
          </button>
        )}
      </div>
      {n > 1 && (
        <div className="flex gap-2 justify-center p-4 overflow-x-auto" onClick={e => e.stopPropagation()}>
          {items.map((it, idx) => (
            <button key={it.src + idx} onClick={() => setI(idx)}
              className={`w-20 h-14 shrink-0 overflow-hidden border-2 ${idx === i ? 'border-gold' : 'border-transparent opacity-60 hover:opacity-100'}`}>
              <img src={it.src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function VideoModal({ url, onClose }) {
  const embed = youtubeEmbed(url);
  return (
    <div className="fixed inset-0 z-[70] bg-black/95 flex items-center justify-center p-4" onClick={onClose}>
      <button onClick={onClose} className="absolute top-4 right-5 text-white hover:text-gold"><MdClose className="w-8 h-8" /></button>
      <div className="w-full max-w-4xl aspect-video" onClick={e => e.stopPropagation()}>
        {embed
          ? <iframe src={`${embed}?autoplay=1`} title="Project video" className="w-full h-full" allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
          : <video src={url} controls autoPlay className="w-full h-full bg-black" />}
      </div>
    </div>
  );
}

// ── Compact card used for builder / similar lists ────────────────────────────
function MiniCard({ s }) {
  const r = parsePrice(s.price);
  const configs = s.configs || [];
  return (
    <Link to={`/projects/${s.id}`}
      className="group snap-start shrink-0 w-[270px] flex flex-col border border-gray-200 rounded-xl overflow-hidden bg-white hover:border-gold hover:shadow-lg transition-all">
      <div className="relative h-40 bg-gray-100 overflow-hidden">
        {s.img && <img src={s.img} alt={s.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />}
        {s.status && <span className="absolute top-2 left-2 bg-white/95 text-gray-900 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">{statusLabel(s.status)}</span>}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <p className="font-heading font-bold text-gray-900 truncate group-hover:text-gold">{s.name}</p>
        <p className="flex items-center gap-1 text-gray-500 text-xs truncate mt-0.5"><MdOutlineLocationOn className="w-3.5 h-3.5 shrink-0" />{s.location}</p>
        <p className="text-gray-900 font-bold mt-2">
          {r ? formatLakhs(r.lo) : s.price}
          {s.pricePerSqft && <span className="text-gray-400 text-xs font-normal"> · {s.pricePerSqft}/Sq.Ft</span>}
        </p>
        {(s.units || s.totalArea) && (
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-100 text-xs">
            {s.units && <div><p className="text-gray-400">Units</p><p className="font-semibold text-gray-900">{s.units}</p></div>}
            {s.totalArea && <div><p className="text-gray-400">Total area</p><p className="font-semibold text-gray-900">{s.totalArea}</p></div>}
          </div>
        )}
        {configs.length > 0 && (
          <p className="text-gray-600 text-xs mt-3 truncate">{configs.map(c => c.bhk).filter(Boolean).join(', ')}</p>
        )}
      </div>
    </Link>
  );
}

// ── Sidebar enquiry form ─────────────────────────────────────────────────────
function ContactForm({ project }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [state, setState] = useState('idle');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setErr('Please enter your name.');
    if (digitsOnly(form.phone).length < 10) return setErr('Please enter a valid 10-digit phone number.');
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return setErr('Please enter a valid email.');
    setErr(''); setState('sending');
    try {
      await enquiriesAPI.create({
        name: form.name.trim(), email: form.email.trim(), phone: `+91 ${form.phone.trim()}`,
        type: project.type, city: project.location,
        message: `Enquiry from project page: ${project.name}`,
      });
      setState('done');
    } catch {
      setState('idle'); setErr('Something went wrong. Please try again.');
    }
  };

  const field = 'flex items-center border border-gray-300 rounded-md focus-within:border-gold bg-white';
  const input = 'flex-1 min-w-0 px-3 py-3 text-sm outline-none bg-transparent';

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex items-center gap-1.5 bg-gold/15 text-gray-900 text-xs font-semibold px-4 py-2">
        <MdLocalFireDepartment className="w-4 h-4 text-orange-500" />
        Selling Fast <span className="text-gray-400">|</span> Book Your Home Now!
      </div>
      <div className="p-5">
        <h3 className="font-heading text-lg font-bold text-gray-900">Contact Our Property Experts</h3>
        <p className="text-gray-500 text-xs mt-1 mb-4">Get the best price, site visit and exclusive offers for {project.name}.</p>

        {state === 'done' ? (
          <div className="text-center py-6">
            <MdCheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
            <p className="font-semibold text-gray-900">Thank you!</p>
            <p className="text-gray-500 text-sm">Our advisor will contact you shortly.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <label className={field}>
              <input className={input} placeholder="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              <MdOutlinePerson className="w-5 h-5 text-gray-400 mr-3" />
            </label>
            <label className={field}>
              <input className={input} type="email" placeholder="Email ID" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              <MdOutlineEmail className="w-5 h-5 text-gray-400 mr-3" />
            </label>
            <label className={field}>
              <span className="pl-3 pr-2 text-sm text-gray-700 border-r border-gray-200">+91</span>
              <input className={input} type="tel" placeholder="Phone Number" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              <MdOutlinePhone className="w-5 h-5 text-gray-400 mr-3" />
            </label>
            {err && <p className="text-red-500 text-xs">{err}</p>}
            <button type="submit" disabled={state === 'sending'}
              className="w-full flex items-center justify-center gap-2 bg-gold-gradient text-white font-bold text-sm py-3 rounded-md hover:opacity-90 disabled:opacity-60">
              <MdPhoneInTalk className="w-4 h-4" /> {state === 'sending' ? 'Sending…' : 'Contact Now'}
            </button>
          </form>
        )}

        <ul className="mt-5 space-y-2 text-xs text-gray-600">
          {['Dedicated relationship manager', 'Free site visit with pickup', 'Best price and offers guaranteed', 'Home loan assistance'].map(t => (
            <li key={t} className="flex items-center gap-2"><MdCheck className="w-4 h-4 text-gold" />{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects, contact } = useData();
  const fromContext = projects.find(p => String(p.id) === id);
  const [fetched, setFetched] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const p = fromContext || fetched;

  const [lightbox, setLightbox] = useState(null); // { items, start }
  const [showVideo, setShowVideo] = useState(false);
  const [callBack, setCallBack] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const [navTop, setNavTop] = useState(0);
  const [activeSec, setActiveSec] = useState('about');
  const [aboutOpen, setAboutOpen] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fall back to the API if the project is not in the preloaded list
  useEffect(() => {
    if (fromContext) return;
    let alive = true;
    projectsAPI.getOne(id)
      .then(res => { if (alive) setFetched({ ...res.data.data, id: res.data.data._id }); })
      .catch(() => { if (alive) setNotFound(true); });
    return () => { alive = false; };
  }, [id, fromContext]);

  // Track main navbar height so the sticky bar sits under it
  useEffect(() => {
    const measure = () => {
      const h = document.querySelector('header')?.offsetHeight || 0;
      setNavTop(h);
      setShowSticky(window.scrollY > 650);
    };
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => { window.removeEventListener('scroll', measure); window.removeEventListener('resize', measure); };
  }, []);

  const photos = useMemo(() => {
    if (!p) return [];
    return [...new Set([p.img, ...(p.gallery || [])].filter(Boolean))].map(src => ({ src, title: p.name }));
  }, [p]);
  const plans = useMemo(() => (p?.floorPlans || []).filter(f => f.img).map(f => ({ src: f.img, title: f.title })), [p]);

  const byBuilder = useMemo(() => {
    const dev = (p?.developer || '').trim().toLowerCase();
    if (!dev) return [];
    return projects.filter(x => x.id !== p.id && (x.developer || '').trim().toLowerCase() === dev);
  }, [projects, p]);

  const sections = useMemo(() => {
    if (!p) return [];
    return [
      { id: 'about',     label: 'About the Project', show: true },
      { id: 'pricing',   label: 'Floor Plans and Pricing', show: (p.configs || []).length > 0 || plans.length > 0 },
      { id: 'gallery',   label: 'Gallery', show: photos.length > 1 },
      { id: 'amenities', label: 'Amenities', show: (p.amenities || []).length > 0 },
      { id: 'location',  label: 'Location and Connectivity', show: true },
      { id: 'rera',      label: 'RERA Details', show: !!p.rera },
      { id: 'builder',   label: `More by ${p.developer || 'Builder'}`, show: byBuilder.length > 0 },
      { id: 'similar',   label: 'Similar Projects', show: true },
    ].filter(s => s.show);
  }, [p, photos.length, plans.length, byBuilder.length]);

  // Highlight the tab of the section currently in view
  useEffect(() => {
    if (!sections.length) return;
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActiveSec(e.target.id); }),
      { rootMargin: '-40% 0px -55% 0px' },
    );
    sections.forEach(s => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [sections]);

  const similar = useMemo(() => {
    if (!p) return [];
    const builderIds = new Set(byBuilder.map(x => x.id));
    const others = projects.filter(x => x.id !== p.id && !builderIds.has(x.id));
    const score = x => (x.zone && x.zone === p.zone ? 2 : 0) + (x.category === p.category ? 1 : 0);
    return [...others].sort((a, b) => score(b) - score(a)).slice(0, 3);
  }, [projects, p, byBuilder]);

  if (!p) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center pt-40 pb-20 text-center px-6">
        {notFound ? (
          <div>
            <h2 className="font-heading text-3xl font-bold text-gray-900 mb-3">Project not found</h2>
            <p className="text-gray-500 mb-6">This project may have been removed.</p>
            <Link to="/projects" className="btn-gold">Browse Projects</Link>
          </div>
        ) : (
          <p className="text-gray-400">Loading project…</p>
        )}
      </div>
    );
  }

  const range = parsePrice(p.price);
  const priceText = range ? (range.hi > range.lo ? `${formatLakhs(range.lo)} - ${formatLakhs(range.hi)}` : formatLakhs(range.lo)) : p.price;
  const configs = p.configs || [];
  const bhkText = p.bedrooms || configs.map(c => c.bhk).filter(Boolean).join(', ');
  const why = p.whyConsider || [];
  const aboutParas = (p.about || p.desc || '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  const hasWa = !!digitsOnly(contact?.whatsapp);

  const summary = [
    p.totalArea && `The project covers ${p.totalArea}`,
    p.area && `${p.totalArea ? 'with units' : 'Units are'} sized ${p.area}`,
  ].filter(Boolean).join(' ');
  const summaryLine = `${summary ? `${summary}. ` : ''}Starting price is ${range ? formatLakhs(range.lo) : p.price}, and it is currently ${statusLabel(p.status)}.`;

  const scrollTo = (sid) => {
    const el = document.getElementById(sid);
    if (!el) return;
    const offset = navTop + 70;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: p.name, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard?.writeText(url);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    }
  };

  const facts = [
    { icon: MdOutlineApartment, label: 'Project Status', value: statusLabel(p.status) },
    p.possession && { icon: MdOutlineEvent, label: 'Possession Starting From', value: p.possession },
  ].filter(Boolean);
  const facts2 = [
    { icon: MdOutlineBed,        label: 'Unit Config',     value: bhkText     || 'On Request' },
    { icon: MdOutlineSquareFoot, label: 'Size',            value: p.area      || 'On Request' },
    { icon: MdOutlineDomain,     label: 'Number of Units', value: p.units     || 'On Request' },
    { icon: MdOutlineLayers,     label: 'Total Area',      value: p.totalArea || 'On Request' },
  ].filter(Boolean);

  const secTitle = 'font-heading text-2xl font-bold text-gray-900 mb-5 pb-3 border-b border-gray-100';
  const card = 'bg-white border border-gray-200 rounded-xl p-6 md:p-8 scroll-mt-40';

  return (
    <div className="bg-[#f6f6f6] pb-20">
      {/* Sticky sub-header with section tabs */}
      <div
        className={`fixed left-0 w-full z-40 bg-white border-b border-gray-200 shadow-sm transition-all duration-300 ${showSticky ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0 pointer-events-none'}`}
        style={{ top: navTop }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between py-2.5 gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/projects'))} className="p-1 text-gray-700 hover:text-gold"><MdArrowBack className="w-6 h-6" /></button>
              <div className="min-w-0">
                <p className="font-heading font-bold text-gray-900 truncate">{p.name}</p>
                <p className="flex items-center gap-1 text-gray-500 text-xs truncate"><MdOutlineLocationOn className="w-3.5 h-3.5" />{p.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <p className="hidden md:block font-bold text-gray-900 mr-2">{priceText}</p>
              <button onClick={() => setCallBack(true)} className="hidden sm:flex items-center gap-1.5 bg-gold-gradient text-white text-xs font-bold px-4 py-2 rounded-md">
                <MdPhoneInTalk className="w-4 h-4" /> Get a Call Back
              </button>
            </div>
          </div>
          <nav className="flex gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sections.map(s => (
              <button key={s.id} onClick={() => scrollTo(s.id)}
                className={`shrink-0 py-3 text-sm font-semibold border-b-2 transition-colors ${activeSec === s.id ? 'border-gold text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
                {s.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* ── Top area ── */}
      <div className="bg-white pt-40 pb-8 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {/* Back button + breadcrumb */}
          <div className="flex items-center gap-4 mb-5">
          <button
            onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/projects'))}
            className="shrink-0 inline-flex items-center gap-1.5 border border-gray-300 rounded-md px-3 py-1.5 text-sm font-semibold text-gray-700 hover:border-gold hover:text-gold transition-colors"
          >
            <MdArrowBack className="w-4 h-4" /> Back
          </button>
          <nav className="flex flex-wrap items-center gap-1 text-xs text-gray-500">
            <Link to="/" className="hover:text-gold">Home</Link>
            <MdCrumb className="w-4 h-4" />
            <Link to="/projects" className="hover:text-gold">New Projects in Bangalore</Link>
            {p.zone && (<><MdCrumb className="w-4 h-4" /><span>Projects in {zoneLabel(p.zone)}</span></>)}
            <MdCrumb className="w-4 h-4" />
            <span className="text-gray-900">{p.name}</span>
          </nav>
          </div>

          {/* Title row */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-16 h-16 shrink-0 border border-gray-200 rounded-lg flex items-center justify-center bg-[#faf7f0]">
                <span className="font-heading font-black text-xl gold-text">
                  {(p.developer || p.name).split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <h1 className="font-heading text-2xl md:text-3xl font-bold text-gray-900 leading-tight">{p.name}</h1>
                <p className="text-gray-600 text-sm mt-0.5">
                  {p.location}
                  {p.developer && (
                    <span className="text-gray-400"> · by{' '}
                      <Link to={`/projects?builder=${encodeURIComponent(p.developer.trim())}`}
                        className="text-gray-700 font-semibold underline underline-offset-2 hover:text-gold">{p.developer}</Link>
                    </span>
                  )}
                </p>
                <a href={mapUrl(p)} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-gray-700 text-sm underline underline-offset-2 hover:text-gold mt-1">
                  <MdOutlinePlace className="w-4 h-4" /> See on map
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {p.zone && <span className="hidden sm:inline-block bg-gold/10 border border-gold/40 text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-md">{zoneLabel(p.zone)}</span>}
              <button onClick={share} className="flex items-center gap-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:border-gold">
                <MdOutlineShare className="w-4 h-4" /> {copied ? 'Link copied' : 'Share'}
              </button>
            </div>
          </div>
          <p className="text-gray-600 text-sm mt-4">{summaryLine}</p>

          {/* Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-3 mt-6 md:h-[440px]">
            <button onClick={() => photos.length && setLightbox({ items: photos, start: 0 })}
              className="relative md:col-span-2 md:row-span-2 h-64 md:h-auto rounded-xl overflow-hidden bg-gray-100 group">
              {p.img
                ? <img src={p.img} alt={p.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                : <span className="text-gray-400 text-sm">No Image</span>}
              {p.status && (
                <span className="absolute top-4 left-4 bg-gold text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded">{statusLabel(p.status)}</span>
              )}
            </button>

            {/* Photos tile */}
            <button onClick={() => photos.length && setLightbox({ items: photos, start: photos.length > 1 ? 1 : 0 })}
              className="relative hidden md:block rounded-xl overflow-hidden bg-gray-100 group">
              {(photos[1] || photos[0]) && <img src={(photos[1] || photos[0]).src} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />}
              <span className="absolute bottom-3 left-3 flex items-center gap-1 bg-white text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-md shadow">
                <MdPhotoLibrary className="w-4 h-4" /> {photos.length > 1 ? `+${photos.length - 1} Photos` : 'View Photo'}
              </span>
            </button>

            {/* Floor plan tile */}
            <button onClick={() => (plans.length ? setLightbox({ items: plans, start: 0 }) : scrollTo('pricing'))}
              className="relative hidden md:flex items-center justify-center rounded-xl overflow-hidden bg-[#faf7f0] border border-gray-200 group">
              {plans[0]
                ? <img src={plans[0].src} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                : <MdOutlineSquareFoot className="w-16 h-16 text-gold/40" />}
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-md shadow border border-gray-200">
                {plans.length ? `Floor Plans (${plans.length})` : 'Floor Plans & Pricing'}
              </span>
            </button>

            {/* Video tile */}
            <button onClick={() => (p.video ? setShowVideo(true) : photos.length && setLightbox({ items: photos, start: 0 }))}
              className="relative hidden md:block md:col-span-2 rounded-xl overflow-hidden bg-gray-900 group">
              {(youtubeThumb(p.video) || photos[2]?.src || p.img) && (
                <img src={youtubeThumb(p.video) || photos[2]?.src || p.img} alt="" className="w-full h-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />
              )}
              {p.video ? (
                <>
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-14 h-14 rounded-full bg-black/60 group-hover:bg-gold text-white flex items-center justify-center transition-colors">
                      <MdPlayArrow className="w-8 h-8" />
                    </span>
                  </span>
                  <span className="absolute bottom-3 left-3 bg-white text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-md shadow">Video</span>
                </>
              ) : (
                <span className="absolute bottom-3 left-3 bg-white text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-md shadow">View Gallery</span>
              )}
            </button>
          </div>

          {/* Price card + why consider */}
          <div className="grid lg:grid-cols-3 gap-4 mt-5">
            <div className="lg:col-span-2 border border-gray-200 rounded-xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-gray-100">
                <div className="flex items-start gap-3">
                  <MdOutlineLocalOffer className="w-6 h-6 text-gray-500 mt-1" />
                  <div>
                    <p className="text-2xl font-black text-gray-900">{priceText}</p>
                    {p.pricePerSqft && <p className="text-gray-500 text-sm">{p.pricePerSqft} Per Sq. Ft.</p>}
                  </div>
                </div>
                {p.rera && (
                  <button onClick={() => scrollTo('rera')}
                    className="flex items-center gap-1.5 bg-[#faf3dc] border border-gold/30 text-gray-800 text-xs font-semibold px-3 py-2 rounded-md max-w-full">
                    <MdOutlineVerifiedUser className="w-4 h-4 text-green-600 shrink-0" />
                    <span className="truncate max-w-[220px]">RERA: {p.rera}</span>
                    <MdChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-b border-gray-100">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-2.5">
                    <Icon className="w-6 h-6 text-gray-500 shrink-0" />
                    <div><p className="text-gray-500 text-xs">{label}</p><p className="text-gray-900 font-bold text-sm">{value}</p></div>
                  </div>
                ))}
              </div>

              {facts2.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                  {facts2.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-2.5 min-w-0">
                      <Icon className="w-6 h-6 text-gray-500 shrink-0" />
                      <div className="min-w-0"><p className="text-gray-500 text-xs">{label}</p><p className="text-gray-900 font-bold text-sm truncate">{value}</p></div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex-1 border border-gray-200 rounded-xl p-5">
                <h3 className="font-bold text-gray-900 mb-3">Why you should consider {p.name}?</h3>
                {why.length > 0 ? (
                  <>
                    <ul className="space-y-2 text-sm text-gray-600 list-disc pl-5">
                      {(whyOpen ? why : why.slice(0, 2)).map(w => <li key={w}>{w}</li>)}
                    </ul>
                    {why.length > 2 && (
                      <button onClick={() => setWhyOpen(o => !o)} className="text-gray-900 text-sm font-semibold underline underline-offset-2 mt-3">
                        {whyOpen ? 'View Less' : 'View More'}
                      </button>
                    )}
                  </>
                ) : (
                  <ul className="space-y-2 text-sm text-gray-600 list-disc pl-5">
                    {p.location && <li>Located at {p.location}{p.zone ? `, ${zoneLabel(p.zone)}` : ''}.</li>}
                    {bhkText && <li>{bhkText} options available.</li>}
                    {p.rera && <li>RERA registered project.</li>}
                  </ul>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {hasWa && (
                  <a href={whatsappUrl(contact.whatsapp, p)} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-bold text-sm py-3 rounded-md">
                    <FaWhatsapp className="w-4 h-4" /> WhatsApp
                  </a>
                )}
                <button onClick={() => setCallBack(true)}
                  className={`flex items-center justify-center gap-2 bg-gold-gradient text-white font-bold text-sm py-3 rounded-md hover:opacity-90 ${hasWa ? '' : 'col-span-2'}`}>
                  <MdPhoneInTalk className="w-4 h-4" /> Get a Call Back
                </button>
                {p.brochure && (
                  <button onClick={() => setCallBack('brochure')}
                    className="col-span-2 flex items-center justify-center gap-2 bg-white border border-gray-900 text-gray-900 font-bold text-sm py-3 rounded-md hover:bg-gray-900 hover:text-white transition-colors">
                    <MdOutlineFileDownload className="w-4 h-4" /> Get Brochure
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── On this page ── */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 mt-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="font-heading text-xl font-bold text-gray-900 mb-4">On this page</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2 border border-gray-100 rounded-lg p-4">
            {sections.map((s, i) => (
              <button key={s.id} onClick={() => scrollTo(s.id)} className="text-left text-sm text-gray-700 hover:text-gold">
                <span className="text-gray-400 mr-2">{String(i + 1).padStart(2, '0')}</span>
                <span className="underline underline-offset-2">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content + sticky form ── */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 mt-6 flex flex-col lg:flex-row gap-6 items-start">
        <div className="flex-1 min-w-0 space-y-6">
          {/* About */}
          <section id="about" className={card}>
            <p className="text-gray-400 text-xs uppercase tracking-widest">About the Project</p>
            <h2 className={secTitle}>About {p.name}{p.developer ? ` by ${p.developer}` : ''}</h2>
            {aboutParas.length > 0 ? (
              <div className={`relative ${!aboutOpen && aboutParas.length > 2 ? 'max-h-60 overflow-hidden' : ''}`}>
                <div className="space-y-4 text-gray-600 leading-relaxed text-[15px]">
                  {aboutParas.map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
                </div>
                {!aboutOpen && aboutParas.length > 2 && <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-white to-transparent" />}
              </div>
            ) : (
              <p className="text-gray-600 leading-relaxed">{summaryLine}</p>
            )}
            {aboutParas.length > 2 && (
              <button onClick={() => setAboutOpen(o => !o)} className="mt-3 text-gold text-sm font-semibold underline underline-offset-2">
                {aboutOpen ? 'Read Less' : 'Read More'}
              </button>
            )}
            {(p.highlights || []).length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5">
                {p.highlights.map(h => (
                  <span key={h} className="flex items-center gap-1 border border-gray-200 text-gray-700 text-xs px-3 py-1.5 rounded-md">
                    <MdCheck className="w-3.5 h-3.5 text-green-600" />{h}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Floor plans & pricing */}
          {sections.some(s => s.id === 'pricing') && (
            <section id="pricing" className={card}>
              <h2 className={secTitle}>{p.name} Floor Plans and Pricing</h2>
              {configs.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#faf7f0] text-gray-700">
                        <th className="text-left font-semibold px-4 py-3">Unit Type</th>
                        <th className="text-left font-semibold px-4 py-3">Size</th>
                        <th className="text-left font-semibold px-4 py-3">Price</th>
                        <th className="px-4 py-3" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {configs.map((c, i) => (
                        <tr key={i}>
                          <td className="px-4 py-3 font-semibold text-gray-900">{c.bhk || '-'}</td>
                          <td className="px-4 py-3 text-gray-600">{c.size || '-'}</td>
                          <td className="px-4 py-3 font-bold text-gray-900">{c.price || 'On Request'}</td>
                          <td className="px-4 py-3 text-right">
                            <button onClick={() => setCallBack(true)} className="text-gold text-xs font-semibold underline underline-offset-2">Get Price Breakup</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {plans.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                  {plans.map((fp, i) => (
                    <button key={fp.src + i} onClick={() => setLightbox({ items: plans, start: i })}
                      className="border border-gray-200 rounded-lg overflow-hidden hover:border-gold text-left">
                      <div className="h-40 bg-gray-50"><img src={fp.src} alt={fp.title} className="w-full h-full object-contain" /></div>
                      <p className="px-3 py-2 text-sm font-semibold text-gray-900 border-t border-gray-100">{fp.title || `Floor Plan ${i + 1}`}</p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Gallery */}
          {sections.some(s => s.id === 'gallery') && (
            <section id="gallery" className={card}>
              <h2 className={secTitle}>{p.name} Gallery</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {photos.map((ph, i) => (
                  <button key={ph.src + i} onClick={() => setLightbox({ items: photos, start: i })}
                    className="h-40 rounded-lg overflow-hidden group">
                    <img src={ph.src} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Amenities */}
          {sections.some(s => s.id === 'amenities') && (
            <section id="amenities" className={card}>
              <h2 className={secTitle}>Amenities and Specifications</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {p.amenities.map(a => (
                  <div key={a} className="flex items-center gap-2 border border-gray-100 bg-[#fafafa] rounded-lg px-3 py-3 text-sm text-gray-800">
                    <MdCheckCircle className="w-5 h-5 text-gold shrink-0" />{a}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Location */}
          <section id="location" className={card}>
            <h2 className={secTitle}>Location and Connectivity</h2>
            <p className="flex items-center gap-1.5 text-gray-700 text-sm mb-4">
              <MdOutlineLocationOn className="w-5 h-5 text-gold" />{p.location}{p.zone ? ` · ${zoneLabel(p.zone)}` : ''}
            </p>
            <div className="rounded-lg overflow-hidden border border-gray-200 h-72">
              <iframe
                title={`${p.name} location`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(`${p.name} ${p.location}`)}&z=14&output=embed`}
                className="w-full h-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            {(p.nearby || []).length > 0 && (
              <div className="grid sm:grid-cols-2 gap-x-8 mt-5">
                {p.nearby.map((n, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5 border-b border-gray-100 text-sm">
                    <span className="flex items-center gap-2 text-gray-700"><MdOutlinePlace className="w-4 h-4 text-gold" />{n.place}</span>
                    <span className="font-semibold text-gray-900">{n.distance}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* RERA */}
          {p.rera && (
            <section id="rera" className={card}>
              <h2 className={secTitle}>RERA Details</h2>
              <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
                <MdOutlineVerifiedUser className="w-7 h-7 text-green-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-gray-500 text-xs">RERA Registration Number</p>
                  <p className="font-bold text-gray-900 break-all">{p.rera}</p>
                  <a href="https://rera.karnataka.gov.in/" target="_blank" rel="noopener noreferrer"
                    className="text-green-700 text-xs underline underline-offset-2 mt-1 inline-block">Verify on Karnataka RERA website</a>
                </div>
              </div>
            </section>
          )}

          {/* More by this builder */}
          {byBuilder.length > 0 && (
            <section id="builder" className={card}>
              <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-gray-100">
                <h2 className="font-heading text-2xl font-bold text-gray-900">More Projects by {p.developer}</h2>
                <Link to={`/projects?builder=${encodeURIComponent(p.developer.trim())}`}
                  className="shrink-0 text-gold text-sm font-semibold underline underline-offset-2">
                  View all {byBuilder.length + 1}
                </Link>
              </div>
              <div className="flex gap-4 overflow-x-auto snap-x pb-2 [scrollbar-width:thin]">
                {byBuilder.map(s => <MiniCard key={s.id} s={s} />)}
              </div>
            </section>
          )}

          {/* Similar */}
          <section id="similar" className={card}>
            <h2 className={secTitle}>Similar Projects</h2>
            {similar.length === 0 ? (
              <p className="text-gray-500 text-sm">No other projects yet.</p>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                {similar.map(s => (
                  <Link key={s.id} to={`/projects/${s.id}`} className="group border border-gray-200 rounded-lg overflow-hidden hover:border-gold hover:shadow-md transition-all">
                    <div className="h-36 bg-gray-100 overflow-hidden">
                      {s.img && <img src={s.img} alt={s.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />}
                    </div>
                    <div className="p-3">
                      <p className="font-heading font-bold text-gray-900 truncate group-hover:text-gold">{s.name}</p>
                      <p className="text-gray-500 text-xs truncate">{s.location}</p>
                      <p className="text-gray-900 font-bold text-sm mt-1">{s.price}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sticky form */}
        <aside className="w-full lg:w-[340px] shrink-0 lg:sticky" style={{ top: navTop + 120 }}>
          <ContactForm project={p} />
        </aside>
      </div>

      {lightbox && <Lightbox items={lightbox.items} start={lightbox.start} onClose={() => setLightbox(null)} />}
      {showVideo && <VideoModal url={p.video} onClose={() => setShowVideo(false)} />}
      {callBack && <CallBackModal project={p} mode={callBack === 'brochure' ? 'brochure' : 'callback'} onClose={() => setCallBack(false)} />}
    </div>
  );
}
