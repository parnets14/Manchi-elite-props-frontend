import { Link } from 'react-router-dom';
import logo from '../assets/logo-trim.png';
import { useData } from '../admin/context/DataContext';
import { MdOutlineLocationOn, MdOutlinePhone, MdOutlineEmail } from 'react-icons/md';
import { getPhones, getEmails, telHref, mailHref } from '../utils/contactUtils';
import { WHATSAPP_NUMBER } from '../utils/whatsapp';
import { FaFacebookF, FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa';

const quickLinks = [
  { label: 'Home',       path: '/' },
  { label: 'About Us',   path: '/about' },
  { label: 'Projects',   path: '/projects' },
  { label: 'Blog',       path: '/blog' },
  { label: 'Contact Us', path: '/contact' },
];

const services = [
  'Residential Properties',
  'Commercial Spaces',
  'Plot & Land Deals',
  'Property Consultation',
  'Investment Advisory',
];

const socials = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/share/1LpevZ4i1J/',
    icon: <FaFacebookF className="w-3.5 h-3.5" />,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/manchi_elite_props?utm_source=qr&hvrq=MWNmeTRnZGh0MDFhYw==',
    icon: <FaInstagram className="w-3.5 h-3.5" />,
  },
  {
    label: 'WhatsApp',
    href: `https://wa.me/${WHATSAPP_NUMBER}`,
    icon: <FaWhatsapp className="w-3.5 h-3.5" />,
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com/@manchieliteprops?si=58QZzAGYDc7L7GS3',
    icon: <FaYoutube className="w-3.5 h-3.5" />,
  },
];

export default function Footer() {
  const { settings, contact } = useData();

  const src = contact || settings || {};
  const phones = getPhones(src).length ? getPhones(src) : [{ value: '+91 98765 43210' }];
  const emails = getEmails(src).length ? getEmails(src) : [{ value: 'info@manchieliteprops.com' }];
  const address = contact?.address || settings?.address || 'Bangalore, Karnataka, India';

  return (
    <footer style={{ backgroundColor: '#0d0d0d' }} className="border-t border-gold/20">

      {/* ── CTA Strip ── */}
      <div className="bg-gold-gradient py-7">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-gray-900">
              Ready to Find Your Dream Property?
            </h3>
            <p className="text-gray-700 text-sm mt-1">
              Talk to our experts today — no obligation, just clarity.
            </p>
          </div>
          <Link
            to="/contact"
            className="shrink-0 border-2 border-gray-900 text-gray-900 font-heading font-bold tracking-widest uppercase px-7 py-2.5 text-sm transition-all duration-300 hover:bg-gray-900 hover:text-gold whitespace-nowrap"
          >
            Contact Us Now
          </Link>
        </div>
      </div>

      {/* ── Main Footer Grid ── */}
      <div className="max-w-7xl mx-auto px-6 pt-14 pb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Brand column */}
        <div className="sm:col-span-2 lg:col-span-1">
          <img
            src={logo}
            alt="Manchi Elite Props"
            className="h-24 w-auto mb-5 object-contain"
            style={{ filter: 'brightness(1.35) saturate(1.3) contrast(1.05) drop-shadow(0 0 8px rgba(240,192,64,0.3))' }}
          />
          <p className="text-white/55 text-sm leading-relaxed mb-6 max-w-xs">
            Manchi Elite Props (MEP) is your trusted channel partner and real estate
            promoter, committed to delivering premium properties and investment
            opportunities.
          </p>
          {/* Social icons */}
          <div className="flex gap-3">
            {socials.map(({ label, icon, href }) => (
              <a
                key={label}
                href={href || '#'}
                {...(href ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                aria-label={label}
                className="w-8 h-8 rounded-full border border-gold/30 flex items-center justify-center text-gold/60 hover:border-gold hover:text-gold hover:bg-gold/10 transition-all duration-300"
              >
                {icon}
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-heading text-sm font-bold text-gold tracking-widest uppercase mb-5">
            Quick Links
          </h4>
          <ul className="space-y-2.5">
            {quickLinks.map(({ label, path }) => (
              <li key={path}>
                <Link
                  to={path}
                  className="flex items-center gap-2 text-white/55 hover:text-gold text-sm transition-colors duration-300 group"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/50 group-hover:bg-gold transition-colors duration-300 shrink-0" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 className="font-heading text-sm font-bold text-gold tracking-widest uppercase mb-5">
            Our Services
          </h4>
          <ul className="space-y-2.5">
            {services.map(s => (
              <li key={s} className="flex items-center gap-2 text-white/55 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-gold/50 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Get In Touch */}
        <div>
          <h4 className="font-heading text-sm font-bold text-gold tracking-widest uppercase mb-5">
            Get In Touch
          </h4>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <div className="w-7 h-7 border border-gold/25 flex items-center justify-center text-gold shrink-0 mt-0.5">
                <MdOutlineLocationOn className="w-3.5 h-3.5" />
              </div>
              <span className="text-white/55 text-sm leading-relaxed">{address}</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-7 h-7 border border-gold/25 flex items-center justify-center text-gold shrink-0">
                <MdOutlinePhone className="w-3.5 h-3.5" />
              </div>
              <div className="flex flex-col gap-1 pt-1">
                {phones.map(p => (
                  <a key={p.value} href={telHref(p.value)}
                    className="text-white/55 hover:text-gold text-sm transition-colors duration-300">
                    {p.value}
                  </a>
                ))}
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-7 h-7 border border-gold/25 flex items-center justify-center text-gold shrink-0">
                <MdOutlineEmail className="w-3.5 h-3.5" />
              </div>
              <div className="flex flex-col gap-1 pt-1 min-w-0">
                {emails.map(e => (
                  <a key={e.value} href={mailHref(e.value)}
                    className="text-white/55 hover:text-gold text-sm transition-colors duration-300 break-all">
                    {e.value}
                  </a>
                ))}
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* ── Divider ── */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="h-px bg-gold/10" />
      </div>

      {/* ── Bottom Bar ── */}
      <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-white/35 text-xs">
        <p>© {new Date().getFullYear()} Manchi Elite Props. All rights reserved.</p>
        <p className="tracking-widest uppercase text-[11px]">Channel Partners • Promoters • Real Estate</p>
      </div>

    </footer>
  );
}
