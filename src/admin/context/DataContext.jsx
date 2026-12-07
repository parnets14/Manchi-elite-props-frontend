import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  projectsAPI, testimonialsAPI, blogsAPI,
  enquiriesAPI, bannerAPI, settingsAPI, aboutAPI,
} from '../../services/api';

// ─── Fallback defaults ────────────────────────────────────────────────────────
const DEFAULT_BANNER = {
  badge: 'Channel Partners · Promoters · Real Estate',
  heading1: 'Discover Your', headingGold: 'Elite Property', heading2: 'in Bangalore',
  subtext: 'Manchi Elite Props connects you with premium residential and commercial properties, backed by 15+ years of trusted expertise.',
  cta1Label: 'Explore Projects', cta2Label: 'Book Free Consultation',
  bgImage: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1800&q=90',
  overlayFrom: '#0a0a0a', overlayVia: '#0d0d0d', overlayTo: '#1a1200',
};
const DEFAULT_SETTINGS = {
  siteName: 'Manchi Elite Props', tagline: 'Channel Partners • Promoters • Real Estate',
  address: '3rd Floor, MEP Tower, Gachibowli, Bangalore',
  phone: '+91 98765 43210', email: 'info@manchieliteprops.com', whatsapp: '+91 98765 43210',
  // About Us defaults
  aboutLabel: 'Who We Are',
  aboutHeading1: "Bangalore's Most Trusted",
  aboutHeadingGold: 'Real Estate Partner',
  aboutPara1: 'Manchi Elite Props (MEP) is a premier real estate channel partner and promoter based in Bangalore. With over 15 years of experience, we\'ve helped hundreds of families and investors find their perfect property with complete transparency and trust.',
  aboutPara2: 'Our team of 50+ certified advisors specialises in residential, commercial, and land investments — always putting your interests first at every step of the journey.',
  aboutBadgeNum: '15+', aboutBadgeText: 'Years of Excellence',
  aboutImg: 'https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?w=800&q=90',
  aboutBullets: [
    { text: 'RERA verified projects — zero legal risk' },
    { text: 'Zero brokerage fees for buyers' },
    { text: 'End-to-end support: site visit to registration' },
    { text: 'Dedicated NRI desk with virtual tours' },
  ],
  aboutCta1: 'Discover Our Story', aboutCta2: 'Talk to an Expert',
};
const DEFAULT_CONTACT = {
  phone: '+91 98765 43212', email: 'bangalore@manchieliteprops.com',
  phones: [], emails: [],
  whatsapp: '+91 98765 43212', address: '5th Floor, Prestige Tower, MG Road, Bangalore – 560001',
  city: 'Bangalore', branch: 'MG Road Office', hours: 'Mon – Sat: 9:00 AM – 7:00 PM',
  mapEmbed: '', directions: '', faqs: [],
};

const DataContext = createContext(null);

// Normalize MongoDB _id → id so all admin pages work unchanged
const norm    = (item) => ({ ...item, id: item._id || item.id });
const normAll = (arr)  => Array.isArray(arr) ? arr.map(norm) : arr;

// Token presence helper — avoids importing AuthContext (prevents circular dep)
const hasToken = () => !!localStorage.getItem('mep_token');

export function DataProvider({ children }) {
  const [projects,     setProjects]     = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [blogs,        setBlogs]        = useState([]);
  const [enquiries,    setEnquiries]    = useState([]);
  const [banner,       setBanner]       = useState(DEFAULT_BANNER);
  const [settings,     setSettings]     = useState(DEFAULT_SETTINGS);
  const [contact,      setContact]      = useState(DEFAULT_CONTACT);
  const [aboutPage,    setAboutPage]    = useState(null);
  const [ready,        setReady]        = useState(false);
  const [errorMap,     setErrorMap]     = useState({});

  // Guard — run initial fetch exactly once, never again
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchAll = async () => {
      // Public resources — always fetch
      const publicFetches = [
        {
          key: 'projects', fn: projectsAPI.getAll,
          // Upload order: the first project added is shown first
          set: (list) => setProjects(Array.isArray(list)
            ? [...list].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
            : list),
        },
        { key: 'testimonials', fn: testimonialsAPI.getAll, set: setTestimonials },
        { key: 'blogs',        fn: blogsAPI.getAll,        set: setBlogs        },
        { key: 'banner',       fn: bannerAPI.get,          set: setBanner       },
        { key: 'aboutPage',    fn: aboutAPI.get,           set: setAboutPage    },
        {
          key: 'settings',
          fn: settingsAPI.get,
          set: (d) => { setSettings(d); setContact(d); },
        },
      ];

      // Protected resource — only fetch if logged in
      const protectedFetches = hasToken()
        ? [{ key: 'enquiries', fn: enquiriesAPI.getAll, set: setEnquiries }]
        : [];

      const all = [...publicFetches, ...protectedFetches];

      try {
        await Promise.all(all.map(async ({ key, fn, set }) => {
          try {
            const res = await fn();
            const raw = res.data.data;
            set(Array.isArray(raw) ? normAll(raw) : raw);
          } catch (err) {
            setErrorMap(m => ({ ...m, [key]: err.response?.data?.message || 'Failed to load' }));
          }
        }));
      } finally {
        setReady(true);
      }
    };

    fetchAll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // empty deps — runs once on mount only

  // ── Enquiries: load after login ───────────────────────────────────────────
  // Called by AuthContext after a successful login so the admin gets live data
  const fetchEnquiries = useCallback(async () => {
    try {
      const res = await enquiriesAPI.getAll();
      setEnquiries(normAll(res.data.data));
    } catch { /* silent */ }
  }, []);

  // ── Projects ──────────────────────────────────────────────────────────────
  const addProject = useCallback(async (data) => {
    const res = await projectsAPI.create(data);
    setProjects(p => [...p, norm(res.data.data)]); // newest goes last (upload order)
    return res.data.data;
  }, []);

  const updateProject = useCallback(async (data) => {
    const res = await projectsAPI.update(data._id || data.id, data);
    const updated = norm(res.data.data);
    setProjects(p => p.map(x => x.id === updated.id ? updated : x));
    return updated;
  }, []);

  const deleteProject = useCallback(async (id) => {
    await projectsAPI.remove(id);
    setProjects(p => p.filter(x => x.id !== id));
  }, []);

  // ── Testimonials ──────────────────────────────────────────────────────────
  const addTestimonial = useCallback(async (data) => {
    const res = await testimonialsAPI.create(data);
    setTestimonials(t => [norm(res.data.data), ...t]);
    return res.data.data;
  }, []);

  const updateTestimonial = useCallback(async (data) => {
    const res = await testimonialsAPI.update(data._id || data.id, data);
    const updated = norm(res.data.data);
    setTestimonials(t => t.map(x => x.id === updated.id ? updated : x));
    return updated;
  }, []);

  const deleteTestimonial = useCallback(async (id) => {
    await testimonialsAPI.remove(id);
    setTestimonials(t => t.filter(x => x.id !== id));
  }, []);

  // ── Blogs ─────────────────────────────────────────────────────────────────
  const addBlog = useCallback(async (data) => {
    const res = await blogsAPI.create(data);
    setBlogs(b => [norm(res.data.data), ...b]);
    return res.data.data;
  }, []);

  const updateBlog = useCallback(async (data) => {
    const res = await blogsAPI.update(data._id || data.id, data);
    const updated = norm(res.data.data);
    setBlogs(b => b.map(x => x.id === updated.id ? updated : x));
    return updated;
  }, []);

  const deleteBlog = useCallback(async (id) => {
    await blogsAPI.remove(id);
    setBlogs(b => b.filter(x => x.id !== id));
  }, []);

  // ── Enquiries ─────────────────────────────────────────────────────────────
  const addEnquiry = useCallback(async (data) => {
    const res = await enquiriesAPI.create(data);
    setEnquiries(e => [norm(res.data.data), ...e]);
    return res.data.data;
  }, []);

  const updateEnquiryStatus = useCallback(async (id, status) => {
    const res = await enquiriesAPI.updateStatus(id, status);
    const updated = norm(res.data.data);
    setEnquiries(e => e.map(x => x.id === updated.id ? updated : x));
  }, []);

  const deleteEnquiry = useCallback(async (id) => {
    await enquiriesAPI.remove(id);
    setEnquiries(e => e.filter(x => x.id !== id));
  }, []);

  // ── Banner ────────────────────────────────────────────────────────────────
  const updateBanner = useCallback(async (patch) => {
    const res = await bannerAPI.update(patch);
    setBanner(res.data.data);
  }, []);

  const resetBanner = useCallback(async () => {
    const res = await bannerAPI.update(DEFAULT_BANNER);
    setBanner(res.data.data);
  }, []);

  // ── About page ────────────────────────────────────────────────────────────
  const updateAboutPage = useCallback(async (patch) => {
    const res = await aboutAPI.update(patch);
    setAboutPage(res.data.data);
    return res.data.data;
  }, []);

  // Re-fetch after a failed first load (e.g. backend was restarted)
  const reloadAboutPage = useCallback(async () => {
    const res = await aboutAPI.get();
    setAboutPage(res.data.data);
    return res.data.data;
  }, []);

  const resetAboutPage = useCallback(async () => {
    const res = await aboutAPI.reset();
    setAboutPage(res.data.data);
  }, []);

  // ── Settings ──────────────────────────────────────────────────────────────
  const updateSettings = useCallback(async (patch) => {
    const res = await settingsAPI.update(patch);
    setSettings(res.data.data);
  }, []);

  // ── Contact (same Settings model) ────────────────────────────────────────
  const updateContact = useCallback(async (patch) => {
    const res = await settingsAPI.update(patch);
    setContact(res.data.data);
  }, []);

  const addFaq = useCallback(async (faq) => {
    const res = await settingsAPI.addFaq(faq);
    setContact(res.data.data);
  }, []);

  const updateFaq = useCallback(async (faq) => {
    const res = await settingsAPI.updateFaq(faq._id || faq.id, faq);
    setContact(res.data.data);
  }, []);

  const deleteFaq = useCallback(async (id) => {
    const res = await settingsAPI.deleteFaq(id);
    setContact(res.data.data);
  }, []);

  const addBullet = useCallback(async (text) => {
    const res = await settingsAPI.addBullet(text);
    setSettings(res.data.data);
  }, []);

  const deleteBullet = useCallback(async (id) => {
    const res = await settingsAPI.deleteBullet(id);
    setSettings(res.data.data);
  }, []);

  const resetContact = useCallback(async () => {
    const res = await settingsAPI.update(DEFAULT_CONTACT);
    setContact(res.data.data);
  }, []);

  return (
    <DataContext.Provider value={{
      projects, testimonials, blogs, enquiries, settings, banner, contact,
      aboutPage, updateAboutPage, resetAboutPage, reloadAboutPage,
      ready, errorMap,
      fetchEnquiries,
      addProject, updateProject, deleteProject,
      addTestimonial, updateTestimonial, deleteTestimonial,
      addBlog, updateBlog, deleteBlog,
      addEnquiry, updateEnquiryStatus, deleteEnquiry,
      updateSettings,
      updateBanner, resetBanner,
      updateContact, addFaq, updateFaq, deleteFaq, resetContact,
      addBullet, deleteBullet,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
