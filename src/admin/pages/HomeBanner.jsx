import { useState, useRef } from 'react';
import { useData } from '../context/DataContext';
import { bannerAPI, uploadAPI } from '../../services/api';
import { MdUpload, MdClose, MdImage, MdAdd, MdEdit, MdDelete, MdCheck, MdOutlineWebAsset, MdOutlineGroups, MdOutlineVideocam, MdOutlineMiscellaneousServices } from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import ServicesTab from './ServicesTab';

const inp = "w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 px-4 py-2.5 outline-none focus:border-[#c9a84c] text-sm transition-colors";

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">{label}</label>
      {children}
    </div>
  );
}

/* ─── Image upload zone ─────────────────────────────────────────────────────── */
function UploadZone({ onFile, uploading, uploadErr, currentValue, onRemove }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const handleDrop   = (e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) onFile(f); };
  const handleChange = (e) => { const f = e.target.files[0]; if (f) onFile(f); e.target.value = ''; };

  return (
    <div className="space-y-2">
      <input ref={inputRef} type="file" accept="image/*" onChange={handleChange} className="hidden" />
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center gap-2 border-2 border-dashed cursor-pointer transition-all py-6 px-4
          ${uploading ? 'border-[#c9a84c]/40 bg-[#c9a84c]/5 cursor-wait'
            : drag    ? 'border-[#c9a84c] bg-[#c9a84c]/8'
                      : 'border-gray-200 bg-gray-50 hover:border-[#c9a84c]/60 hover:bg-[#c9a84c]/5'}`}
      >
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${drag ? 'bg-[#c9a84c] text-white' : 'bg-white border border-gray-200 text-[#c9a84c]'}`}>
          {uploading
            ? <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" />
            : <MdUpload className="text-xl" />}
        </div>
        <p className="text-xs text-center">
          {uploading
            ? <span className="text-[#c9a84c] font-semibold">Uploading…</span>
            : <><span className="text-[#c9a84c] font-semibold">{currentValue ? 'Click to replace' : 'Click to upload'}</span><span className="text-gray-500"> or drag & drop</span><br/><span className="text-gray-400">JPG, PNG, WebP, GIF · Max 10 MB</span></>}
        </p>
        {drag && <div className="absolute inset-0 flex items-center justify-center bg-[#c9a84c]/10"><p className="text-[#c9a84c] font-bold text-xs tracking-widest uppercase">Drop to upload</p></div>}
      </div>

      {uploadErr && <p className="text-red-400 text-xs">{uploadErr}</p>}

      {currentValue && (
        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 px-3 py-2.5">
          <img src={currentValue.startsWith('/uploads') ? `https://manchieliteprops.com${currentValue}` : currentValue}
            alt="" className="w-14 h-10 object-cover shrink-0" onError={e => { e.target.style.display='none'; }} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-800 flex items-center gap-1"><MdImage className="text-[#c9a84c]" /> Image set</p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button type="button" onClick={() => inputRef.current?.click()}
              className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 border border-gray-200 transition-all">
              <MdEdit className="text-sm" />
            </button>
            <button type="button" onClick={onRemove}
              className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-200 transition-all">
              <MdClose className="text-sm" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Modal shell ───────────────────────────────────────────────────────────── */
function Modal({ title, onClose, onSave, saveLabel, saveDisabled, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white border border-gray-300 w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-xl sm:rounded-none overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c] shrink-0" />
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 shrink-0">
          <h3 className="font-heading text-base font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 p-1 transition-colors"><MdClose className="text-xl" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        <div className="flex gap-3 px-5 py-4 border-t border-gray-200 shrink-0">
          <button onClick={onSave} disabled={saveDisabled}
            className="flex-1 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase py-3 hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed">
            {saveLabel}
          </button>
          <button onClick={onClose} className="px-5 border border-gray-300 text-gray-500 text-xs font-bold tracking-widest uppercase hover:border-gray-400 hover:text-gray-900 transition-all">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ title, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center">
        <div className="w-14 h-14 bg-red-500/10 flex items-center justify-center text-red-400 mx-auto mb-4"><MdDelete className="text-3xl" /></div>
        <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-400 text-sm mb-6">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onConfirm} className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700 transition-colors">Delete</button>
          <button onClick={onCancel}  className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-400 transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   BANNER TAB
═══════════════════════════════════════════════════════════════════════════════ */
function BannerTab() {
  const { banner, updateBanner, resetBanner } = useData();
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm]      = useState({});
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const bgInputRef = useRef(null);
  const [bgDrag, setBgDrag] = useState(false);

  const isVideo = (src) => /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(src || '') || (src || '').startsWith('data:video/');
  const sf = (k, v) => { setUploadErr(''); setForm(f => ({ ...f, [k]: v })); };

  const openEdit = () => { setForm({ ...banner }); setUploadErr(''); setShowModal(true); };

  const handleBgUpload = async (file) => {
    if (!file) return;
    const valid = ['image/jpeg','image/jpg','image/png','image/gif','image/webp','video/mp4','video/webm','video/ogg','video/quicktime','video/x-msvideo'];
    if (!valid.includes(file.type)) { setUploadErr('Only JPG/PNG/WebP images or MP4/WebM/MOV videos allowed.'); return; }
    setUploading(true); setUploadErr('');
    try { const res = await bannerAPI.upload(file); sf('bgImage', res.data.url); }
    catch (err) { setUploadErr(err.response?.data?.message || 'Upload failed.'); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try { await updateBanner(form); setShowModal(false); }
    catch {}
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-gray-400 text-sm">Hero section at the top of the homepage.</p>
        <div className="flex items-center gap-3">
          <button onClick={async () => { try { await resetBanner(); } catch {} }}
            className="border border-red-400/30 text-red-400/60 hover:text-red-400 hover:border-red-400/60 text-xs font-bold tracking-widest uppercase px-3 py-2 transition-all">
            Reset Defaults
          </button>
          <button onClick={openEdit}
            className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-4 py-2.5 hover:opacity-90 transition-opacity">
            <MdEdit className="text-base" /> Edit Banner
          </button>
        </div>
      </div>

      {/* Preview card */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c]" />
        <div className="relative h-52 overflow-hidden">
          {banner.bgImage
            ? isVideo(banner.bgImage)
              ? <video src={banner.bgImage} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" />
              : <img src={banner.bgImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
            : <div className="absolute inset-0 bg-gray-900 flex items-center justify-center"><p className="text-white/20 text-sm">No background set</p></div>}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a]/90 via-[#0d0d0d]/80 to-[#1a1200]/65" />
          <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 gap-2">
            <p className="text-[#c9a84c] tracking-[0.3em] uppercase text-xs">{banner.badge}</p>
            <h1 className="font-heading text-2xl font-black text-white leading-tight">
              {banner.heading1}{' '}
              <span style={{ background:'linear-gradient(90deg,#f0c040,#c9a84c)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{banner.headingGold}</span>{' '}
              <span className="text-white">{banner.heading2}</span>
            </h1>
            <p className="text-white/60 text-xs max-w-md line-clamp-2">{banner.subtext}</p>
            <div className="flex gap-3 mt-1">
              <span className="bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-bold text-xs uppercase tracking-wider px-4 py-1.5">{banner.cta1Label}</span>
              <span className="border border-[#c9a84c]/70 text-[#c9a84c] font-bold text-xs uppercase tracking-wider px-4 py-1.5">{banner.cta2Label}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 p-5 border-t border-gray-100">
          {[
            { label: 'Badge',    val: banner.badge },
            { label: 'Headline', val: [banner.heading1, banner.headingGold, banner.heading2].filter(Boolean).join(' · ') },
            { label: 'Buttons',  val: [banner.cta1Label, banner.cta2Label].filter(Boolean).join(' / ') },
          ].map(({ label, val }) => (
            <div key={label}>
              <p className="text-gray-400 text-xs tracking-widest uppercase mb-0.5">{label}</p>
              <p className="text-gray-700 text-sm font-medium truncate">{val || <span className="text-gray-300">—</span>}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {showModal && (
        <Modal title="Edit Banner" onClose={() => setShowModal(false)}
          onSave={handleSave} saveLabel={saving ? 'Saving…' : 'Save Changes'} saveDisabled={saving || uploading}>
          <div className="space-y-5">

            <div>
              <p className="text-gray-400 text-xs font-bold tracking-widest uppercase mb-3 pb-2 border-b border-gray-100">Background</p>
              <input ref={bgInputRef} type="file" accept="image/*,video/*"
                onChange={e => { handleBgUpload(e.target.files[0]); e.target.value=''; }} className="hidden" />
              <div
                onClick={() => !uploading && bgInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setBgDrag(true); }}
                onDragLeave={() => setBgDrag(false)}
                onDrop={e => { e.preventDefault(); setBgDrag(false); handleBgUpload(e.dataTransfer.files[0]); }}
                className={`relative flex flex-col items-center justify-center gap-2 border-2 border-dashed cursor-pointer transition-all py-6 px-4
                  ${uploading ? 'border-[#c9a84c]/40 bg-[#c9a84c]/5 cursor-wait'
                    : bgDrag  ? 'border-[#c9a84c] bg-[#c9a84c]/8'
                              : 'border-gray-200 bg-gray-50 hover:border-[#c9a84c]/60 hover:bg-[#c9a84c]/5'}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${bgDrag ? 'bg-[#c9a84c] text-white' : 'bg-white border border-gray-200 text-[#c9a84c]'}`}>
                  {uploading
                    ? <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" />
                    : <MdUpload className="text-xl" />}
                </div>
                <p className="text-xs text-center">
                  {uploading
                    ? <span className="text-[#c9a84c] font-semibold">Uploading…</span>
                    : <><span className="text-[#c9a84c] font-semibold">{form.bgImage ? 'Click to replace' : 'Click to upload'}</span><span className="text-gray-500"> or drag & drop</span><br/><span className="text-gray-400">JPG, PNG, WebP · MP4, WebM, MOV · Max 10 MB</span></>}
                </p>
                {bgDrag && <div className="absolute inset-0 flex items-center justify-center bg-[#c9a84c]/10"><p className="text-[#c9a84c] font-bold text-xs tracking-widest uppercase">Drop to upload</p></div>}
              </div>
              {uploadErr && <p className="text-red-400 text-xs mt-1">{uploadErr}</p>}
              {form.bgImage && (
                <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 px-3 py-2.5 mt-2">
                  {isVideo(form.bgImage)
                    ? <video src={form.bgImage} muted playsInline className="w-14 h-10 object-cover shrink-0" />
                    : <img src={form.bgImage.startsWith('/uploads') ? `https://manchieliteprops.com${form.bgImage}` : form.bgImage}
                        alt="" className="w-14 h-10 object-cover shrink-0" onError={e => { e.target.style.display='none'; }} />}
                  <p className="flex-1 text-xs font-semibold text-gray-800 flex items-center gap-1">{isVideo(form.bgImage) ? <><MdOutlineVideocam className="text-[#c9a84c]" /> Video</> : <><MdImage className="text-[#c9a84c]" /> Image</>} set</p>
                  <button type="button" onClick={() => sf('bgImage', '')}
                    className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-200 transition-all">
                    <MdClose className="text-sm" />
                  </button>
                </div>
              )}
            </div>

            <Field label="Badge Text">
              <input type="text" value={form.badge || ''} onChange={e => sf('badge', e.target.value)}
                placeholder="Channel Partners · Promoters · Real Estate" className={inp} />
            </Field>

            <div>
              <p className="text-gray-400 text-xs font-bold tracking-widest uppercase mb-3 pb-2 border-b border-gray-100">Headline</p>
              <div className="space-y-3">
                <Field label="Line 1 (white)">
                  <input type="text" value={form.heading1 || ''} onChange={e => sf('heading1', e.target.value)} placeholder="Discover Your" className={inp} />
                </Field>
                <Field label="Line 2 (gold)">
                  <input type="text" value={form.headingGold || ''} onChange={e => sf('headingGold', e.target.value)} placeholder="Elite Property" className={inp} />
                </Field>
                <Field label="Line 3 (white)">
                  <input type="text" value={form.heading2 || ''} onChange={e => sf('heading2', e.target.value)} placeholder="in Bangalore" className={inp} />
                </Field>
              </div>
            </div>

            <Field label="Subtext">
              <textarea rows={3} value={form.subtext || ''} onChange={e => sf('subtext', e.target.value)}
                placeholder="Manchi Elite Props connects you with premium..." className={`${inp} resize-none`} />
            </Field>

            <div>
              <p className="text-gray-400 text-xs font-bold tracking-widest uppercase mb-3 pb-2 border-b border-gray-100">CTA Buttons</p>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Button 1">
                  <input type="text" value={form.cta1Label || ''} onChange={e => sf('cta1Label', e.target.value)} placeholder="Explore Projects" className={inp} />
                </Field>
                <Field label="Button 2">
                  <input type="text" value={form.cta2Label || ''} onChange={e => sf('cta2Label', e.target.value)} placeholder="Book Free Consultation" className={inp} />
                </Field>
              </div>
            </div>

          </div>
        </Modal>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   ABOUT US TAB
═══════════════════════════════════════════════════════════════════════════════ */
const ABOUT_EMPTY = {
  aboutLabel: 'Who We Are',
  aboutHeading1: "Bangalore's Most Trusted",
  aboutHeadingGold: 'Real Estate Partner',
  aboutPara1: '', aboutPara2: '',
  aboutBadgeNum: '15+', aboutBadgeText: 'Years of Excellence',
  aboutImg: '', aboutCta1: 'Discover Our Story', aboutCta2: 'Talk to an Expert',
};

function AboutTab() {
  const { settings, updateSettings, addBullet, deleteBullet } = useData();
  const [showModal,       setShowModal]       = useState(false);
  const [form,            setForm]            = useState(ABOUT_EMPTY);
  const [saving,          setSaving]          = useState(false);
  const [uploading,       setUploading]       = useState(false);
  const [uploadErr,       setUploadErr]       = useState('');
  const [showBulletModal, setShowBulletModal] = useState(false);
  const [bulletText,      setBulletText]      = useState('');
  const [savingBullet,    setSavingBullet]    = useState(false);
  const [deleteBulletId,  setDeleteBulletId]  = useState(null);

  const sf = (k, v) => { setUploadErr(''); setForm(f => ({ ...f, [k]: v })); };

  const openEdit = () => {
    const s = settings;
    setForm({
      aboutLabel:       s.aboutLabel       ?? ABOUT_EMPTY.aboutLabel,
      aboutHeading1:    s.aboutHeading1    ?? ABOUT_EMPTY.aboutHeading1,
      aboutHeadingGold: s.aboutHeadingGold ?? ABOUT_EMPTY.aboutHeadingGold,
      aboutPara1:       s.aboutPara1       ?? '',
      aboutPara2:       s.aboutPara2       ?? '',
      aboutBadgeNum:    s.aboutBadgeNum    ?? ABOUT_EMPTY.aboutBadgeNum,
      aboutBadgeText:   s.aboutBadgeText   ?? ABOUT_EMPTY.aboutBadgeText,
      aboutImg:         s.aboutImg         ?? '',
      aboutCta1:        s.aboutCta1        ?? ABOUT_EMPTY.aboutCta1,
      aboutCta2:        s.aboutCta2        ?? ABOUT_EMPTY.aboutCta2,
    });
    setUploadErr('');
    setShowModal(true);
  };

  const handleImgUpload = async (file) => {
    if (!file) return;
    const allowed = ['image/jpeg','image/jpg','image/png','image/webp','image/gif'];
    if (!allowed.includes(file.type)) { setUploadErr('Only JPG, PNG, WebP or GIF allowed.'); return; }
    if (file.size > 5 * 1024 * 1024)  { setUploadErr('Image must be under 5 MB.'); return; }
    setUploading(true); setUploadErr('');
    try { const res = await uploadAPI.upload(file); sf('aboutImg', res.data.url); }
    catch { setUploadErr('Upload failed. Try again.'); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try { await updateSettings(form); setShowModal(false); }
    catch {}
    finally { setSaving(false); }
  };

  const handleAddBullet = async () => {
    if (!bulletText.trim()) return;
    setSavingBullet(true);
    try { await addBullet(bulletText.trim()); setBulletText(''); setShowBulletModal(false); }
    catch {}
    finally { setSavingBullet(false); }
  };

  const handleDeleteBullet = async () => {
    try { await deleteBullet(deleteBulletId); }
    catch {}
    finally { setDeleteBulletId(null); }
  };

  const bullets = settings.aboutBullets || [];

  return (
    <div className="space-y-5">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-gray-400 text-sm">"Who We Are" section on the homepage.</p>
        <button onClick={openEdit}
          className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-4 py-2.5 hover:opacity-90 transition-opacity self-start">
          <MdEdit className="text-base" /> Edit About Us
        </button>
      </div>

      {/* Preview card */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c]" />
        <div className="grid sm:grid-cols-2 gap-6 p-5">
          <div className="relative">
            <img
              src={settings.aboutImg
                ? (settings.aboutImg.startsWith('/uploads') ? `https://manchieliteprops.com${settings.aboutImg}` : settings.aboutImg)
                : 'https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?w=600&q=80'}
              alt="" className="w-full h-44 object-cover" />
            {(settings.aboutBadgeNum || settings.aboutBadgeText) && (
              <div className="absolute bottom-2 right-2 bg-gradient-to-br from-[#f0c040] to-[#a07830] px-3 py-2 shadow-lg">
                <p className="font-heading text-lg font-black text-white leading-none">{settings.aboutBadgeNum}</p>
                <p className="text-white/80 text-xs">{settings.aboutBadgeText}</p>
              </div>
            )}
          </div>
          <div className="flex flex-col justify-center gap-2">
            <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-semibold">{settings.aboutLabel || 'Who We Are'}</p>
            <div>
              <p className="font-heading text-lg font-bold text-gray-900">{settings.aboutHeading1}</p>
              <p className="font-heading text-lg font-bold" style={{ background:'linear-gradient(90deg,#f0c040,#c9a84c)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{settings.aboutHeadingGold}</p>
            </div>
            {settings.aboutPara1 && <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{settings.aboutPara1}</p>}
            <div className="flex gap-3 mt-1 flex-wrap">
              <span className="text-xs font-bold text-[#0d0d0d] bg-gradient-to-r from-[#f0c040] to-[#c9a84c] px-3 py-1">{settings.aboutCta1 || 'Discover Our Story'}</span>
              <span className="text-xs font-bold text-[#c9a84c] border border-[#c9a84c]/40 px-3 py-1">{settings.aboutCta2 || 'Talk to an Expert'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bullet Highlights */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-base font-bold text-gray-900">Bullet Highlights</h3>
            <p className="text-gray-400 text-sm mt-0.5">{bullets.length} items</p>
          </div>
          <button onClick={() => { setBulletText(''); setShowBulletModal(true); }}
            className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-4 py-2.5 hover:opacity-90 transition-opacity whitespace-nowrap">
            <MdAdd className="text-lg" /> Add Bullet
          </button>
        </div>

        {/* Mobile */}
        <div className="sm:hidden space-y-2">
          {bullets.map((b, i) => (
            <div key={b._id || i} className="bg-white border border-gray-200 px-4 py-3 flex items-center gap-3">
              <span className="w-5 h-5 shrink-0 rounded-full bg-[#c9a84c]/15 border border-[#c9a84c]/30 flex items-center justify-center">
                <MdCheck className="w-3 h-3 text-[#c9a84c]" />
              </span>
              <span className="flex-1 text-sm text-gray-700">{b.text}</span>
              <button onClick={() => setDeleteBulletId(b._id || b.id)} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-50 transition-colors">
                <MdDelete className="text-lg" />
              </button>
            </div>
          ))}
          {bullets.length === 0 && <div className="text-center py-10 text-gray-400 bg-white border border-dashed border-gray-200">No bullet highlights yet.</div>}
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block bg-white border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {['#','Highlight Text','Actions'].map(h => (
                  <th key={h} className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bullets.map((b, i) => (
                <tr key={b._id || i} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 text-gray-400 text-xs w-10">{i + 1}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="w-5 h-5 shrink-0 rounded-full bg-[#c9a84c]/15 border border-[#c9a84c]/30 flex items-center justify-center">
                        <MdCheck className="w-3 h-3 text-[#c9a84c]" />
                      </span>
                      <span className="text-gray-800">{b.text}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => setDeleteBulletId(b._id || b.id)}
                      className="text-gray-400 hover:text-red-400 p-1.5 hover:bg-red-500/10 transition-colors">
                      <MdDelete className="text-lg" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {bullets.length === 0 && <div className="text-center py-16 text-gray-400">No bullet highlights yet. Click "Add Bullet" to create one.</div>}
        </div>
      </div>

      {/* Edit About Us Modal */}
      {showModal && (
        <Modal title="Edit About Us" onClose={() => setShowModal(false)}
          onSave={handleSave} saveLabel={saving ? 'Saving…' : 'Save Changes'} saveDisabled={saving || uploading}>
          <div className="space-y-4">

            <div className="grid grid-cols-2 gap-4">
              <Field label="Small Label Above Heading">
                <input type="text" value={form.aboutLabel || ''} onChange={e => sf('aboutLabel', e.target.value)} placeholder="Who We Are" className={inp} />
              </Field>
              <Field label="Main Heading (black text)">
                <input type="text" value={form.aboutHeading1 || ''} onChange={e => sf('aboutHeading1', e.target.value)} placeholder="Bangalore's Most Trusted" className={inp} />
              </Field>
            </div>

            <Field label="Main Heading (gold text)">
              <input type="text" value={form.aboutHeadingGold || ''} onChange={e => sf('aboutHeadingGold', e.target.value)} placeholder="Real Estate Partner" className={inp} />
            </Field>

            <Field label="About Us Description">
              <textarea rows={4} value={form.aboutPara1 || ''} onChange={e => sf('aboutPara1', e.target.value)}
                placeholder="Brief description…" className={`${inp} resize-none`} />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Experience Badge Number">
                <input type="text" value={form.aboutBadgeNum || ''} onChange={e => sf('aboutBadgeNum', e.target.value)} placeholder="15+" className={inp} />
              </Field>
              <Field label="Experience Badge Caption">
                <input type="text" value={form.aboutBadgeText || ''} onChange={e => sf('aboutBadgeText', e.target.value)} placeholder="Years of Excellence" className={inp} />
              </Field>
            </div>
            <Field label="Section Photo">
              <UploadZone onFile={handleImgUpload} uploading={uploading} uploadErr={uploadErr}
                currentValue={form.aboutImg} onRemove={() => sf('aboutImg', '')} />
            </Field>

          </div>
        </Modal>
      )}

      {/* Add Bullet Modal */}
      {showBulletModal && (
        <Modal title="Add Bullet Highlight" onClose={() => setShowBulletModal(false)}
          onSave={handleAddBullet} saveLabel={savingBullet ? 'Adding…' : 'Add Bullet'} saveDisabled={savingBullet || !bulletText.trim()}>
          <div className="space-y-4">
            <Field label="Highlight Text *">
              <input type="text" autoFocus value={bulletText} onChange={e => setBulletText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleAddBullet(); }}
                placeholder="e.g. RERA verified projects — zero legal risk" className={inp} />
            </Field>
            <div className="flex items-center gap-2 bg-[#c9a84c]/8 border border-[#c9a84c]/20 px-4 py-3">
              <span className="w-5 h-5 shrink-0 rounded-full bg-[#c9a84c]/15 border border-[#c9a84c]/30 flex items-center justify-center">
                <MdCheck className="w-3 h-3 text-[#c9a84c]" />
              </span>
              <span className="text-sm text-gray-600">{bulletText || <span className="text-gray-400">Preview will appear here…</span>}</span>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Bullet Confirm */}
      {deleteBulletId && (
        <DeleteModal title="Delete Bullet?" onConfirm={handleDeleteBullet} onCancel={() => setDeleteBulletId(null)} />
      )}

    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════════════════════════════════ */
export default function AdminHomeBanner() {
  const [tab, setTab] = useState('banner');

  const tabs = [
    { id: 'banner',  label: 'Banner',   icon: <MdOutlineWebAsset className="w-4 h-4" /> },
    { id: 'aboutus', label: 'About Us', icon: <MdOutlineGroups className="w-4 h-4" /> },
    { id: 'services', label: 'Services', icon: <MdOutlineMiscellaneousServices className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h2 className="font-heading text-xl font-bold text-gray-900">Homepage Content</h2>
        <p className="text-gray-400 text-sm mt-0.5">Manage the hero banner, About Us and Services sections.</p>
      </div>

      <div className="flex border-b border-gray-200">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-bold tracking-widest uppercase border-b-2 transition-all -mb-px ${
              tab === t.id ? 'border-[#c9a84c] text-[#c9a84c]' : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {tab === 'banner'  && <BannerTab />}
      {tab === 'aboutus' && <AboutTab />}
      {tab === 'services' && <ServicesTab />}
    </div>
  );
}
