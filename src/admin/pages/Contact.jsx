import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import {
  MdOutlinePhone, MdOutlineEmail, MdOutlineLocationOn, MdWhatsapp, MdOutlineAccessTime,
  MdOutlineMap, MdOpenInNew, MdOutlineHelpOutline, MdEdit, MdDelete, MdOutlineSave,
  MdCheck, MdAdd, MdClose, MdOutlineHome, MdRefresh,
} from 'react-icons/md';

/* ── Input style ─────────────────────────────────────────────────────────── */
const inp = "w-full bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 px-4 py-2.5 outline-none focus:border-[#c9a84c] focus:bg-white text-sm transition-all duration-200";

/* ── Icons ───────────────────────────────────────────────────────────────── */
const PhoneIcon  = () => <MdOutlinePhone className="w-4 h-4" />;
const EmailIcon  = () => <MdOutlineEmail className="w-4 h-4" />;
const PinIcon    = () => <MdOutlineLocationOn className="w-4 h-4" />;
const WAIcon     = () => <MdWhatsapp className="w-4 h-4" />;
const ClockIcon  = () => <MdOutlineAccessTime className="w-4 h-4" />;
const MapIcon    = () => <MdOutlineMap className="w-4 h-4" />;
const LinkIcon   = () => <MdOpenInNew className="w-4 h-4" />;
const FaqIcon    = () => <MdOutlineHelpOutline className="w-4 h-4" />;
const EditIcon   = () => <MdEdit className="w-3.5 h-3.5" />;
const TrashIcon  = () => <MdDelete className="w-3.5 h-3.5" />;
const SaveIcon   = () => <MdOutlineSave className="w-4 h-4" />;
const CheckIcon  = () => <MdCheck className="w-4 h-4" />;
const PlusIcon   = () => <MdAdd className="w-4 h-4" />;
const CloseIcon  = () => <MdClose className="w-5 h-5" />;
const OfficeIcon = () => <MdOutlineHome className="w-4 h-4" />;

/* ── Field wrapper ───────────────────────────────────────────────────────── */
function Field({ label, icon, hint, children }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-gray-500 text-xs font-semibold tracking-widest uppercase mb-1.5">
        <span className="text-[#c9a84c]">{icon}</span>
        {label}
      </label>
      {children}
      {hint && <p className="text-gray-400 text-xs mt-1 leading-snug">{hint}</p>}
    </div>
  );
}

/* ── Save bar ────────────────────────────────────────────────────────────── */
function SaveBar({ dirty, saved, onSave }) {
  return (
    <div className="flex items-center gap-4 pt-5 mt-6 border-t border-gray-100">
      <button
        onClick={onSave}
        disabled={!dirty}
        className={`flex items-center gap-2 font-heading font-black text-xs tracking-widest uppercase px-6 py-2.5 transition-all duration-200 ${
          dirty
            ? 'bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] hover:opacity-90 shadow-sm'
            : 'bg-gray-100 text-gray-300 cursor-not-allowed'
        }`}
      >
        <SaveIcon />
        Save Changes
      </button>
      {saved && (
        <span className="flex items-center gap-1.5 text-green-600 text-sm font-semibold">
          <CheckIcon /> Saved
        </span>
      )}
      {dirty && !saved && (
        <span className="text-amber-500 text-xs font-medium">● Unsaved changes</span>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   TABS CONFIG
═══════════════════════════════════════════════════════════════════════════ */
const TABS = [
  { id: 'cards',  label: 'Contact Cards',  icon: <PhoneIcon /> },
  { id: 'office', label: 'Office Details', icon: <OfficeIcon /> },
  { id: 'faqs',   label: 'FAQs',           icon: <FaqIcon /> },
];

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
export default function AdminContact() {
  const { contact, updateContact, addFaq, updateFaq, deleteFaq, resetContact } = useData();

  const [activeTab,  setActiveTab]  = useState('cards');
  const [info,       setInfo]       = useState({ ...contact });
  const [infoSaved,  setInfoSaved]  = useState(false);

  useEffect(() => { setInfo({ ...contact }); }, [contact]);

  const infoDirty = JSON.stringify({ ...info, faqs: undefined }) !==
                    JSON.stringify({ ...contact, faqs: undefined });

  const saveInfo = async () => {
    const { faqs, ...rest } = info;
    await updateContact(rest);
    setInfoSaved(true);
    setTimeout(() => setInfoSaved(false), 3000);
  };

  const sf = (key, val) => setInfo(f => ({ ...f, [key]: val }));

  /* FAQ */
  const [faqModal,    setFaqModal]    = useState(false);
  const [editFaqId,   setEditFaqId]   = useState(null);
  const [faqForm,     setFaqForm]     = useState({ q: '', a: '' });
  const [deleteFaqId, setDeleteFaqId] = useState(null);

  const openAddFaq  = ()  => { setFaqForm({ q: '', a: '' }); setEditFaqId(null); setFaqModal(true); };
  const openEditFaq = (f) => { setFaqForm({ q: f.q, a: f.a }); setEditFaqId(f.id); setFaqModal(true); };

  const saveFaq = async () => {
    if (!faqForm.q.trim() || !faqForm.a.trim()) return;
    if (editFaqId) await updateFaq({ id: editFaqId, ...faqForm });
    else await addFaq(faqForm);
    setFaqModal(false);
  };

  const faqs = contact.faqs || [];

  return (
    <div className="max-w-4xl space-y-6">

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-gray-900">Contact Page</h2>
          <p className="text-gray-400 text-sm mt-0.5">
            Manage the phone, email, office details and FAQs shown on the live contact page
          </p>
        </div>
        <button
          onClick={() => { if (window.confirm('Reset everything to defaults?')) resetContact(); }}
          className="self-start flex items-center gap-2 text-xs font-bold tracking-widest uppercase px-4 py-2 border border-red-200 text-red-400 hover:bg-red-50 transition-colors whitespace-nowrap"
        >
          <MdRefresh className="w-3.5 h-3.5" />
          Reset Defaults
        </button>
      </div>

      {/* ── Tabbed panel ── */}
      <div className="bg-white border border-gray-200 shadow-sm overflow-hidden">

        {/* Gold top line */}
        <div className="h-1 bg-gradient-to-r from-[#f0c040] to-[#c9a84c]" />

        {/* Tab buttons */}
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {TABS.map(tab => {
            const active = activeTab === tab.id;
            const badge  = tab.id === 'faqs' ? faqs.length : null;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-5 sm:px-6 py-4 text-sm font-semibold whitespace-nowrap transition-all duration-200 border-b-2 -mb-px ${
                  active
                    ? 'border-[#c9a84c] text-[#c9a84c] bg-[#c9a84c]/5'
                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <span className={active ? 'text-[#c9a84c]' : 'text-gray-400'}>{tab.icon}</span>
                {tab.label}
                {badge !== null && (
                  <span className={`ml-1 text-xs font-black px-2 py-0.5 rounded-full ${
                    active ? 'bg-[#c9a84c] text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {badge}
                  </span>
                )}
                {/* dirty dot */}
                {tab.id !== 'faqs' && infoDirty && (
                  <span className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* ── Tab: Contact Cards ── */}
        {activeTab === 'cards' && (
          <div className="p-6">
            {/* Mini live preview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 p-4 bg-gray-50 border border-gray-100">
              {[
                { icon: <PhoneIcon />,  label: 'Phone',     val: info.phone },
                { icon: <EmailIcon />,  label: 'Email',     val: info.email },
                { icon: <WAIcon />,     label: 'WhatsApp',  val: info.whatsapp },
                { icon: <PinIcon />,    label: 'Address',   val: info.address },
              ].map(({ icon, label, val }) => (
                <div key={label} className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 bg-[#c9a84c]/10 flex items-center justify-center text-[#c9a84c] shrink-0">
                    {icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-gray-400 text-[10px] uppercase tracking-widest font-semibold leading-none mb-0.5">{label}</p>
                    <p className="text-gray-900 text-xs font-semibold truncate">{val || '—'}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Phone" icon={<PhoneIcon />} hint="'Call Us' card and CTA button">
                <input type="tel" value={info.phone || ''} onChange={e => sf('phone', e.target.value)}
                  placeholder="+91 98765 43210" className={inp} />
              </Field>

              <Field label="WhatsApp" icon={<WAIcon />} hint="WhatsApp chat button link">
                <input type="tel" value={info.whatsapp || ''} onChange={e => sf('whatsapp', e.target.value)}
                  placeholder="+91 98765 43210" className={inp} />
              </Field>

              <Field label="Email" icon={<EmailIcon />} hint="'Email Us' card">
                <input type="email" value={info.email || ''} onChange={e => sf('email', e.target.value)}
                  placeholder="info@manchieliteprops.com" className={inp} />
              </Field>

              <Field label="Address" icon={<PinIcon />} hint="'Visit Us' card">
                <input type="text" value={info.address || ''} onChange={e => sf('address', e.target.value)}
                  placeholder="5th Floor, Prestige Tower, MG Road…" className={inp} />
              </Field>
            </div>

            <SaveBar dirty={infoDirty} saved={infoSaved} onSave={saveInfo} />
          </div>
        )}

        {/* ── Tab: Office Details ── */}
        {activeTab === 'office' && (
          <div className="p-6">
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="City" icon={<PinIcon />}>
                <input type="text" value={info.city || ''} onChange={e => sf('city', e.target.value)}
                  placeholder="Bangalore" className={inp} />
              </Field>

              <Field label="Branch Name" icon={<OfficeIcon />}>
                <input type="text" value={info.branch || ''} onChange={e => sf('branch', e.target.value)}
                  placeholder="MG Road Office" className={inp} />
              </Field>

              <Field label="Office Hours" icon={<ClockIcon />} hint="e.g. Mon – Sat: 9:00 AM – 7:00 PM">
                <input type="text" value={info.hours || ''} onChange={e => sf('hours', e.target.value)}
                  placeholder="Mon – Sat: 9:00 AM – 7:00 PM" className={inp} />
              </Field>

              <div className="sm:col-span-2">
                <Field label="Google Maps Directions URL" icon={<LinkIcon />} hint="Paste the 'Get Directions' link from Google Maps">
                  <input type="url" value={info.directions || ''} onChange={e => sf('directions', e.target.value)}
                    placeholder="https://www.google.com/maps/dir/?api=1&destination=…" className={inp} />
                </Field>
              </div>

              <div className="sm:col-span-2">
                <Field label="Google Maps Embed URL" icon={<MapIcon />} hint="Google Maps → Share → Embed a map → copy the src URL">
                  <input type="url" value={info.mapEmbed || ''} onChange={e => sf('mapEmbed', e.target.value)}
                    placeholder="https://www.google.com/maps/embed?pb=…" className={inp} />
                </Field>

                {info.mapEmbed && (
                  <div className="mt-3 border border-gray-200 overflow-hidden">
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 border-b border-gray-100">
                      <span className="text-[#c9a84c]"><MapIcon /></span>
                      <span className="text-gray-500 text-xs font-semibold tracking-wide">Map Preview</span>
                    </div>
                    <iframe src={info.mapEmbed} title="Map preview" width="100%" height="200"
                      style={{ border: 0, display: 'block', filter: 'grayscale(20%)' }} loading="lazy" />
                  </div>
                )}
              </div>
            </div>

            <SaveBar dirty={infoDirty} saved={infoSaved} onSave={saveInfo} />
          </div>
        )}

        {/* ── Tab: FAQs ── */}
        {activeTab === 'faqs' && (
          <div className="p-6">

            {/* Add FAQ button at top */}
            <div className="flex items-center justify-between mb-5">
              <p className="text-gray-500 text-sm">{faqs.length} question{faqs.length !== 1 ? 's' : ''}</p>
              <button onClick={openAddFaq}
                className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-5 py-2.5 hover:opacity-90 transition-opacity">
                <PlusIcon />
                Add New FAQ
              </button>
            </div>

            {/* Inline add/edit form */}
            {faqModal && (
              <div className="mb-5 bg-[#c9a84c]/5 border border-[#c9a84c]/30 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-[#c9a84c] text-xs font-bold tracking-widest uppercase">
                    {editFaqId
                      ? <><MdEdit className="inline w-3.5 h-3.5 -mt-0.5 mr-1" />Edit FAQ</>
                      : <><MdAdd className="inline w-3.5 h-3.5 -mt-0.5 mr-1" />New FAQ</>}
                  </p>
                  <button onClick={() => setFaqModal(false)} className="text-gray-400 hover:text-gray-700 transition-colors">
                    <CloseIcon />
                  </button>
                </div>
                <div>
                  <label className="block text-gray-500 text-xs font-semibold tracking-widest uppercase mb-1.5">
                    Question <span className="text-red-400">*</span>
                  </label>
                  <input type="text" autoFocus value={faqForm.q}
                    onChange={e => setFaqForm(f => ({ ...f, q: e.target.value }))}
                    placeholder="e.g. Are all MEP properties RERA registered?"
                    className={inp} />
                </div>
                <div>
                  <label className="block text-gray-500 text-xs font-semibold tracking-widest uppercase mb-1.5">
                    Answer <span className="text-red-400">*</span>
                  </label>
                  <textarea rows={4} value={faqForm.a}
                    onChange={e => setFaqForm(f => ({ ...f, a: e.target.value }))}
                    placeholder="Provide a clear, helpful answer…"
                    className={`${inp} resize-none`} />
                </div>
                <div className="flex gap-3">
                  <button onClick={saveFaq}
                    disabled={!faqForm.q.trim() || !faqForm.a.trim()}
                    className={`flex items-center gap-2 font-heading font-black text-xs tracking-widest uppercase px-6 py-2.5 transition-all ${
                      faqForm.q.trim() && faqForm.a.trim()
                        ? 'bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] hover:opacity-90'
                        : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                    }`}>
                    <SaveIcon />
                    {editFaqId ? 'Save Changes' : 'Add FAQ'}
                  </button>
                  <button onClick={() => setFaqModal(false)}
                    className="px-5 border border-gray-300 text-gray-500 text-xs font-bold tracking-widest uppercase hover:border-gray-400 transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* FAQ list */}
            <div className="space-y-2">
              {faqs.map((faq, i) => (
                <div key={faq.id}
                  className="group flex items-start gap-4 border border-gray-200 hover:border-[#c9a84c]/40 hover:shadow-sm px-4 py-4 transition-all duration-150">
                  <div className="w-7 h-7 rounded-full bg-[#c9a84c]/10 border border-[#c9a84c]/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[#c9a84c] text-xs font-black">{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 font-semibold text-sm leading-snug mb-1">{faq.q}</p>
                    <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{faq.a}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <button onClick={() => openEditFaq(faq)}
                      className="p-1.5 text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors" title="Edit">
                      <EditIcon />
                    </button>
                    <button onClick={() => setDeleteFaqId(faq.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="Delete">
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              ))}

              {faqs.length === 0 && (
                <div className="text-center py-14 border-2 border-dashed border-gray-200">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-300">
                    <FaqIcon />
                  </div>
                  <p className="text-gray-400 text-sm font-medium">No FAQs yet</p>
                  <p className="text-gray-300 text-xs mt-0.5">Click "Add New FAQ" above to add your first question</p>
                </div>
              )}
            </div>

            {/* Add button */}
            
          </div>
        )}
      </div>

      {/* ═══ Delete FAQ Confirm ═══ */}
      {deleteFaqId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-gray-200 w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="h-1 bg-red-400 w-full" />
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-red-50 border border-red-100 flex items-center justify-center text-red-400 mx-auto mb-4">
                <MdDelete className="w-6 h-6" />
              </div>
              <h3 className="font-heading text-base font-bold text-gray-900 mb-1">Delete this FAQ?</h3>
              <p className="text-gray-400 text-sm mb-6">This cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => { deleteFaq(deleteFaqId); setDeleteFaqId(null); }}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 transition-colors">
                  Delete
                </button>
                <button onClick={() => setDeleteFaqId(null)}
                  className="flex-1 border border-gray-200 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-300 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
