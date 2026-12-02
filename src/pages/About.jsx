import { Link } from 'react-router-dom';
import { useData } from '../admin/context/DataContext';
import { getAboutIcon } from '../utils/aboutIcons';

/* ── Fixed sections (not editable from the admin) ── */
const values = [
  { icon: 'shield', title: 'Integrity First',       desc: 'We operate with complete transparency — no hidden fees, no misleading information, ever.' },
  { icon: 'groups', title: 'Client-Centric',        desc: 'Your goals are our goals. Every recommendation is tailored to your unique needs and timeline.' },
  { icon: 'bolt',   title: 'Innovation',            desc: 'We leverage the latest market data and technology to give you a competitive edge.' },
  { icon: 'clock',  title: 'Long-term Partnership', desc: 'We build lasting relationships beyond the transaction — your success is our success.' },
];

const milestones = [
  { year: '2009', event: 'MEP Founded',            desc: 'Started as a boutique real estate consultancy in Bangalore.' },
  { year: '2013', event: 'First Major Project',    desc: 'Successfully promoted our first luxury residential township with 300+ units.' },
  { year: '2017', event: 'Commercial Expansion',   desc: 'Launched commercial property division, adding IT parks and retail spaces.' },
  { year: '2020', event: 'Digital Transformation', desc: 'Introduced virtual property tours and digital documentation processes.' },
  { year: '2024', event: '500+ Happy Clients',     desc: 'Crossed the milestone of 500 satisfied clients and ₹500Cr+ in transactions.' },
];

const process = [
  { title: 'Free Consultation',       desc: 'Tell us your goals, budget, and timeline. We listen first, advise second — no sales pressure.' },
  { title: 'Curated Shortlist',       desc: 'We match you with RERA-verified properties that fit your exact criteria from our vetted portfolio.' },
  { title: 'Site Visits',             desc: 'We arrange personalised site visits — in-person or virtual — at your convenience, 7 days a week.' },
  { title: 'Negotiation & Paperwork', desc: 'Our experts negotiate the best price and handle all documentation, legal checks, and due diligence.' },
  { title: 'Loan Assistance',         desc: 'We connect you with our banking partners for the best home loan rates and smooth approval.' },
  { title: 'Registration & Handover', desc: "We stay with you through registration, handover inspection, and beyond — until you're fully settled." },
];

const locations = [
  { area: 'Gachibowli',         type: 'IT Corridor' },
  { area: 'HITEC City',         type: 'Tech Hub' },
  { area: 'Financial District', type: 'Commercial Zone' },
  { area: 'Narsingi',           type: 'Premium Villas' },
  { area: 'Kondapur',           type: 'Residential' },
  { area: 'Manikonda',          type: 'Affordable Homes' },
  { area: 'Kokapet',            type: 'Emerging Zone' },
  { area: 'Shamshabad',         type: 'Plotted Dev.' },
  { area: 'Maheshwaram',        type: 'Luxury Villas' },
  { area: 'Miyapur',            type: 'Metro Corridor' },
  { area: 'Kompally',           type: 'North Bangalore' },
  { area: 'Bibinagar',          type: 'Township Zone' },
];

const certifications = [
  { icon: 'bank',     title: 'RERA Registered',      sub: 'Telangana RERA' },
  { icon: 'business', title: 'CREDAI Member',        sub: 'Builders Association' },
  { icon: 'document', title: 'NAR India Certified',  sub: 'Realtor Association' },
  { icon: 'verified', title: 'ISO 9001:2015',        sub: 'Quality Management' },
  { icon: 'star',     title: '500+ Happy Clients',   sub: 'Google Rated 4.9★' },
  { icon: 'diamond',  title: '₹500Cr+ Transactions', sub: 'Verified Track Record' },
];

function SectionHeading({ label, title, gold, text, dark = false }) {
  return (
    <div className="text-center mb-14">
      <div className="flex items-center justify-center gap-3 mb-3">
        <div className="w-8 h-px bg-gold" />
        <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">{label}</p>
        <div className="w-8 h-px bg-gold" />
      </div>
      <h2 className={`font-heading text-4xl md:text-5xl font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
        {title} <span className="text-gold">{gold}</span>
      </h2>
      <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-4 mx-auto" />
      {text && (
        <p className={`max-w-2xl mx-auto text-base leading-relaxed ${dark ? 'text-white/50' : 'text-gray-500'}`}>{text}</p>
      )}
    </div>
  );
}

export default function About() {
  const { aboutPage } = useData();
  const a = aboutPage || {};

  // Editable from Admin → About Page
  const whyUs      = a.whyUs || [];
  const team       = a.team  || [];
  const storyParas = (a.storyText || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

  return (
    <>
      {/* ── Hero (fixed content) ── */}
      <section className="relative pt-40 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1400&q=80')` }} />
        <div className="absolute inset-0 bg-black/70" />
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gold-gradient" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-px bg-gold" />
            <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Our Story</p>
            <div className="w-8 h-px bg-gold" />
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold !text-white mb-4">
            About <span className="text-gold">Manchi Elite Props</span>
          </h1>
          <div className="w-14 h-0.5 bg-gold-gradient mx-auto mt-4 mb-8" />
          <p className="text-white/60 max-w-2xl mx-auto text-base leading-relaxed">
            Built on trust, powered by expertise, and driven by your success — Bangalore's premier real estate partner since 2009.
          </p>
        </div>
      </section>

      {/* ── Our Story ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div className="relative order-2 md:order-1">
            <div className="absolute -top-5 -left-5 w-full h-full border border-gold/30 hidden md:block" />
            {a.storyImage && (
              <img src={a.storyImage} alt="About MEP" className="relative w-full h-[500px] object-cover" />
            )}
            {(a.storyBadgeValue || a.storyBadgeText) && (
              <div className="absolute -bottom-6 right-6 bg-[#0a0a0a] border border-gold/30 p-6 hidden md:block">
                <p className="font-heading text-2xl font-bold text-gold">{a.storyBadgeValue}</p>
                <p className="text-white/60 text-sm mt-1">{a.storyBadgeText}</p>
              </div>
            )}
          </div>

          <div className="order-1 md:order-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-px bg-gold" />
              <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">{a.storyLabel}</p>
              <div className="w-8 h-px bg-gold" />
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
              {a.storyTitle} <span className="text-gold">{a.storyTitleGold}</span>
            </h2>
            <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-8" />
            {storyParas.map((p, i) => (
              <p key={i} className={`text-gray-500 text-base leading-relaxed ${i === storyParas.length - 1 ? 'mb-8' : 'mb-5'}`}>{p}</p>
            ))}
            <Link to="/contact" className="btn-gold">Talk to Our Experts</Link>
          </div>
        </div>
      </section>

      {/* ── Why Choose Us ── */}
      {whyUs.length > 0 && (
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading label="Our Edge" title="Why Choose" gold="MEP"
              text="Hundreds of buyers and investors choose MEP every year. Here's what sets us apart from every other agency in Bangalore." />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {whyUs.map(({ _id, icon, title, desc }, i) => {
                const Icon = getAboutIcon(icon);
                return (
                  <div key={_id || i}
                    className="group flex gap-5 bg-[#f9f7f4] hover:bg-white border border-transparent hover:border-gold/20 hover:shadow-md p-6 transition-all duration-300">
                    <div className="w-12 h-12 shrink-0 border border-gold/30 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-white transition-all duration-300">
                      <Icon className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-semibold text-gray-900 mb-1.5">{title}</h3>
                      <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Core Values ── */}
      {values.length > 0 && (
        <section className="py-24 bg-[#f9f7f4]">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading label="What Drives Us" title="Our" gold="Core Values" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map(({ _id, icon, title, desc }, i) => {
                const Icon = getAboutIcon(icon);
                return (
                  <div key={_id || i}
                    className="group bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-gold/30 transition-all duration-300 p-8 text-center">
                    <div className="w-14 h-14 border border-gold/30 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-white transition-all duration-300 mx-auto mb-6">
                      <Icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-heading text-lg font-semibold text-gray-900 mb-3">{title}</h3>
                    <p className="text-gray-500 text-base leading-relaxed">{desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Milestones ── */}
      {milestones.length > 0 && (
        <section className="py-24 bg-white">
          <div className="max-w-5xl mx-auto px-6">
            <SectionHeading label="Our Growth" title="Key" gold="Milestones" />
            <div className="relative max-w-3xl mx-auto">
              <div className="absolute left-[2.75rem] top-0 bottom-0 w-px bg-gold/20" />
              <div className="space-y-8">
                {milestones.map(({ _id, year, event, desc }, i) => (
                  <div key={_id || i} className="relative flex gap-8 items-start group">
                    <div className="relative z-10 shrink-0 w-[5.5rem] flex flex-col items-center">
                      <div className="w-5 h-5 rounded-full bg-gold-gradient ring-4 ring-gold/20 group-hover:ring-gold/40 transition-all duration-300" />
                      <span className="font-heading font-black text-gold text-sm mt-2">{year}</span>
                    </div>
                    <div className="flex-1 bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-gold/30 transition-all duration-300 p-6 group-hover:-translate-y-1">
                      <h3 className="font-heading text-lg font-bold text-gray-900 mb-1">{event}</h3>
                      <p className="text-gray-500 text-base leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Team ── */}
      {team.length > 0 && (
        <section className="py-24 bg-[#f9f7f4]">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading label="The People Behind MEP" title="Meet Our" gold="Team" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {team.map(({ _id, name, role, img, bio }, i) => (
                <div key={_id || i}
                  className="group bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-gold/30 transition-all duration-300 overflow-hidden hover:-translate-y-1">
                  <div className="relative overflow-hidden h-72 bg-gray-100">
                    {img && (
                      <img src={img} alt={name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    {bio && (
                      <div className="absolute inset-0 bg-[#0a0a0a]/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                        <p className="text-white/80 text-sm leading-relaxed">{bio}</p>
                      </div>
                    )}
                  </div>
                  <div className="p-5 border-t border-gold/10">
                    <h3 className="font-heading text-base font-semibold text-gray-900">{name}</h3>
                    <p className="text-gold text-xs tracking-widest uppercase mt-1">{role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── How We Work ── */}
      {process.length > 0 && (
        <section className="py-24 bg-[#0a0a0a] relative overflow-hidden">
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: `url('https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=40')`, backgroundSize: 'cover' }} />
          <div className="relative z-10 max-w-7xl mx-auto px-6">
            <SectionHeading dark label="Our Process" title="How We" gold="Work"
              text={`A simple, transparent ${process.length}-step process — from your first call to your property handover.`} />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {process.map(({ _id, title, desc }, i) => (
                <div key={_id || i}
                  className="group relative bg-white/5 border border-gold/10 hover:border-gold/40 hover:bg-white/8 p-7 transition-all duration-300">
                  <span className="font-heading text-5xl font-black text-gold/15 group-hover:text-gold/25 transition-colors duration-300 leading-none block mb-4">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-heading text-base font-bold text-white mb-2">{title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
                  <div className="absolute bottom-0 left-0 w-0 group-hover:w-full h-0.5 bg-gold-gradient transition-all duration-500" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Locations ── */}
      {locations.length > 0 && (
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading label="Our Coverage" title="Areas We" gold="Serve"
              text="From IT corridors to luxury villa zones — we cover the most sought-after micro-markets." />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {locations.map(({ _id, area, type }, i) => (
                <div key={_id || i}
                  className="group flex items-center gap-3 border border-gray-100 hover:border-gold/40 bg-[#f9f7f4] hover:bg-white hover:shadow-md p-4 transition-all duration-300 cursor-default">
                  <div className="w-2 h-2 rounded-full bg-gold/50 group-hover:bg-gold shrink-0 transition-colors duration-300" />
                  <div>
                    <p className="font-heading font-semibold text-gray-900 text-sm group-hover:text-gold transition-colors duration-300">{area}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{type}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10 text-center">
              <p className="text-gray-400 text-sm">
                Don't see your area?{' '}
                <Link to="/contact" className="text-gold hover:text-gold/80 font-semibold transition-colors duration-300">
                  Contact us — we can help.
                </Link>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ── Certifications ── */}
      {certifications.length > 0 && (
        <section className="py-20 bg-[#f9f7f4]">
          <div className="max-w-6xl mx-auto px-6">
            <SectionHeading label="Trust & Credentials" title="Certified &" gold="Trusted"
              text="Our credentials speak for themselves. Every certification represents our commitment to the highest standards." />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {certifications.map(({ _id, icon, title, sub }, i) => {
                const Icon = getAboutIcon(icon);
                return (
                  <div key={_id || i}
                    className="group bg-white border border-gray-100 hover:border-gold/30 hover:shadow-lg text-center px-4 py-7 transition-all duration-300 hover:-translate-y-1 flex flex-col items-center gap-3">
                    <Icon className="text-4xl text-[#c9a84c] group-hover:scale-110 transition-transform duration-300" />
                    <div>
                      <p className="font-heading font-bold text-gray-900 text-sm leading-tight">{title}</p>
                      <p className="text-[#c9a84c] text-[10px] tracking-[0.18em] uppercase font-semibold mt-1 leading-snug">{sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1400&q=80')` }} />
        <div className="absolute inset-0 bg-black/80" />
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gold-gradient" />
        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-px bg-gold" />
            <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Start Your Journey</p>
            <div className="w-8 h-px bg-gold" />
          </div>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Join 500+ <span className="text-gold">Happy Clients</span>
          </h2>
          <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-8 mx-auto" />
          <p className="text-white/60 text-base leading-relaxed mb-10">
            Let MEP guide you to your perfect property with zero stress and full confidence in every step.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact" className="btn-gold">Get Started Today</Link>
            <Link to="/projects" className="btn-outline-gold">Explore Projects</Link>
          </div>
        </div>
      </section>
    </>
  );
}
