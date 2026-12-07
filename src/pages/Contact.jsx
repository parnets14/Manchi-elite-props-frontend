import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../admin/context/DataContext';
import { enquiriesAPI } from '../services/api';
import { WHATSAPP_NUMBER } from '../utils/whatsapp';
import { getPhones, getEmails, telHref, mailHref, getMapEmbedSrc, getMapLink } from '../utils/contactUtils';
import { MdOutlinePhone, MdOutlineEmail, MdOutlinePlace, MdArrowForward, MdOutlineCheckCircle, MdErrorOutline, MdOutlineSend, MdOutlineLock, MdOutlineAccessTime, MdOutlineMap, MdAdd } from 'react-icons/md';
import { FaWhatsapp } from 'react-icons/fa';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

export default function Contact() {
  const { contact } = useData();

  // Shared look for the contact cards and the enquiry form
  const shell = 'bg-white rounded-2xl border border-gray-100 shadow-[0_2px_14px_rgba(0,0,0,0.06)] overflow-hidden';
  const iconBadge = 'w-11 h-11 rounded-full bg-gold-gradient text-white flex items-center justify-center shadow-md shadow-gold/25 shrink-0';

  const mapSrc = getMapEmbedSrc(contact);
  const mapLink = getMapLink(contact);
  const phones = getPhones(contact);
  const emails = getEmails(contact);
  const primaryPhone = phones[0]?.value || '';

  // Each card can hold several entries (e.g. 2 phone numbers, 3 emails)
  const contactDetails = [
    {
      Icon: MdOutlinePhone,
      label: 'Call Us',
      sub: contact.hours || 'Talk to our property advisors',
      items: phones.map(p => ({ text: p.value, tag: p.label, href: telHref(p.value) })),
    },
    {
      Icon: MdOutlineEmail,
      label: 'Email Us',
      sub: 'We reply within 24 hours',
      items: emails.map(e => ({ text: e.value, tag: e.label, href: mailHref(e.value) })),
    },
    {
      Icon: MdOutlinePlace,
      label: 'Visit Us',
      sub: contact.branch || 'Our office',
      items: contact.address ? [{ text: contact.address, href: mapLink, multiline: true }] : [],
    },
  ].filter(d => d.items.length);

  const [searchParams] = useSearchParams();
  const interestedIn = (searchParams.get('project') || '').slice(0, 120);
  const unitWanted = (searchParams.get('unit') || '').slice(0, 80);
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', type: '', budget: '', message: interestedIn ? `I am interested in ${unitWanted ? `the ${unitWanted} at ` : ''}${interestedIn}. Please share the details.` : '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      await enquiriesAPI.create(form);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = contact.faqs || [];

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative pt-40 pb-24 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1400&q=80')` }}
        />
        <div className="absolute inset-0 bg-black/70" />
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gold-gradient" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-px bg-gold" />
            <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Get In Touch</p>
            <div className="w-8 h-px bg-gold" />
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold !text-white mb-4">
            Contact <span className="text-gold">Us</span>
          </h1>
          <div className="w-14 h-0.5 bg-gold-gradient mx-auto mt-4 mb-8" />
          <p className="text-white/60 max-w-2xl mx-auto text-base leading-relaxed">
            Our expert advisors are ready to guide you. Reach out for a free, no-obligation consultation.
          </p>
        </div>
      </section>

      {/* ── Contact Section ── */}
      <section id="enquiry-form" className="py-16 sm:py-24 bg-[#f9f7f4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-5 gap-10 lg:gap-14">

          {/* Left: Info Panel */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-px bg-gold" />
                <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">We're Here</p>
                <div className="w-8 h-px bg-gold" />
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-gray-900 leading-tight mb-2">
                Let's Find Your <span className="text-gold">Perfect<br className="hidden xs:inline" /> Property</span>
              </h2>
              <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-6" />
              <p className="text-gray-500 text-base leading-relaxed">
                Whether you're a first-time buyer, seasoned investor, or an NRI — our advisors provide personalised guidance at every step of your property journey.
              </p>
            </div>

            {/* Contact Cards */}
            <div className="space-y-4">
              {contactDetails.map(({ Icon, label, sub, items }) => (
                <div key={label} className={`${shell} hover:shadow-[0_6px_24px_rgba(0,0,0,0.09)] transition-shadow duration-300`}>
                  <div className="h-1 bg-gold-gradient" />
                  <div className="p-6">
                  {/* Header */}
                  <div className="flex items-center gap-3.5 mb-5">
                    <div className={iconBadge}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-heading font-bold text-gray-900 text-lg leading-tight">{label}</p>
                      <p className="text-gray-400 text-xs mt-0.5 truncate">{sub}</p>
                    </div>
                  </div>

                  {/* Entries: one row each, with its own icon */}
                  <div className="space-y-2">
                    {items.map(({ text, tag, href, multiline }) => (
                      <a key={text} href={href || undefined}
                        target={href?.startsWith('http') ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        className={`flex ${multiline ? 'items-start' : 'items-center'} gap-3 rounded-lg bg-[#faf8f3] border border-transparent px-3.5 py-2.5 hover:border-gold/40 hover:bg-gold/5 transition-all duration-200 group`}>
                        <Icon className={`w-4 h-4 text-gold shrink-0 ${multiline ? 'mt-1' : ''}`} />
                        <span className={`flex-1 min-w-0 font-body text-[15px] text-gray-800 group-hover:text-gray-900 ${multiline ? 'leading-relaxed' : 'truncate'}`}>
                          {text}
                        </span>
                        {tag && (
                          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-gold bg-white border border-gold/30 rounded-full px-2 py-0.5">{tag}</span>
                        )}
                        {href && <MdArrowForward className={`w-4 h-4 text-gray-300 shrink-0 group-hover:text-gold group-hover:translate-x-0.5 transition-all ${multiline ? 'mt-1' : ''}`} />}
                      </a>
                    ))}
                  </div>
                  </div>
                </div>
              ))}
            </div>

            {/* WhatsApp */}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${shell} flex items-center gap-3.5 p-5 border-green-200 hover:border-green-400 hover:shadow-[0_6px_24px_rgba(0,0,0,0.09)] transition-all duration-300 group`}
            >
              <div className="w-11 h-11 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-md shadow-green-500/25 shrink-0">
                <FaWhatsapp className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-gray-900 font-heading font-bold text-lg leading-tight">Chat on WhatsApp</p>
                <p className="text-gray-400 text-xs mt-0.5">Instant response from our team</p>
              </div>
              <MdArrowForward className="w-4 h-4 text-green-500/60 shrink-0 group-hover:text-green-500 group-hover:translate-x-1 transition-all duration-300" />
            </a>
          </div>

          {/* Right: Form */}
          <div className="lg:col-span-3 lg:sticky lg:top-28 lg:self-start">
            <div className={shell}>
              <div className="h-1 w-full bg-gold-gradient" />
              <div className="p-6 sm:p-8">
                {submitted ? (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 border border-gold/30 flex items-center justify-center text-gold mx-auto mb-6">
                      <MdOutlineCheckCircle className="w-10 h-10" />
                    </div>
                    <h3 className="font-heading text-2xl font-bold text-gray-900 mb-3">Enquiry Received!</h3>
                    <p className="text-gray-500 text-sm mb-2 max-w-sm mx-auto">
                      Thank you, <span className="text-gold font-semibold">{form.name}</span>. Our team will reach you at{' '}
                      <span className="text-gold font-semibold">{form.phone}</span> within 24 hours.
                    </p>
                    <p className="text-gray-400 text-xs mb-8">In the meantime, feel free to explore our latest projects.</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Link to="/projects" className="btn-gold py-2.5 px-6">View Projects</Link>
                      <button
                        onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', city: '', type: '', budget: '', message: '' }); }}
                        className="btn-outline-gold py-2.5 px-6"
                      >
                        New Enquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mb-8">
                      <h3 className="font-heading text-2xl font-bold text-gray-900 mb-1">Book a Free Consultation</h3>
                      <p className="text-gray-500 text-sm">Fill in the details and we'll get back to you within 24 hours.</p>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="name" className="block text-gray-500 text-xs tracking-widest uppercase mb-2">
                            Full Name <span className="text-gold">*</span>
                          </label>
                          <input
                            id="name" name="name" type="text" required
                            value={form.name} onChange={handleChange}
                            placeholder="Your full name"
                            className="w-full bg-[#faf8f3] border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:border-gold focus:bg-white px-4 py-3 outline-none transition-colors duration-300 text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="phone" className="block text-gray-500 text-xs tracking-widest uppercase mb-2">
                            Phone <span className="text-gold">*</span>
                          </label>
                          <input
                            id="phone" name="phone" type="tel" required
                            value={form.phone} onChange={handleChange}
                            placeholder="+91 XXXXX XXXXX"
                            className="w-full bg-[#faf8f3] border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:border-gold focus:bg-white px-4 py-3 outline-none transition-colors duration-300 text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="email" className="block text-gray-500 text-xs tracking-widest uppercase mb-2">Email Address</label>
                          <input
                            id="email" name="email" type="email"
                            value={form.email} onChange={handleChange}
                            placeholder="your@email.com"
                            className="w-full bg-[#faf8f3] border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:border-gold focus:bg-white px-4 py-3 outline-none transition-colors duration-300 text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="city" className="block text-gray-500 text-xs tracking-widest uppercase mb-2">Preferred City</label>
                          <input
                            id="city" name="city" type="text" list="city-options" autoComplete="address-level2"
                            value={form.city} onChange={handleChange}
                            placeholder="Type your preferred city or area"
                            className="w-full bg-[#faf8f3] border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:border-gold focus:bg-white px-4 py-3 outline-none transition-colors duration-300 text-sm"
                          />
                          <datalist id="city-options">
                            <option value="Bangalore" />
                            <option value="East Bangalore" />
                            <option value="North Bangalore" />
                            <option value="South Bangalore" />
                            <option value="Central Bangalore" />
                            <option value="West Bangalore" />
                          </datalist>
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="type" className="block text-gray-500 text-xs tracking-widest uppercase mb-2">Property Type</label>
                          <select
                            id="type" name="type"
                            value={form.type} onChange={handleChange}
                            className="w-full bg-[#faf8f3] border border-gray-200 rounded-lg text-gray-900 focus:border-gold focus:bg-white px-4 py-3 outline-none transition-colors duration-300 text-sm"
                          >
                            <option value="">Select type...</option>
                            <option value="apartment">Apartment / Flat</option>
                            <option value="villa">Villa / Independent House</option>
                            <option value="commercial">Commercial Space</option>
                            <option value="plot">Open Plot / Land</option>
                            <option value="investment">Investment Advisory</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="budget" className="block text-gray-500 text-xs tracking-widest uppercase mb-2">Budget Range</label>
                          <select
                            id="budget" name="budget"
                            value={form.budget} onChange={handleChange}
                            className="w-full bg-[#faf8f3] border border-gray-200 rounded-lg text-gray-900 focus:border-gold focus:bg-white px-4 py-3 outline-none transition-colors duration-300 text-sm"
                          >
                            <option value="">Select budget...</option>
                            <option value="50l">Up to ₹50 Lakhs</option>
                            <option value="1cr">₹50L – ₹1 Crore</option>
                            <option value="2cr">₹1Cr – ₹2 Crore</option>
                            <option value="5cr">₹2Cr – ₹5 Crore</option>
                            <option value="5cr+">Above ₹5 Crore</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="message" className="block text-gray-500 text-xs tracking-widest uppercase mb-2">Message</label>
                        <textarea
                          id="message" name="message" rows={4}
                          value={form.message} onChange={handleChange}
                          placeholder="Tell us about your requirements, timeline, preferred locations..."
                          className="w-full bg-[#faf8f3] border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:border-gold focus:bg-white px-4 py-3 outline-none transition-colors duration-300 text-sm resize-none"
                        />
                      </div>
                      {submitError && (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-4 py-3 text-red-500 text-sm">
                          <MdErrorOutline className="w-4 h-4 shrink-0" />
                          {submitError}
                        </div>
                      )}
                      <button type="submit" disabled={submitting}
                        className="btn-gold w-full text-center py-4 rounded-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed">
                        {submitting ? (
                          <>
                            <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <MdOutlineSend className="w-4 h-4" />
                            Send Enquiry
                          </>
                        )}
                      </button>
                      <p className="text-gray-400 text-xs text-center">
                        <MdOutlineLock className="inline-block w-3.5 h-3.5 mr-1 -mt-0.5" /> Your information is safe with us. We never share or sell personal data.
                      </p>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── Office + Map ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-8 h-px bg-gold" />
              <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Visit Us</p>
              <div className="w-8 h-px bg-gold" />
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900">
              Our <span className="text-gold">Office</span>
            </h2>
            <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-8 mx-auto" />
          </div>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Office Details Card */}
            <div className="lg:col-span-2">
              <div className={`${shell} p-8 h-full`}>
                <div className="mb-5">
                  <span className="text-xs font-bold tracking-widest uppercase px-3 py-1 border bg-gold/10 text-gold border-gold/30">
                    {contact.city}
                  </span>
                  <h3 className="font-heading text-2xl font-semibold text-gray-900 mt-3">{contact.branch}</h3>
                  <div className="w-10 h-0.5 bg-gold-gradient mt-3" />
                </div>

                <div className="space-y-4 text-sm text-gray-500 mb-8">
                  <p className="flex items-start gap-3">
                    <div className="w-8 h-8 border border-gold/20 flex items-center justify-center text-gold shrink-0 mt-0.5">
                      <MdOutlinePlace className="w-4 h-4" />
                    </div>
                    <span>{contact.address}</span>
                  </p>
                  {phones.length > 0 && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 border border-gold/20 flex items-center justify-center text-gold shrink-0">
                        <MdOutlinePhone className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col gap-0.5 pt-1.5">
                        {phones.map(p => (
                          <a key={p.value} href={telHref(p.value)} className="hover:text-gold">
                            {p.value}{p.label && <span className="text-gray-400 text-xs"> · {p.label}</span>}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  {emails.length > 0 && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 border border-gold/20 flex items-center justify-center text-gold shrink-0">
                        <MdOutlineEmail className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col gap-0.5 pt-1.5 min-w-0">
                        {emails.map(e => (
                          <a key={e.value} href={mailHref(e.value)} className="hover:text-gold break-all">
                            {e.value}{e.label && <span className="text-gray-400 text-xs"> · {e.label}</span>}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  <p className="flex items-center gap-3">
                    <div className="w-8 h-8 border border-gold/20 flex items-center justify-center text-gold shrink-0">
                      <MdOutlineAccessTime className="w-4 h-4" />
                    </div>
                    {contact.hours}
                  </p>
                </div>

                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold flex items-center gap-2 justify-center py-3 px-6"
                >
                  <MdOutlineMap className="w-4 h-4" />
                  Get Directions
                </a>
              </div>
            </div>

            {/* Map */}
            <div className={`lg:col-span-3 ${shell} flex flex-col`}>
              <div className="relative flex-1 min-h-[360px] lg:min-h-[420px] bg-gray-100">
                {mapSrc ? (
                  <iframe
                    title="MEP Office"
                    src={mapSrc}
                    className="absolute inset-0 w-full h-full"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gray-400 text-sm">
                    <MdOutlineMap className="w-10 h-10 text-gold/50" />
                    Map not available
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ (hidden when there are no FAQs) ── */}
      {faqs.length > 0 && (
      <section className="py-20 bg-[#f9f7f4]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-8 h-px bg-gold" />
              <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Common Questions</p>
              <div className="w-8 h-px bg-gold" />
            </div>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-gray-900">
              Frequently Asked <span className="text-gold">Questions</span>
            </h2>
            <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-8 mx-auto" />
          </div>

          <div className="grid md:grid-cols-2 gap-4 max-w-5xl mx-auto">
            {faqs.map(({ q, a }, i) => (
              <div
                key={i}
                className="bg-white border border-gray-100 shadow-sm hover:border-gold/30 transition-colors duration-300"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-start justify-between gap-4 p-5 text-left"
                  aria-expanded={openFaq === i}
                >
                  <span className="font-heading font-semibold text-gray-900 text-sm leading-snug">{q}</span>
                  <MdAdd
                    className={`w-5 h-5 text-gold shrink-0 mt-0.5 transition-transform duration-300 ${openFaq === i ? 'rotate-45' : ''}`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    openFaq === i ? 'max-h-[40rem] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="px-5 pb-5 text-gray-500 text-sm leading-relaxed whitespace-pre-line border-t border-gold/10 pt-3">{a}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-gray-400 text-sm mt-8">
            Still have questions?{' '}
            <a href={telHref(primaryPhone)} className="text-gold hover:text-gold/80 transition-colors duration-300">
              Call us directly
            </a>
            {' '}or{' '}
            <a href="#enquiry-form" className="text-gold hover:text-gold/80 transition-colors duration-300">
              send an enquiry above
            </a>.
          </p>
        </div>
      </section>
      )}

      {/* ── CTA Dark ── */}
      <section className="relative py-24 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1400&q=80')` }}
        />
        <div className="absolute inset-0 bg-black/80" />
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gold-gradient" />

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-px bg-gold" />
            <p className="text-gold tracking-[0.35em] uppercase text-xs font-body">Begin Today</p>
            <div className="w-8 h-px bg-gold" />
          </div>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Your Dream Property is <span className="text-gold">One Call Away</span>
          </h2>
          <div className="w-14 h-0.5 bg-gold-gradient mt-4 mb-8 mx-auto" />
          <p className="text-white/60 text-base leading-relaxed mb-10">
            Our advisors are available 7 days a week. Zero pressure, complete transparency, and expert guidance at every step.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={telHref(primaryPhone)} className="btn-gold">
              Call Us Now
            </a>
            <a href="#enquiry-form" className="btn-outline-gold">
              Send Enquiry
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
