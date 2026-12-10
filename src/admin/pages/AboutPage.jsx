import { useRef, useState } from 'react';
import { useData } from '../context/DataContext';
import { uploadAPI } from '../../services/api';
import { ABOUT_ICONS, getAboutIcon } from '../../utils/aboutIcons';
import {
  MdAdd, MdEdit, MdDelete, MdClose, MdUpload, MdImage, MdArrowUpward, MdArrowDownward,
  MdRefresh, MdOutlineInfo, MdOutlineThumbUp,
  MdOutlineGroups, MdErrorOutline, MdOpenInNew, MdOutlineLocationOn,
} from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

const inp = 'w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 px-4 py-2.5 outline-none focus:border-[#c9a84c] text-sm transition-colors';

/* ─── Small shared pieces ───────────────────────────────────────────────────── */
function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

function Modal({ title, onClose, onSave, saveLabel, saveDisabled, error, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white border border-gray-300 w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-xl sm:rounded-none overflow-hidden"
        onClick={e => e.stopPropagation()}>
        <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c] shrink-0" />
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 shrink-0">
          <h3 className="font-heading text-base font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 p-1 transition-colors"><MdClose className="text-xl" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {error && (
          <p className="px-5 pb-2 text-xs text-red-500 flex items-center gap-1.5"><MdErrorOutline className="w-4 h-4" />{error}</p>
        )}
        <div className="flex gap-3 px-5 py-4 border-t border-gray-200 shrink-0">
          <button onClick={onSave} disabled={saveDisabled}
            className="flex-1 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase py-3 hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed">
            {saveLabel}
          </button>
          <button onClick={onClose}
            className="px-5 border border-gray-300 text-gray-500 text-xs font-bold tracking-widest uppercase hover:border-gray-400 hover:text-gray-900 transition-all">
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
          <button onClick={onCancel} className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-400 transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* Image upload — click or drag & drop, shows preview with replace/remove */
function ImageInput({ value, onChange }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err,  setErr]  = useState('');
  const [drag, setDrag] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) { setErr('Only JPG, PNG, WebP or GIF allowed.'); return; }
    if (file.size > 10 * 1024 * 1024) { setErr('Image must be under 10 MB.'); return; }
    setBusy(true); setErr('');
    try { const res = await uploadAPI.upload(file); onChange(res.data.url); }
    catch (e) { setErr(e.response?.data?.message || 'Upload failed. Please try again.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-2">
      <input ref={ref} type="file" accept="image/*" className="hidden"
        onChange={e => { upload(e.target.files?.[0]); e.target.value = ''; }} />
      {value ? (
        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 px-3 py-2.5">
          <img src={value} alt="" className="w-16 h-11 object-cover shrink-0" onError={e => { e.target.style.display = 'none'; }} />
          <p className="flex-1 text-xs font-semibold text-gray-800 flex items-center gap-1">
            {busy ? <AiOutlineLoading3Quarters className="animate-spin text-[#c9a84c]" /> : <MdImage className="text-[#c9a84c]" />}
            {busy ? 'Uploading…' : 'Image set'}
          </p>
          <button type="button" title="Replace" onClick={() => ref.current?.click()}
            className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 border border-gray-200 transition-all">
            <MdEdit className="text-sm" />
          </button>
          <button type="button" title="Remove" onClick={() => onChange('')}
            className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-200 transition-all">
            <MdClose className="text-sm" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => !busy && ref.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files?.[0]); }}
          className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed cursor-pointer transition-all py-6 px-4
            ${busy ? 'border-[#c9a84c]/40 bg-[#c9a84c]/5 cursor-wait'
              : drag ? 'border-[#c9a84c] bg-[#c9a84c]/10'
              : 'border-gray-200 bg-gray-50 hover:border-[#c9a84c]/60 hover:bg-[#c9a84c]/5'}`}>
          <div className="w-10 h-10 rounded-full bg-white border border-gray-200 text-[#c9a84c] flex items-center justify-center">
            {busy ? <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" /> : <MdUpload className="text-xl" />}
          </div>
          <p className="text-xs text-center">
            {busy ? <span className="text-[#c9a84c] font-semibold">Uploading…</span>
              : <><span className="text-[#c9a84c] font-semibold">Click to upload</span><span className="text-gray-500"> or drag & drop</span><br /><span className="text-gray-400">JPG, PNG, WebP, GIF · Max 10 MB</span></>}
          </p>
        </div>
      )}
      {err && <p className="text-red-400 text-xs">{err}</p>}
    </div>
  );
}

/* Icon picker — grid of the shared About icons */
function IconPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
      {Object.entries(ABOUT_ICONS).map(([key, { label, Icon }]) => (
        <button key={key} type="button" title={label} onClick={() => onChange(key)}
          className={`aspect-square flex items-center justify-center border transition-all ${
            value === key ? 'border-[#c9a84c] bg-[#c9a84c]/15 text-[#c9a84c]' : 'border-gray-200 text-gray-500 hover:border-[#c9a84c]/60 hover:text-[#c9a84c]'
          }`}>
          <Icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  );
}

/* Renders one form input from a field definition */
function FieldInput({ f, value, onChange }) {
  if (f.type === 'textarea') return <textarea rows={f.rows || 3} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={f.placeholder} className={`${inp} resize-none`} />;
  if (f.type === 'image')    return <ImageInput value={value} onChange={onChange} />;
  if (f.type === 'icon')     return <IconPicker value={value} onChange={onChange} />;
  return <input type="text" value={value || ''} onChange={e => onChange(e.target.value)} placeholder={f.placeholder} className={inp} />;
}

function FormGrid({ fields, form, setField }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {fields.map(f => (
        <div key={f.key} className={f.half ? 'col-span-2 sm:col-span-1' : 'col-span-2'}>
          <Field label={`${f.label}${f.required ? ' *' : ''}`} hint={f.hint}>
            <FieldInput f={f} value={form[f.key]} onChange={v => setField(f.key, v)} />
          </Field>
        </div>
      ))}
    </div>
  );
}

const errMsg = (e) => e?.response?.data?.message || 'Could not save. Please try again.';

/* ═══ Text section: preview rows + Edit modal ═══════════════════════════════ */
/* Visual preview of the Our Story block, laid out like the public page */
function StoryPreview({ a }) {
  const paras = (a.storyText || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  return (
    <div className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 items-start">
      <div className="relative">
        {a.storyImage ? (
          <img src={a.storyImage} alt="" className="w-full h-64 object-cover border border-gray-200" />
        ) : (
          <div className="w-full h-64 bg-gray-50 border border-dashed border-gray-300 flex flex-col items-center justify-center gap-2 text-gray-400">
            <MdImage className="w-8 h-8" />
            <span className="text-xs">No image yet</span>
          </div>
        )}
        {(a.storyBadgeValue || a.storyBadgeText) && (
          <div className="absolute -bottom-4 right-4 bg-[#0d0d0d] border border-[#c9a84c]/40 px-4 py-3 shadow-lg">
            <p className="font-heading text-lg font-bold text-[#c9a84c] leading-none">{a.storyBadgeValue}</p>
            <p className="text-white/60 text-[11px] mt-1">{a.storyBadgeText}</p>
          </div>
        )}
      </div>

      <div className="pt-2 md:pt-0">
        <p className="text-[#c9a84c] text-[11px] tracking-[0.3em] uppercase font-semibold mb-2">{a.storyLabel || 'Small label'}</p>
        <h4 className="font-heading text-2xl font-bold text-gray-900 leading-tight mb-3">
          {a.storyTitle || 'Heading'} <span className="text-[#c9a84c]">{a.storyTitleGold}</span>
        </h4>
        <div className="w-10 h-0.5 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] mb-4" />
        {paras.length ? (
          <div className="space-y-3">
            {paras.map((p, i) => <p key={i} className="text-gray-500 text-sm leading-relaxed">{p}</p>)}
          </div>
        ) : (
          <p className="text-gray-300 text-sm">No story text yet.</p>
        )}
      </div>
    </div>
  );
}

function TextSection({ title, description, fields, preview }) {
  const { aboutPage, updateAboutPage } = useData();
  const a = aboutPage || {};
  const [open,   setOpen]   = useState(false);
  const [form,   setForm]   = useState({});
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const openEdit = () => {
    setForm(Object.fromEntries(fields.map(f => [f.key, a[f.key] ?? ''])));
    setError(''); setOpen(true);
  };

  const save = async () => {
    setSaving(true); setError('');
    try { await updateAboutPage(form); setOpen(false); }
    catch (e) { setError(errMsg(e)); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-base font-bold text-gray-900">{title}</h3>
          <p className="text-gray-400 text-sm mt-0.5">{description}</p>
        </div>
        <button onClick={openEdit}
          className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-4 py-2.5 hover:opacity-90 transition-opacity self-start whitespace-nowrap">
          <MdEdit className="text-base" /> Edit {title}
        </button>
      </div>

      {preview ? (
        <div className="border border-gray-200 bg-[#fbfaf7] p-5 sm:p-6 pb-8">
          <p className="text-gray-400 text-[11px] font-bold tracking-widest uppercase mb-4">Preview</p>
          {preview(a)}
        </div>
      ) : (
      <div className="bg-white border border-gray-200 divide-y divide-gray-100">
        {fields.map(f => (
          <div key={f.key} className="grid sm:grid-cols-[200px_1fr] gap-1 sm:gap-4 px-5 py-3.5">
            <p className="text-gray-400 text-xs tracking-widest uppercase pt-0.5">{f.label}</p>
            {f.type === 'image' ? (
              a[f.key] ? <img src={a[f.key]} alt="" className="w-32 h-20 object-cover border border-gray-200" />
                       : <span className="text-gray-300 text-sm">No image</span>
            ) : (
              <p className="text-gray-800 text-sm whitespace-pre-line line-clamp-4">{a[f.key] || <span className="text-gray-300">—</span>}</p>
            )}
          </div>
        ))}
      </div>
      )}

      {open && (
        <Modal title={`Edit ${title}`} onClose={() => setOpen(false)} onSave={save}
          saveLabel={saving ? 'Saving…' : 'Save Changes'} saveDisabled={saving} error={error}>
          <FormGrid fields={fields} form={form} setField={(k, v) => setForm(s => ({ ...s, [k]: v }))} />
        </Modal>
      )}
    </div>
  );
}

/* ═══ List section: table + Add/Edit modal + reorder + delete ═══════════════ */
function ListSection({ listKey, title, singular, description, fields, columns }) {
  const { aboutPage, updateAboutPage } = useData();
  const items = aboutPage?.[listKey] || [];

  const blank = () => Object.fromEntries(fields.map(f => [f.key, f.type === 'icon' ? 'verified' : '']));

  const [editIndex, setEditIndex] = useState(null);   // null = closed, -1 = new
  const [form,      setForm]      = useState(blank);
  const [deleteIdx, setDeleteIdx] = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');

  const saveList = (next) => updateAboutPage({ [listKey]: next });

  const openAdd  = () => { setForm(blank()); setEditIndex(-1); setError(''); };
  const openEdit = (i) => { setForm({ ...blank(), ...items[i] }); setEditIndex(i); setError(''); };

  const missing = fields.filter(f => f.required && !String(form[f.key] || '').trim());

  const save = async () => {
    if (missing.length) { setError(`Please fill: ${missing.map(f => f.label).join(', ')}`); return; }
    setSaving(true); setError('');
    try {
      const next = editIndex === -1 ? [...items, form] : items.map((it, i) => (i === editIndex ? form : it));
      await saveList(next);
      setEditIndex(null);
    } catch (e) { setError(errMsg(e)); }
    finally { setSaving(false); }
  };

  const move = async (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    try { await saveList(next); } catch { /* list stays as it was */ }
  };

  const remove = async () => {
    try { await saveList(items.filter((_, i) => i !== deleteIdx)); }
    finally { setDeleteIdx(null); }
  };

  const renderCell = (col, item) => {
    const v = item[col.key];
    if (col.type === 'icon') { const Icon = getAboutIcon(v); return <span className="w-9 h-9 border border-[#c9a84c]/30 text-[#c9a84c] flex items-center justify-center"><Icon className="w-5 h-5" /></span>; }
    if (col.type === 'image') return v ? <img src={v} alt="" className="w-11 h-11 object-cover" /> : <span className="w-11 h-11 bg-gray-100 flex items-center justify-center"><MdImage className="text-gray-400 text-xl" /></span>;
    return <span className={col.strong ? 'text-gray-900 font-medium' : 'text-gray-500'}>{v || '—'}</span>;
  };

  const actionBtns = (i) => (
    <div className="flex items-center gap-1">
      <button onClick={() => move(i, -1)} disabled={i === 0} title="Move up"
        className="p-1.5 text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400">
        <MdArrowUpward className="text-base" />
      </button>
      <button onClick={() => move(i, 1)} disabled={i === items.length - 1} title="Move down"
        className="p-1.5 text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-400">
        <MdArrowDownward className="text-base" />
      </button>
      <button onClick={() => openEdit(i)} title="Edit" className="p-1.5 text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors">
        <MdEdit className="text-lg" />
      </button>
      <button onClick={() => setDeleteIdx(i)} title="Delete" className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
        <MdDelete className="text-lg" />
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-base font-bold text-gray-900">{title}</h3>
          <p className="text-gray-400 text-sm mt-0.5">{description} · {items.length} {items.length === 1 ? 'item' : 'items'}</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-4 py-2.5 hover:opacity-90 transition-opacity self-start whitespace-nowrap">
          <MdAdd className="text-lg" /> Add {singular}
        </button>
      </div>

      {/* Mobile cards */}
      <div className="sm:hidden space-y-3">
        {items.map((item, i) => (
          <div key={item._id || i} className="bg-white border border-gray-200 p-4">
            <div className="flex items-start gap-3 mb-3">
              {columns.filter(c => c.type === 'icon' || c.type === 'image').map(c => <div key={c.key}>{renderCell(c, item)}</div>)}
              <div className="flex-1 min-w-0 space-y-0.5">
                {columns.filter(c => !c.type).map(c => (
                  <p key={c.key} className={`text-sm ${c.strong ? 'text-gray-900 font-semibold' : 'text-gray-500'} line-clamp-2`}>{item[c.key]}</p>
                ))}
              </div>
            </div>
            <div className="flex justify-end">{actionBtns(i)}</div>
          </div>
        ))}
        {items.length === 0 && <div className="text-center py-12 text-gray-400 bg-white border border-dashed border-gray-200">Nothing added yet.</div>}
      </div>

      {/* Desktop table */}
      <div className="hidden sm:block bg-white border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest w-12">#</th>
                {columns.map(c => (
                  <th key={c.key} className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest whitespace-nowrap">{c.label}</th>
                ))}
                <th className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item, i) => (
                <tr key={item._id || i} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 text-gray-400 text-xs">{i + 1}</td>
                  {columns.map(c => (
                    <td key={c.key} className={`px-5 py-4 ${c.wide ? 'max-w-[360px]' : ''}`}>
                      <div className={c.wide ? 'line-clamp-2' : ''}>{renderCell(c, item)}</div>
                    </td>
                  ))}
                  <td className="px-5 py-4">{actionBtns(i)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && <div className="text-center py-14 text-gray-400">Nothing added yet. Click "Add {singular}" to create one.</div>}
        </div>
      </div>

      {editIndex !== null && (
        <Modal title={editIndex === -1 ? `Add ${singular}` : `Edit ${singular}`} onClose={() => setEditIndex(null)} onSave={save}
          saveLabel={saving ? 'Saving…' : editIndex === -1 ? `Add ${singular}` : 'Save Changes'} saveDisabled={saving} error={error}>
          <FormGrid fields={fields} form={form} setField={(k, v) => setForm(s => ({ ...s, [k]: v }))} />
        </Modal>
      )}

      {deleteIdx !== null && (
        <DeleteModal title={`Delete ${singular}?`} onConfirm={remove} onCancel={() => setDeleteIdx(null)} />
      )}
    </div>
  );
}

/* ═══ Section definitions ════════════════════════════════════════════════════ */
const ICON  = { key: 'icon',  label: 'Icon',        type: 'icon' };
const TITLE = { key: 'title', label: 'Title',       required: true, placeholder: 'e.g. RERA Verified Projects' };
const DESC  = { key: 'desc',  label: 'Description', type: 'textarea', placeholder: 'Short description…' };

const TABS = [
  {
    id: 'story', label: 'Our Story', hint: 'Image, text and badge', icon: MdOutlineInfo,
    render: () => (
      <TextSection title="Our Story" description="Image and text block below the page banner."
        preview={(a) => <StoryPreview a={a} />}
        fields={[
          { key: 'storyLabel',      label: 'Small Label',    half: true, placeholder: 'Our Journey' },
          { key: 'storyTitle',      label: 'Heading (dark)', half: true, placeholder: '15 Years of' },
          { key: 'storyTitleGold',  label: 'Heading (gold)', placeholder: 'Excellence' },
          { key: 'storyText',       label: 'Story Text',     type: 'textarea', rows: 7, hint: 'Leave an empty line between paragraphs.' },
          { key: 'storyImage',      label: 'Story Image',    type: 'image' },
          { key: 'storyBadgeValue', label: 'Badge Value',    half: true, placeholder: '₹500Cr+' },
          { key: 'storyBadgeText',  label: 'Badge Caption',  half: true, placeholder: 'In Successful Transactions' },
        ]} />
    ),
  },
  {
    id: 'whyUs', label: 'Why Choose Us', icon: MdOutlineThumbUp,
    render: () => (
      <ListSection listKey="whyUs" title="Why Choose Us" singular="Reason" description="Feature cards with an icon."
        fields={[TITLE, DESC, ICON]}
        columns={[{ key: 'icon', label: 'Icon', type: 'icon' }, { key: 'title', label: 'Title', strong: true }, { key: 'desc', label: 'Description', wide: true }]} />
    ),
  },
  {
    id: 'team', label: 'Team', icon: MdOutlineGroups,
    render: () => (
      <ListSection listKey="team" title="Meet Our Team" singular="Team Member" description="People shown on the About page."
        fields={[
          { key: 'name', label: 'Name', required: true, half: true, placeholder: 'Full name' },
          { key: 'role', label: 'Role', half: true, placeholder: 'e.g. Head of Sales' },
          { key: 'bio',  label: 'Short Bio', type: 'textarea', hint: 'Shown when visitors hover over the photo.' },
          { key: 'img',  label: 'Photo', type: 'image' },
        ]}
        columns={[{ key: 'img', label: 'Photo', type: 'image' }, { key: 'name', label: 'Name', strong: true }, { key: 'role', label: 'Role' }, { key: 'bio', label: 'Bio', wide: true }]} />
    ),
  },
  {
    id: 'locations', label: 'Areas We Serve', icon: MdOutlineLocationOn,
    render: () => (
      <ListSection listKey="locations" title="Areas We Serve" singular="Area" description="Locations shown in the Our Coverage section."
        fields={[
          { key: 'area', label: 'Area Name', required: true, half: true, placeholder: 'e.g. Whitefield' },
          { key: 'type', label: 'Tag', half: true, placeholder: 'e.g. IT Corridor' },
        ]}
        columns={[{ key: 'area', label: 'Area', strong: true }, { key: 'type', label: 'Tag' }]} />
    ),
  },
];

/* ═══ Page ═══════════════════════════════════════════════════════════════════ */
/* Short line under each menu item: shows how many entries a list has */
const LIST_KEYS = { whyUs: 'whyUs', team: 'team', locations: 'locations' };

export default function AdminAboutPage() {
  const { aboutPage, resetAboutPage, reloadAboutPage } = useData();
  const [tab, setTab] = useState('story');
  const [retrying, setRetrying] = useState(false);
  const [retryFailed, setRetryFailed] = useState(false);

  const retry = async () => {
    setRetrying(true); setRetryFailed(false);
    try { await reloadAboutPage(); } catch { setRetryFailed(true); }
    finally { setRetrying(false); }
  };

  const menuHint = (t) => {
    if (t.hint) return t.hint;
    const key = LIST_KEYS[t.id];
    if (key) { const n = aboutPage?.[key]?.length || 0; return `${n} ${n === 1 ? 'item' : 'items'}`; }
    return 'Heading, text and image';
  };
  const [confirmReset, setConfirmReset] = useState(false);
  const active = TABS.find(t => t.id === tab) || TABS[0];

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-gray-200 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 bg-[#c9a84c]/10 text-[#c9a84c] flex items-center justify-center shrink-0">
            <MdOutlineInfo className="w-5 h-5" />
          </span>
          <div>
            <p className="font-heading font-bold text-gray-900">About Page Content</p>
            <p className="text-gray-400 text-sm">Pick a section on the left. Changes go live on the website as soon as you save.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a href="/about" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 border border-gray-300 text-gray-600 hover:text-[#c9a84c] hover:border-[#c9a84c]/60 text-xs font-bold tracking-widest uppercase px-3 py-2 transition-all">
            <MdOpenInNew className="text-sm" /> View Page
          </a>
          {aboutPage && (
            <button onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 border border-gray-300 text-gray-500 hover:text-red-500 hover:border-red-300 text-xs font-bold tracking-widest uppercase px-3 py-2 transition-all">
              <MdRefresh className="text-sm" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Content could not be loaded — show a clear message instead of empty forms */}
      {!aboutPage ? (
        <div className="bg-white border border-gray-200 px-6 py-16 text-center">
          <div className="w-14 h-14 mx-auto mb-4 bg-red-50 text-red-400 flex items-center justify-center">
            <MdErrorOutline className="w-7 h-7" />
          </div>
          <p className="font-heading text-lg font-bold text-gray-900 mb-1">About page content could not be loaded</p>
          <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
            The server did not return the About page data. If you just updated the site, restart the backend, then try again.
          </p>
          <button onClick={retry} disabled={retrying}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-6 py-3 hover:opacity-90 transition-opacity disabled:opacity-60">
            {retrying ? <AiOutlineLoading3Quarters className="animate-spin" /> : <MdRefresh className="text-base" />}
            {retrying ? 'Trying…' : 'Try Again'}
          </button>
          {retryFailed && <p className="text-red-500 text-xs mt-3">Still not available. Check that the backend is running.</p>}
        </div>
      ) : (
      <>

      <div className="flex flex-col lg:flex-row gap-6 items-start">

        {/* Section menu — dropdown on mobile, side list on desktop */}
        <div className="w-full lg:hidden">
          <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">Section</label>
          <select value={tab} onChange={e => setTab(e.target.value)} className={inp}>
            {TABS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>

        <nav className="hidden lg:block w-60 shrink-0 bg-white border border-gray-200 sticky top-0">
          <p className="px-4 pt-4 pb-2 text-gray-400 text-[11px] font-bold tracking-widest uppercase">Page Sections</p>
          <ul className="pb-2">
            {TABS.map(t => {
              const Icon = t.icon;
              const on = tab === t.id;
              return (
                <li key={t.id}>
                  <button onClick={() => setTab(t.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left border-l-2 transition-colors ${
                      on ? 'border-[#c9a84c] bg-[#c9a84c]/10' : 'border-transparent hover:bg-gray-50'
                    }`}>
                    <span className={`w-8 h-8 shrink-0 flex items-center justify-center border ${
                      on ? 'border-[#c9a84c]/50 text-[#c9a84c] bg-white' : 'border-gray-200 text-gray-400'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-sm font-semibold truncate ${on ? 'text-[#a07830]' : 'text-gray-700'}`}>{t.label}</span>
                      <span className="block text-xs text-gray-400 truncate">{menuHint(t)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Selected section */}
        <div key={active.id} className="flex-1 min-w-0 w-full bg-white border border-gray-200">
          <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c]" />
          <div className="p-5 sm:p-6">{active.render()}</div>
        </div>
      </div>
      </>
      )}

      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 bg-red-500/10 flex items-center justify-center text-red-400 mx-auto mb-4"><MdRefresh className="text-3xl" /></div>
            <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">Reset About page?</h3>
            <p className="text-gray-400 text-sm mb-6">All sections go back to the original default content. Your edits will be lost.</p>
            <div className="flex gap-3">
              <button onClick={async () => { try { await resetAboutPage(); } finally { setConfirmReset(false); } }}
                className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700 transition-colors">Reset</button>
              <button onClick={() => setConfirmReset(false)}
                className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-400 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
