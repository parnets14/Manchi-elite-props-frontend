import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/logo-trim.png';
import { MdOutlineClose, MdOutlineArrowForward, MdOutlinePhone } from 'react-icons/md';

const navLinks = [
  { label: 'Home',       path: '/' },
  { label: 'About Us',   path: '/about' },
  { label: 'Projects',   path: '/projects' },
  { label: 'Blog',       path: '/blog' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  return (
    <>
      {/* ══════════════ NAVBAR ══════════════ */}
      <header
        className="fixed top-0 left-0 w-full z-50 transition-all duration-500"
        style={{
          background: scrolled
            ? 'rgba(10,10,10,0.97)'
            : 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: scrolled
            ? '1px solid rgba(201,168,76,0.35)'
            : '1px solid rgba(201,168,76,0.15)',
          padding: scrolled ? '14px 0' : '20px 0',
          boxShadow: scrolled ? '0 8px 40px rgba(0,0,0,0.6)' : 'none',
        }}
      >
        {/* Gold top accent */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gold-gradient" />

        <div className="max-w-7xl mx-auto px-10 flex items-center justify-between gap-8">

          {/* Logo */}
          <Link to="/" className="shrink-0 group">
            <img
              src={logo}
              alt="Manchi Elite Props"
              className="h-24 w-auto object-contain transition-all duration-300 group-hover:scale-105"
              style={{ filter: 'brightness(1.35) saturate(1.3) contrast(1.05) drop-shadow(0 0 10px rgba(240,192,64,0.35))' }}
            />
          </Link>

          {/* Desktop Nav */}
          <ul className="hidden lg:flex items-center gap-10">
            {navLinks.map(({ label, path }) => {
              const active = location.pathname === path || (path !== '/' && location.pathname.startsWith(path + '/'));
              return (
                <li key={path}>
                  <Link
                    to={path}
                    className={`relative font-body font-bold tracking-[0.2em] uppercase text-sm transition-all duration-300
                      after:content-[''] after:absolute after:-bottom-1.5 after:left-0 after:h-[2px] after:bg-gold-gradient after:transition-all after:duration-300
                      ${active
                        ? 'text-gold after:w-full'
                        : 'text-white hover:text-gold after:w-0 hover:after:w-full'
                      }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* CTA */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              to="/lands"
              className="inline-block border-2 border-gold text-gold font-heading font-black tracking-widest uppercase px-5 py-3 text-sm hover:bg-gold hover:text-white transition-all duration-300 whitespace-nowrap"
            >
              Land For Sale
            </Link>
            <Link
              to="/contact"
              className="inline-block bg-gold-gradient text-white font-heading font-black tracking-widest uppercase px-8 py-3.5 text-sm hover:opacity-90 hover:scale-105 transition-all duration-300 shadow-lg shadow-gold/25 whitespace-nowrap"
            >
              Contact Us
            </Link>
          </div>

          {/* Hamburger */}
          <button
            className="lg:hidden flex flex-col justify-center gap-[6px] w-8 h-8 shrink-0"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`block w-full h-[2px] bg-gold origin-center transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-full h-[2px] bg-gold transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-full h-[2px] bg-gold origin-center transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </header>

      {/* ══════════════ MOBILE MENU ══════════════ */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-all duration-500 ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{ background: 'rgba(8,8,8,0.98)', backdropFilter: 'blur(24px)' }}
      >
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gold-gradient" />

        {/* Close */}
        <button
          onClick={() => setMenuOpen(false)}
          className="absolute top-5 right-6 text-white/50 hover:text-gold transition-colors"
        >
          <MdOutlineClose className="w-7 h-7" />
        </button>

        <div className="flex flex-col h-full px-8 pt-20 pb-10">
          {/* Logo */}
          <div className="pb-8 mb-4 border-b border-white/10">
            <img src={logo} alt="MEP" className="h-14 w-auto" style={{ filter: 'brightness(1.35) saturate(1.3) contrast(1.05)' }} />
          </div>

          {/* Links */}
          <ul className="flex flex-col flex-1 gap-1">
            {navLinks.map(({ label, path }) => {
              const active = location.pathname === path || (path !== '/' && location.pathname.startsWith(path + '/'));
              return (
                <li key={path}>
                  <Link
                    to={path}
                    className={`flex items-center justify-between py-4 border-b font-heading text-xl font-bold tracking-wide uppercase transition-all duration-200 group ${
                      active
                        ? 'text-gold border-gold/30'
                        : 'text-white/70 border-white/10 hover:text-gold hover:border-gold/20'
                    }`}
                  >
                    {label}
                    <MdOutlineArrowForward className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${active ? 'text-gold' : 'text-white/20'}`} />
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* CTA */}
          <div className="pt-6 space-y-3 border-t border-white/10">
            <a href="tel:+919876543210"
              className="flex items-center justify-center gap-2 w-full border border-gold/40 text-gold font-heading font-bold tracking-widest uppercase py-3.5 text-sm hover:bg-gold/10 transition-colors">
              <MdOutlinePhone className="w-4 h-4" />
              +91 98765 43210
            </a>
            <Link to="/lands"
              className="flex items-center justify-center w-full border border-gold text-gold font-heading font-bold tracking-widest uppercase py-3.5 text-sm hover:bg-gold/10 transition-colors">
              Land For Sale
            </Link>
            <Link to="/contact"
              className="flex items-center justify-center w-full bg-gold-gradient text-white font-heading font-bold tracking-widest uppercase py-3.5 text-sm hover:opacity-90 transition-opacity">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
