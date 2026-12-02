import { Link } from 'react-router-dom';
import { useData } from '../admin/context/DataContext';
import { MdOutlineHome, MdOutlineBusinessCenter, MdOutlineLayers, MdOutlineSchedule, MdStar, MdOutlineSms, MdOutlineVerifiedUser, MdOutlineArrowForward, MdOutlineLocationOn, MdOutlinePaid, MdOutlineGroups, MdOutlinePublic, MdOutlineFavoriteBorder, MdVerified } from 'react-icons/md';
import { RiDoubleQuotesL } from 'react-icons/ri';
import HotSellingProjects from '../components/HotSellingProjects';

const stats = [
  { value: '500+', label: 'Happy Clients' },
  { value: '120+', label: 'Projects Delivered' },
  { value: '15+',  label: 'Years Experience' },
  { value: '50+',  label: 'Expert Agents' },
];

const services = [
  {
    icon: <MdOutlineHome className="w-8 h-8" />,
    title: 'Residential Properties',
    desc: 'Luxury apartments, villas, and gated communities curated for elevated living.',
  },
  {
    icon: <MdOutlineBusinessCenter className="w-8 h-8" />,
    title: 'Commercial Spaces',
    desc: 'Premium office spaces, retail outlets, and business parks in prime locations.',
  },
  {
    icon: <MdOutlineLayers className="w-8 h-8" />,
    title: 'Plot & Land Deals',
    desc: 'Strategic plot investments in high-growth corridors with clear titles.',
  },
  {
    icon: <MdOutlineSchedule className="w-8 h-8" />,
    title: 'Investment Advisory',
    desc: 'Expert guidance on ROI-driven investments tailored to your financial goals.',
  },
];

function StarRating({ count }) {
  return (
    <div className="flex gap-1 mb-4">
      {Array.from({ length: count }).map((_, i) => (
        <MdStar key={i} className="w-5 h-5 text-gold" />
      ))}
    </div>
  );
}

export default function Home() {
  const { projects, testimonials, banner, settings } = useData();
  const displayTestimonials = testimonials.filter(t => t.status === 'Active').slice(0, 3);

  return (
    <>
      {/* ══════════════════════════════════════════
          HERO — Full-screen dark luxury
      ══════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background photo / video */}
        {banner.bgImage && (banner.bgImage.startsWith('data:video/') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(banner.bgImage)) ? (
          <video
            key={banner.bgImage}
            src={banner.bgImage}
            autoPlay muted loop playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url('${banner.bgImage}')` }} />
        )}
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a]/95 via-[#0d0d0d]/85 to-[#1a1200]/70" />
        {/* Gold top line */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gold-gradient" />

        {/* Decorative corner frames */}
        <div className="absolute top-24 left-8 w-16 h-16 border-t-2 border-l-2 border-gold/40 hidden lg:block" />
        <div className="absolute top-24 right-8 w-16 h-16 border-t-2 border-r-2 border-gold/40 hidden lg:block" />
        <div className="absolute bottom-16 left-8 w-16 h-16 border-b-2 border-l-2 border-gold/40 hidden lg:block" />
        <div className="absolute bottom-16 right-8 w-16 h-16 border-b-2 border-r-2 border-gold/40 hidden lg:block" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center pt-24">
          {/* Badge */}
          <div className="inline-flex items-center gap-3 mb-8 animate-fadeIn">
            <div className="h-px w-10 bg-gold/60" />
            <p className="text-gold tracking-[0.4em] uppercase text-sm font-body font-light">
              {banner.badge}
            </p>
            <div className="h-px w-10 bg-gold/60" />
          </div>

          {/* Main Heading */}
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-black leading-[1.05] mb-8 animate-fadeInUp text-white">
            {banner.heading1} <br />
            <span className="gold-shimmer">{banner.headingGold}</span>
            <br />
            <span className="text-white">{banner.heading2}</span>
          </h1>

          {/* Subtext */}
          <p className="text-white/70 text-xl md:text-2xl max-w-3xl mx-auto mb-12 animate-fadeInUp animate-delay-200 font-body font-light leading-relaxed">
            {banner.subtext}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-5 justify-center animate-fadeInUp animate-delay-400 mb-16">
            <Link to="/projects"
              className="inline-flex items-center gap-3 bg-gold-gradient text-white font-heading font-bold tracking-widest uppercase px-10 py-4 text-base hover:opacity-90 hover:scale-105 transition-all duration-300 shadow-lg shadow-gold/30">
              <MdOutlineHome className="w-5 h-5" />
              {banner.cta1Label}
            </Link>
            <Link to="/contact"
              className="inline-flex items-center gap-3 border-2 border-gold/70 text-gold font-heading font-bold tracking-widest uppercase px-10 py-4 text-base hover:bg-gold hover:text-white hover:border-gold transition-all duration-300">
              <MdOutlineSms className="w-5 h-5" />
              {banner.cta2Label}
            </Link>
          </div>

        </div>


      </section>

      {/* ══════════════════════════════════════════
          STATS BAR
      ══════════════════════════════════════════ */}
      <section style={{ background: 'linear-gradient(135deg,#0d0d0d 0%,#1a1200 50%,#0d0d0d 100%)' }}>
        <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center group">
              <p className="font-heading text-2xl md:text-3xl font-black gold-text mb-0.5">{value}</p>
              <div className="w-6 h-px bg-gold/40 mx-auto mb-1 group-hover:w-10 transition-all duration-300" />
              <p className="text-white/50 text-xs uppercase tracking-widest">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          ABOUT TEASER
      ══════════════════════════════════════════ */}
      <section className="py-24 bg-[#f8f7f4] border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">

            {/* Image */}
            <div className="lg:col-span-5">
              <div className="relative bg-white border border-gray-200 p-2 shadow-sm">
                <img
                  src={settings.aboutImg
                    ? (settings.aboutImg.startsWith('/uploads') ? `https://manchi-elite-props-backend.onrender.com${settings.aboutImg}` : settings.aboutImg)
                    : 'https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?w=900&q=90'}
                  alt="About Manchi Elite Props"
                  className="w-full h-[460px] object-cover" />

                {(settings.aboutBadgeNum || settings.aboutBadgeText) && (
                  <div className="absolute left-6 bottom-6 flex items-center gap-4 bg-[#0d0d0d]/90 border-l-2 border-[#c9a84c] px-5 py-4">
                    <p className="font-heading text-3xl font-black text-[#c9a84c] leading-none">{settings.aboutBadgeNum || '15+'}</p>
                    <p className="text-white/80 text-xs uppercase tracking-widest leading-snug max-w-[120px]">
                      {settings.aboutBadgeText || 'Years of Excellence'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="lg:col-span-7">
              <p className="text-[#c9a84c] tracking-[0.3em] uppercase text-xs font-semibold mb-4">
                {settings.aboutLabel || 'Who We Are'}
              </p>

              <h2 className="font-heading text-3xl md:text-4xl lg:text-[44px] font-bold text-gray-900 leading-tight mb-6">
                {settings.aboutHeading1 || "Bangalore's Most Trusted"}{' '}
                <span className="gold-text">{settings.aboutHeadingGold || 'Real Estate Partner'}</span>
              </h2>

              {settings.aboutPara1 && (
                <div className="bg-white border border-gray-200 border-l-4 border-l-[#c9a84c] px-6 py-5 mb-8">
                  <p className="text-gray-600 text-base leading-relaxed">{settings.aboutPara1}</p>
                </div>
              )}

              {settings.aboutBullets?.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-3 mb-9">
                  {settings.aboutBullets.map((b, i) => (
                    <div key={b._id || i}
                      className="flex items-center gap-3 bg-white border border-gray-200 px-4 py-3.5 hover:border-[#c9a84c]/60 transition-colors duration-200">
                      <span className="w-8 h-8 shrink-0 bg-[#c9a84c]/10 flex items-center justify-center">
                        <MdOutlineVerifiedUser className="w-4 h-4 text-[#c9a84c]" />
                      </span>
                      <span className="text-gray-800 text-sm font-medium leading-snug">{b.text}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-4 flex-wrap">
                <Link to="/about"
                  className="inline-flex items-center gap-2 bg-[#0d0d0d] text-white font-heading font-bold text-xs tracking-widest uppercase px-7 py-3.5 hover:bg-[#c9a84c] hover:text-[#0d0d0d] transition-colors duration-300">
                  {settings.aboutCta1 || 'Discover Our Story'}
                  <MdOutlineArrowForward className="w-4 h-4" />
                </Link>
                <Link to="/contact"
                  className="inline-flex items-center gap-2 border border-gray-300 text-gray-800 font-heading font-bold text-xs tracking-widest uppercase px-7 py-3.5 hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors duration-300">
                  {settings.aboutCta2 || 'Talk to an Expert'}
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SERVICES
      ══════════════════════════════════════════ */}
      <section style={{ background: '#0d0d0d' }} className="py-28 relative overflow-hidden">
        {/* Subtle pattern */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=60')`, backgroundSize: 'cover' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-px bg-gold/60" />
              <p className="text-gold tracking-[0.4em] uppercase text-base font-body">What We Offer</p>
              <div className="w-10 h-px bg-gold/60" />
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
              Our <span className="gold-text">Services</span>
            </h2>
            <div className="w-16 h-px bg-gold mx-auto" />
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map(({ icon, title, desc }, i) => (
              <div key={title}
                className="group relative border border-white/10 hover:border-gold/50 p-8 transition-all duration-500 hover:-translate-y-2 overflow-hidden cursor-default">
                {/* Hover bg fill */}
                <div className="absolute inset-0 bg-gold-gradient opacity-0 group-hover:opacity-5 transition-opacity duration-500" />
                {/* Number */}
                <span className="absolute top-4 right-5 font-heading text-5xl font-black text-white/5 group-hover:text-gold/10 transition-colors duration-300">
                  0{i + 1}
                </span>
                <div className="text-gold mb-6 group-hover:scale-110 transition-transform duration-300">{icon}</div>
                <h3 className="font-heading text-xl font-bold text-white mb-3">{title}</h3>
                <p className="text-white/50 text-base leading-relaxed">{desc}</p>
                <div className="mt-6 w-0 h-0.5 bg-gold group-hover:w-12 transition-all duration-500" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOT SELLING PROJECTS */}
      <HotSellingProjects projects={projects} />

      {/* ══════════════════════════════════════════
          WHY CHOOSE US
      ══════════════════════════════════════════ */}
      <section style={{ background: 'linear-gradient(135deg,#0d0d0d 0%,#1a1200 50%,#0d0d0d 100%)' }} className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=60')`, backgroundSize: 'cover' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-px bg-gold/60" />
              <p className="text-gold tracking-[0.4em] uppercase text-base font-body">Why MEP</p>
              <div className="w-10 h-px bg-gold/60" />
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-white mb-3">
              Why Choose <span className="gold-text">Us?</span>
            </h2>
            <p className="text-white/50 text-lg max-w-2xl mx-auto">
              We combine market expertise, legal rigour, and genuine care to make your property journey seamless.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <MdOutlineVerifiedUser className="w-7 h-7" />, num:'01', title:'Verified Properties', desc:'Every property is RERA compliant and legally verified. Zero risk, full peace of mind.' },
              { icon: <MdOutlinePaid className="w-7 h-7" />, num:'02', title:'Transparent Pricing', desc:'No hidden costs. What you see is what you pay — always. Full financial clarity.' },
              { icon: <MdOutlineGroups className="w-7 h-7" />, num:'03', title:'End-to-End Support', desc:'From site visit to registration, we handle every step of your property journey.' },
              { icon: <MdOutlineLocationOn className="w-7 h-7" />, num:'04', title:'Prime Locations', desc:"Exclusively curated projects in Bangalore's fastest-growing corridors." },
              { icon: <MdOutlinePublic className="w-7 h-7" />, num:'05', title:'NRI-Friendly Services', desc:'Virtual tours, remote docs, and a dedicated NRI advisor — buy from anywhere.' },
              { icon: <MdOutlineFavoriteBorder className="w-7 h-7" />, num:'06', title:'Post-Sale Service', desc:"Our relationship doesn't end at sale. We're here for every post-purchase need." },
            ].map(({ icon, num, title, desc }) => (
              <div key={num} className="group border border-white/10 hover:border-gold/50 p-8 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-0 h-0.5 bg-gold-gradient group-hover:w-full transition-all duration-500" />
                <span className="absolute top-4 right-5 font-heading text-6xl font-black text-white/5 group-hover:text-gold/10 transition-colors duration-300 leading-none select-none">{num}</span>
                <div className="w-14 h-14 border border-gold/30 flex items-center justify-center text-gold mb-6 group-hover:bg-gold group-hover:text-white group-hover:border-gold transition-all duration-300">
                  {icon}
                </div>
                <h3 className="font-heading text-xl font-bold text-white mb-3">{title}</h3>
                <p className="text-white/50 text-base leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════ */}
      <section className="py-24 bg-white relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full border border-gold/8 hidden lg:block" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full border border-gold/6 hidden lg:block" />

        <div className="relative z-10 max-w-7xl mx-auto px-6">

          {/* Header */}
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-px bg-gold/60" />
              <p className="text-gold tracking-[0.4em] uppercase text-xs font-body">Client Stories</p>
              <div className="w-10 h-px bg-gold/60" />
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900 mb-2">
              What Our <span className="gold-text">Clients Say</span>
            </h2>
            <div className="w-14 h-0.5 bg-gold-gradient mx-auto mt-4" />
          </div>

          {/* Cards */}
          <div className="grid md:grid-cols-3 gap-5">
            {displayTestimonials.map(({ id, name, role, text, rating }) => (
              <div key={id || name}
                className="group relative bg-white border border-gray-100 hover:border-gold/30 hover:shadow-lg shadow-sm transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">

                {/* Top gold bar */}
                <div className="h-[3px] w-full bg-gold-gradient" />

                <div className="p-5">
                  {/* Stars + quote */}
                  <div className="flex items-center justify-between mb-3">
                    <StarRating count={rating} />
                    <RiDoubleQuotesL className="w-6 h-6 text-gold/20 group-hover:text-gold/40 transition-colors shrink-0" />
                  </div>

                  {/* Review */}
                  <p className="text-gray-500 text-xs leading-relaxed mb-4">"{text}"</p>

                  {/* Divider */}
                  <div className="h-px bg-gray-100 mb-3" />

                  {/* Author */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gold/10 border border-gold/25 flex items-center justify-center text-gold font-heading font-black text-xs shrink-0">
                      {name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-bold text-gray-900 text-xs">{name}</p>
                      <p className="text-gray-400 text-[10px] mt-0.5">{role}</p>
                    </div>
                    <MdVerified className="w-4 h-4 text-gray-200 group-hover:text-gold/40 transition-colors shrink-0" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(i => (
                  <MdStar key={i} className="w-4 h-4 text-gold" />
                ))}
              </div>
              <p className="text-gray-500 text-sm">
                <span className="font-bold text-gray-900">4.9/5</span> from 200+ Google reviews
              </p>
            </div>
            <Link to="/contact"
              className="inline-flex items-center gap-2 bg-gold-gradient text-white font-heading font-black text-xs tracking-widest uppercase px-7 py-3 hover:opacity-90 transition-opacity shadow-md shadow-gold/20">
              Book Free Consultation
              <MdOutlineArrowForward className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════ */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?w=1400&q=80')` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d0d]/95 via-[#0d0d0d]/80 to-[#0d0d0d]/60" />
        <div className="absolute top-0 left-0 w-full h-1 bg-gold-gradient" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-10 h-px bg-gold/60" />
            <p className="text-gold tracking-[0.4em] uppercase text-base font-body">Take the First Step</p>
            <div className="w-10 h-px bg-gold/60" />
          </div>
          <h2 className="font-heading text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            Your Dream Property <br /><span className="gold-text">Awaits You</span>
          </h2>
          <p className="text-white/60 mb-10 text-xl max-w-2xl mx-auto leading-relaxed">
            Talk to a Manchi Elite Props advisor today and take the first step towards your ideal investment.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center">
            <Link to="/contact"
              className="inline-flex items-center gap-3 bg-gold-gradient text-white font-heading font-bold tracking-widest uppercase px-10 py-4 text-base hover:opacity-90 hover:scale-105 transition-all duration-300 shadow-lg shadow-gold/30">
              <MdOutlineSms className="w-5 h-5" />
              Schedule Free Consultation
            </Link>
            <Link to="/projects"
              className="inline-flex items-center gap-3 border-2 border-gold/70 text-gold font-heading font-bold tracking-widest uppercase px-10 py-4 text-base hover:bg-gold hover:text-white hover:border-gold transition-all duration-300">
              View All Projects
              <MdOutlineArrowForward className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
