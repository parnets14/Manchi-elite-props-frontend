import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { getPhones, getEmails, isValidPhone, isValidEmail, getMapEmbedSrc, MAX_PHONES, MAX_EMAILS } from '../../utils/contactUtils';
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

/* ── Repeatable phone / email list ───────────────────────────────────────── */
function ContactList({ title, icon, hint, items = [], onChange, max, type, valuePlaceholder, labelPlaceholder, validate, error }) {
  const update = (i, key, val) => onChange(items.map((x, idx) => (idx === i ? { ...x, [key]: val } : x)));
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  const add    = () => items.length < max && onChange([...items, { label: '', value: '' }]);
  const move   = (i) => { // make this the primary entry
    const next = [...items]; const [it] = next.splice(i, 1); onChange([it, ...next]);
  };

  return (
    <div className="border border-gray-200 bg-white">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/70">
        <p className="flex items-center gap-2 text-gray-700 text-xs font-bold tracking-widest uppercase">
          <span className="text-[#c9a84c]">{icon}</span>{title}
          <span className="text-gray-400 font-semibold normal-case tracking-normal">
            ({items.length}{Number.isFinite(max) ? `/${max}` : ''})
          </span>
        </p>
        <button type="button" onClick={add} disabled={items.length >= max}
          className="flex items-center gap-1 text-[#c9a84c] text-xs font-bold tracking-widest uppercase hover:underline disabled:text-gray-300 disabled:no-underline disabled:cursor-not-allowed">
          <PlusIcon /> Add
        </button>
      </div>

      <div className="p-4 space-y-3">
        {items.length === 0 && <p className="text-gray-400 text-sm">None added yet. Click “Add”.</p>}
        {items.map((it, i) => {
          const bad = it.value.trim() && !validate(it.value);
          return (
            <div key={i}>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="sm:w-40 shrink-0">
                  <input type="text" value={it.label} onChange={e => update(i, 'label', e.target.value)}
                    placeholder={labelPlaceholder} className={inp} />
                </div>
                <div className="flex-1 flex gap-2">
                  <input type={type} value={it.value} onChange={e => update(i, 'value', e.target.value)}
                    placeholder={valuePlaceholder}
                    className={`${inp} ${bad ? '!border-red-400 !bg-red-50/40' : ''}`} />
                  {i === 0 ? (
                    <span className="shrink-0 self-center text-[10px] font-black tracking-widest uppercase px-2 py-1 bg-[#c9a84c]/15 text-[#a07830]">Primary</span>
                  ) : (
                    <button type="button" onClick={() => move(i)} title="Make primary"
                      className="shrink-0 px-2 text-[10px] font-bold tracking-widest uppercase border border-gray-200 text-gray-400 hover:text-[#c9a84c] hover:border-[#c9a84c]">
                      Set primary
                    </button>
                  )}
                  <button type="button" onClick={() => remove(i)} disabled={items.length <= 1}
                    title={items.length <= 1 ? 'At least one is required' : 'Remove'}
                    className="shrink-0 w-10 flex items-center justify-center border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-300 disabled:opacity-30 disabled:hover:text-gray-400 disabled:hover:border-gray-200 disabled:cursor-not-allowed">
                    <TrashIcon />
                  </button>
                </div>
              </div>
              {bad && <p className="text-red-500 text-xs mt-1 sm:ml-[10.5rem]">{error}</p>}
            </div>
          );
        })}
      </div>
      {hint && <p className="px-4 pb-3 -mt-1 text-gray-400 text-xs leading-snug">{hint}</p>}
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
  // Load phones/emails as lists, migrating the old single phone/email fields
  const toForm = (c) => ({ ...c, phones: getPhones(c), emails: getEmails(c), mapEmbed: (c.mapEmbed || c.directions || '').trim(), directions: (c.mapEmbed || c.directions || '').trim() });
  const [info,       setInfo]       = useState(() => toForm(contact));
  const [infoSaved,  setInfoSaved]  = useState(false);

  useEffect(() => { setInfo(toForm(contact)); }, [contact]);

  const infoDirty = JSON.stringify({ ...info, faqs: undefined }) !==
                    JSON.stringify({ ...toForm(contact), faqs: undefined });

  const mapPreviewSrc = getMapEmbedSrc({ mapEmbed: info.mapEmbed, address: info.address });
  const filledPhones = (info.phones || []).filter(x => x.value.trim());
  const filledEmails = (info.emails || []).filter(x => x.value.trim());
  const infoInvalid =
    filledPhones.length === 0 || filledEmails.length === 0 ||
    filledPhones.some(x => !isValidPhone(x.value)) ||
    filledEmails.some(x => !isValidEmail(x.value));

  const [saveError, setSaveError] = useState('');
  const [saving,    setSaving]    = useState(false);

  const saveInfo = async () => {
    if (infoInvalid || saving) return;
    // Send only editable fields (no _id, timestamps, FAQs)
    const pick = ['address', 'whatsapp', 'city', 'branch', 'hours'];
    const payload = Object.fromEntries(pick.map(k => [k, info[k] ?? '']));
    // One map link serves both the embedded map and the Get Directions button
    const mapLink = (info.mapEmbed || '').trim();
    payload.mapEmbed = mapLink;
    payload.directions = mapLink;
    const phones = filledPhones.map(({ label, value }) => ({ label: label.trim(), value: value.trim() }));
    const emails = filledEmails.map(({ label, value }) => ({ label: label.trim(), value: value.trim().toLowerCase() }));
    setSaving(true); setSaveError('');
    try {
      // Keep the single phone/email fields in sync for older parts of the site
      await updateContact({ ...payload, phones, emails, phone: phones[0].value, email: emails[0].value });
      setInfoSaved(true);
      setTimeout(() => setInfoSaved(false), 3000);
    } catch (err) {
      setSaveError(err.response?.data?.message || err.message || 'Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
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
                { icon: <PhoneIcon />,  label: `Phone (${(info.phones || []).filter(x => x.value).length})`, val: (info.phones || []).map(x => x.value).filter(Boolean).join(', ') },
                { icon: <EmailIcon />,  label: `Email (${(info.emails || []).filter(x => x.value).length})`, val: (info.emails || []).map(x => x.value).filter(Boolean).join(', ') },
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

            <div className="space-y-6">
              <ContactList
                title="Phone Numbers" icon={<PhoneIcon />} type="tel" max={MAX_PHONES}
                hint="Add one or more numbers. All are shown on the 'Call Us' card, the contact panel and the footer. The Primary number is used for the 'Call Now' buttons."
                items={info.phones} onChange={list => sf('phones', list)}
                valuePlaceholder="+91 98765 43210" labelPlaceholder="Label (e.g. Sales)"
                validate={isValidPhone} error="Enter at least 10 digits"
              />

              <ContactList
                title="Email Addresses" icon={<EmailIcon />} type="email" max={MAX_EMAILS}
                hint="Add one or more email addresses. All are shown on the 'Email Us' card, the contact panel and the footer."
                items={info.emails} onChange={list => sf('emails', list)}
                valuePlaceholder="info@manchieliteprops.com" labelPlaceholder="Label (e.g. Support)"
                validate={isValidEmail} error="Enter a valid email address"
              />

              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="WhatsApp" icon={<WAIcon />} hint="WhatsApp chat button link">
                  <input type="tel" value={info.whatsapp || ''} onChange={e => sf('whatsapp', e.target.value)}
                    placeholder="+91 98765 43210" className={inp} />
                </Field>

                <Field label="Address" icon={<PinIcon />} hint="'Visit Us' card">
                  <input type="text" value={info.address || ''} onChange={e => sf('address', e.target.value)}
                    placeholder="5th Floor, Prestige Tower, MG Road…" className={inp} />
                </Field>
              </div>
            </div>

            {infoInvalid && (
              <p className="mt-4 text-red-500 text-xs">
                {filledPhones.length === 0 || filledEmails.length === 0
                  ? 'Add at least one phone number and one email address.'
                  : 'Please fix the highlighted phone numbers or emails before saving.'}
              </p>
            )}
            {saveError && (
              <p className="mt-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5">
                Could not save: {saveError}
              </p>
            )}
            <SaveBar dirty={infoDirty && !infoInvalid && !saving} saved={infoSaved} onSave={saveInfo} />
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
                <Field label="Google Maps Link" icon={<LinkIcon />}
                  hint="One link is enough. It shows the map on the Contact page and powers the Get Directions button. Leave empty to use the address.">
                  <input type="text" value={info.mapEmbed || ''} onChange={e => sf('mapEmbed', e.target.value)}
                    placeholder="https://www.google.com/maps/place/…" className={inp} />
                </Field>

                {mapPreviewSrc && (
                  <div className="mt-3 border border-gray-200 overflow-hidden">
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 border-b border-gray-100">
                      <span className="text-[#c9a84c]"><MapIcon /></span>
                      <span className="text-gray-500 text-xs font-semibold tracking-wide">Map Preview</span>
                    </div>
                    <iframe src={mapPreviewSrc} title="Map preview" width="100%" height="220"
                      style={{ border: 0, display: 'block' }} loading="lazy" />
                  </div>
                )}
              </div>
            </div>

            {saveError && (
              <p className="mt-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5">
                Could not save: {saveError}
              </p>
            )}
            <SaveBar dirty={infoDirty && !infoInvalid && !saving} saved={infoSaved} onSave={saveInfo} />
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
