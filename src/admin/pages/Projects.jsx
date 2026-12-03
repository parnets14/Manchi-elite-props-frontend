import { useState, useRef } from 'react';
import { useData } from '../context/DataContext';
import { uploadAPI } from '../../services/api';
import { getMapEmbedSrc } from '../../utils/contactUtils';
import {
  MdUpload, MdClose, MdImage, MdAdd, MdEdit, MdDelete, MdErrorOutline, MdStar,
} from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

// ── Drag-and-drop upload zone ─────────────────────────────────────────────────
function UploadZone({ onFile, uploading, uploadErr, currentValue, onRemove }) {
  const inputRef        = useRef(null);
  const [drag, setDrag] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault(); setDrag(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };
  const handleChange = (e) => {
    const file = e.target.files[0];
    if (file) onFile(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      {/* Zone — only when no image is set */}
      {!currentValue && (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-sm cursor-pointer transition-all duration-200 py-7 px-4
            ${uploading ? 'border-[#c9a84c]/40 bg-[#c9a84c]/5 cursor-wait'
              : drag    ? 'border-[#c9a84c] bg-[#c9a84c]/8'
                        : 'border-gray-200 bg-gray-50 hover:border-[#c9a84c]/60 hover:bg-[#c9a84c]/5'}`}
        >
          <input ref={inputRef} type="file" accept="image/*" onChange={handleChange} className="hidden" />
          <div className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${drag ? 'bg-[#c9a84c] text-white' : 'bg-white border border-gray-200 text-[#c9a84c]'}`}>
            {uploading
              ? <AiOutlineLoading3Quarters className="w-5 h-5 animate-spin" />
              : <MdUpload className="text-2xl" />}
          </div>
          <div className="text-center">
            {uploading
              ? <p className="text-[#c9a84c] text-xs font-semibold">Uploading…</p>
              : <>
                  <p className="text-gray-600 text-xs font-semibold"><span className="text-[#c9a84c]">Click to upload</span> or drag & drop</p>
                  <p className="text-gray-400 text-xs mt-0.5">JPG, PNG, WebP, GIF · Max 10 MB</p>
                </>}
          </div>
          {drag && <div className="absolute inset-0 flex items-center justify-center bg-[#c9a84c]/10 rounded-sm"><p className="text-[#c9a84c] font-bold text-xs tracking-widest uppercase">Drop to upload</p></div>}
        </div>
      )}

      {/* Error */}
      {uploadErr && (
        <p className="text-red-400 text-xs flex items-center gap-1.5">
          <MdErrorOutline className="w-3.5 h-3.5 shrink-0" />
          {uploadErr}
        </p>
      )}

      {/* Preview card — shown for any image (upload path or external URL) */}
      {currentValue && (
        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 px-3 py-2.5">
          <img src={currentValue} alt=""
            className="w-16 h-11 object-cover border border-gray-200 shrink-0"
            onError={e => { e.target.style.display = 'none'; }} />
          <div className="flex-1 min-w-0">
            <p className="text-gray-900 text-xs font-semibold flex items-center gap-1">
              <MdImage className="text-[#c9a84c]" />
              {currentValue.startsWith('/uploads/') ? 'Image uploaded' : 'Image set'}
            </p>
            <p className="text-gray-400 text-xs truncate mt-0.5">{currentValue}</p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button type="button" onClick={() => inputRef.current?.click()} title="Replace"
              className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 border border-gray-200 transition-all">
              <MdEdit className="text-sm" />
            </button>
            <button type="button" onClick={onRemove} title="Remove"
              className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-200 transition-all">
              <MdClose className="text-sm" />
            </button>
          </div>
          {/* Hidden input for Replace */}
          <input ref={inputRef} type="file" accept="image/*" onChange={handleChange} className="hidden" />
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

const statusStyle = {
  'Ongoing':       'bg-[#c9a84c]/15 text-[#c9a84c] border border-[#c9a84c]/30',
  'New Launch':    'bg-blue-500/15 text-blue-500 border border-blue-500/30',
  'Ready to Move': 'bg-green-500/15 text-green-600 border border-green-500/30',
  'Upcoming':      'bg-purple-500/15 text-purple-600 border border-purple-500/30',
  'Available':     'bg-purple-500/15 text-purple-500 border border-purple-500/30',
};

const CAT_MAP = {
  Residential: 'apartment',
  Apartment:   'apartment',
  Villa:       'villa',
  Commercial:  'commercial',
  Plot:        'plot',
};

const TYPE_OPTIONS   = ['Residential', 'Apartment', 'Villa', 'Commercial', 'Plot'];
const STATUS_OPTIONS = ['Ongoing', 'New Launch', 'Ready to Move', 'Available', 'Upcoming'];
const ZONE_OPTIONS   = ['East', 'North', 'South', 'Central', 'West'];

const EMPTY = {
  name: '', type: 'Residential', category: 'apartment',
  location: '', zone: '', mapLink: '', price: '', area: '', bedrooms: '',
  status: 'Ongoing', featured: false, img: '', desc: '',
  rera: '', possession: '', units: '', totalArea: '', pricePerSqft: '',
  highlightsText: '', configs: [],
  developer: '', about: '', whyText: '', amenitiesText: '', nearbyText: '',
  gallery: [], floorPlans: [], video: '', tag: '', brochure: '', builderLogo: '',
};

function Modal({ title, onClose, onSave, saveLabel, saveDisabled, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}>
      <div className="bg-white border border-gray-300 w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-xl sm:rounded-none overflow-hidden"
        onClick={e => e.stopPropagation()}>
        <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c] shrink-0" />
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 shrink-0">
          <h3 className="font-heading text-base font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors p-1">
            <MdClose className="text-xl" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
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

function DeleteModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center rounded-sm">
        <div className="w-14 h-14 bg-red-500/10 flex items-center justify-center text-red-400 mx-auto mb-4">
          <MdDelete className="text-3xl" />
        </div>
        <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">Delete Project?</h3>
        <p className="text-gray-400 text-sm mb-6">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onConfirm} className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700 transition-colors">Delete</button>
          <button onClick={onCancel}  className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-400 transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inp = "w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 px-4 py-2.5 outline-none focus:border-[#c9a84c] text-sm transition-colors";
const sel = "w-full bg-gray-50 border border-gray-300 text-gray-900 px-4 py-2.5 outline-none focus:border-[#c9a84c] text-sm transition-colors";

export default function AdminProjects() {
  const { projects, addProject, updateProject, deleteProject } = useData();
  const [showModal,  setShowModal]  = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [form,       setForm]       = useState(EMPTY);
  const [deleteId,   setDeleteId]   = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [uploading,  setUploading]  = useState(false);
  const [uploadErr,  setUploadErr]  = useState('');
  const [saving,     setSaving]     = useState(false);

  const [filterZone, setFilterZone] = useState('all');

  const byZone = filterZone === 'all'
    ? projects
    : projects.filter(p => (filterZone === 'none' ? !p.zone : p.zone === filterZone));

  const filtered = filterType === 'all'
    ? byZone
    : byZone.filter(p => {
        const cat  = (p.category || '').toLowerCase();
        const type = (p.type     || '').toLowerCase();
        if (filterType === 'residential') return type === 'residential' && cat !== 'villa';
        if (filterType === 'apartment')   return cat === 'apartment'   || type === 'apartment';
        if (filterType === 'villa')       return cat === 'villa'       || type === 'villa';
        if (filterType === 'commercial')  return cat === 'commercial'  || type === 'commercial';
        if (filterType === 'plot')        return cat === 'plot'        || type === 'plot';
        return false;
      });

  const sf = (k, v) => { setUploadErr(''); setForm(f => ({ ...f, [k]: v })); };

  const openAdd  = () => { setForm(EMPTY);    setEditItem(null); setUploadErr(''); setShowModal(true); };
  const openEdit = (p) => {
    setForm({
      ...EMPTY, ...p,
      highlightsText: (p.highlights || []).join(', '),
      configs: (p.configs || []).map(({ bhk = '', price = '', size = '', bathrooms = '', balconies = '', img = '' }) => ({ bhk, price, size, bathrooms, balconies, img })),
      whyText:       (p.whyConsider || []).join('\n'),
      amenitiesText: (p.amenities || []).join(', '),
      nearbyText:    (p.nearby || []).map(n => (n.distance ? `${n.place} - ${n.distance}` : n.place)).join('\n'),
      gallery:       p.gallery || [],
      floorPlans:    (p.floorPlans || []).map(({ title = '', img = '' }) => ({ title, img })),
    });
    setEditItem(p.id); setUploadErr(''); setShowModal(true);
  };

  const setConfig = (i, k, v) =>
    setForm(f => ({ ...f, configs: f.configs.map((c, idx) => (idx === i ? { ...c, [k]: v } : c)) }));
  const addConfig    = () => setForm(f => ({ ...f, configs: [...f.configs, { bhk: '', price: '', size: '', bathrooms: '', balconies: '', img: '' }] }));
  const removeConfig = (i) => setForm(f => ({ ...f, configs: f.configs.filter((_, idx) => idx !== i) }));

  const handleImageUpload = async (file) => {
    const valid = ['image/jpeg','image/jpg','image/png','image/gif','image/webp','image/bmp','image/svg+xml'];
    if (!valid.includes(file.type)) { setUploadErr('Only image files (JPG, PNG, WebP, GIF) are supported.'); return; }
    setUploading(true); setUploadErr('');
    try {
      const res = await uploadAPI.upload(file);
      sf('img', res.data.url);
    } catch (err) {
      setUploadErr(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally { setUploading(false); }
  };

  // Upload one or more files and pass each resulting URL to onUrl
  const [mediaBusy, setMediaBusy] = useState('');
  const [mediaErr,  setMediaErr]  = useState('');
  const uploadMany = async (files, kind, onUrl) => {
    const list = [...files];
    if (!list.length) return;
    const okType = kind === 'video' ? /^video\// : kind === 'pdf' ? /^application\/pdf$/ : /^image\//;
    if (list.some(f => !okType.test(f.type))) {
      setMediaErr(kind === 'video' ? 'Please choose a video file (MP4, WebM, MOV).' : kind === 'pdf' ? 'Please choose a PDF file.' : 'Please choose image files only.');
      return;
    }
    setMediaBusy(kind); setMediaErr('');
    try {
      for (const file of list) {
        const res = await uploadAPI.upload(file);
        onUrl(res.data.url);
      }
    } catch (err) {
      setMediaErr(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally { setMediaBusy(''); }
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.location.trim() || !form.price.trim()) return;
    setSaving(true);
    try {
      const { highlightsText, whyText, amenitiesText, nearbyText, ...rest } = form;
      const lines = (s) => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
      const data = {
        ...rest,
        whyConsider: lines(whyText),
        amenities:   (amenitiesText || '').split(',').map(s => s.trim()).filter(Boolean),
        nearby:      lines(nearbyText).map(l => {
          const m = l.match(/^(.*?)\s+[-–:]\s+(.*)$/);
          return m ? { place: m[1].trim(), distance: m[2].trim() } : { place: l, distance: '' };
        }),
        floorPlans:  [], // replaced by per-configuration floor plan images
        category:   CAT_MAP[form.type] || 'apartment',
        highlights: (highlightsText || '').split(',').map(s => s.trim()).filter(Boolean),
        configs:    (form.configs || []).filter(c => c.bhk.trim() || c.price.trim() || c.size.trim() || c.img),
      };
      if (editItem) await updateProject({ ...data, id: editItem });
      else await addProject(data);
      setShowModal(false);
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-gray-900">Projects</h2>
          <p className="text-gray-400 text-sm mt-0.5">{projects.length} total projects</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={filterZone} onChange={e => setFilterZone(e.target.value)}
            className="bg-white border border-gray-300 text-gray-500 px-3 py-2 text-sm outline-none focus:border-[#c9a84c]">
            <option value="all">All Zones</option>
            {ZONE_OPTIONS.map(z => <option key={z} value={z}>{z} Bangalore</option>)}
            <option value="none">Zone not set</option>
          </select>
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            className="bg-white border border-gray-300 text-gray-500 px-3 py-2 text-sm outline-none focus:border-[#c9a84c]">
            <option value="all">All Types</option>
            <option value="residential">Residential</option>
            <option value="apartment">Apartment</option>
            <option value="villa">Villa</option>
            <option value="commercial">Commercial</option>
            <option value="plot">Plot</option>
          </select>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-4 py-2.5 hover:opacity-90 transition-opacity whitespace-nowrap">
            <MdAdd className="text-lg" /> Add Project
          </button>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="sm:hidden space-y-3">
        {filtered.map(p => (
          <div key={p.id} className="bg-white border border-gray-200 p-4">
            <div className="flex items-start gap-3 mb-3">
              {p.img && <img src={p.img} alt="" className="w-14 h-14 object-cover shrink-0 opacity-80" />}
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 font-semibold text-sm leading-snug">{p.name}</p>
                <p className="text-gray-500 text-xs mt-0.5">{p.type} · {p.location}{p.zone ? ` · ${p.zone} Bangalore` : ''}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-bold px-2 py-0.5 ${statusStyle[p.status]}`}>{p.status}</span>
                <span className="text-[#c9a84c] font-semibold text-xs">{p.price}</span>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(p)} className="p-2 text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors">
                  <MdEdit className="text-lg" />
                </button>
                <button onClick={() => setDeleteId(p.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <MdDelete className="text-lg" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center py-16 text-gray-400 bg-white border border-gray-200">No projects found.</div>}
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block bg-white border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {['Project Name','Builder','Type','Location','Zone','Price','Status','Featured','Actions'].map(h => (
                  <th key={h} className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {p.img
                        ? <img src={p.img} alt="" className="w-10 h-10 object-cover shrink-0 opacity-80" />
                        : <div className="w-10 h-10 bg-gray-100 flex items-center justify-center shrink-0"><MdImage className="text-gray-400 text-xl" /></div>}
                      <p className="text-gray-900 font-medium">{p.name}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {p.developer ? <span className="text-gray-700">{p.developer}</span> : <span className="text-gray-300">Not set</span>}
                  </td>
                  <td className="px-5 py-4 text-gray-500">{p.type}</td>
                  <td className="px-5 py-4 text-gray-500 max-w-[180px] truncate">{p.location}</td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {p.zone
                      ? <span className="text-gray-700">{p.zone} Bangalore</span>
                      : <span className="text-gray-300">Not set</span>}
                  </td>
                  <td className="px-5 py-4 text-[#c9a84c] font-semibold whitespace-nowrap">{p.price}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 whitespace-nowrap ${statusStyle[p.status]}`}>{p.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 ${p.featured ? 'bg-[#c9a84c]/15 text-[#c9a84c]' : 'bg-gray-100 text-gray-400'}`}>
                      {p.featured ? <><MdStar className="inline align-[-0.125em]" /> Yes</> : 'No'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)} className="text-gray-400 hover:text-[#c9a84c] p-1.5 hover:bg-[#c9a84c]/10 transition-colors" title="Edit">
                        <MdEdit className="text-lg" />
                      </button>
                      <button onClick={() => setDeleteId(p.id)} className="text-gray-400 hover:text-red-400 p-1.5 hover:bg-red-500/10 transition-colors" title="Delete">
                        <MdDelete className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-16 text-gray-400">No projects found.</div>}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <Modal
          title={editItem ? 'Edit Project' : 'Add New Project'}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
          saveLabel={saving ? 'Saving…' : editItem ? 'Save Changes' : 'Add Project'}
          saveDisabled={saving || uploading || !!mediaBusy}
        >
          <div className="space-y-4">
            <Field label="Project Name *">
              <input type="text" placeholder="e.g. MEP Grand Heights" value={form.name}
                onChange={e => sf('name', e.target.value)} className={inp} />
            </Field>
            <Field label="Builder / Developer">
              <input type="text" list="builder-options" placeholder="e.g. Prestige Group" value={form.developer}
                onChange={e => sf('developer', e.target.value)} className={inp} />
              <datalist id="builder-options">
                {[...new Set(projects.map(p => (p.developer || '').trim()).filter(Boolean))].map(b => <option key={b} value={b} />)}
              </datalist>
              <p className="text-gray-400 text-xs mt-1">Pick an existing builder from the list so all their projects group together.</p>
            </Field>
            <Field label="Builder Logo (optional)">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 shrink-0 border border-gray-200 bg-white flex items-center justify-center overflow-hidden">
                  {form.builderLogo
                    ? <img src={form.builderLogo} alt="" className="w-full h-full object-contain p-1" />
                    : <MdImage className="text-gray-300 text-2xl" />}
                </div>
                <label className="flex items-center gap-1 px-3 py-2 border border-gray-300 text-gray-500 text-xs font-bold uppercase hover:border-[#c9a84c] hover:text-[#c9a84c] cursor-pointer">
                  {mediaBusy === 'logo' ? <AiOutlineLoading3Quarters className="animate-spin" /> : <MdUpload />}
                  {form.builderLogo ? 'Replace' : 'Upload'}
                  <input type="file" accept="image/*" className="hidden"
                    onChange={e => { const files = e.target.files; uploadMany(files, 'logo', url => sf('builderLogo', url)); e.target.value = ''; }} />
                </label>
                {!form.builderLogo && (() => {
                  // Reuse a logo already uploaded for the same builder
                  const dev = (form.developer || '').trim().toLowerCase();
                  const existing = dev && projects.find(x => (x.developer || '').trim().toLowerCase() === dev && x.builderLogo)?.builderLogo;
                  return existing ? (
                    <button type="button" onClick={() => sf('builderLogo', existing)} className="text-[#c9a84c] text-xs font-bold underline">
                      Use saved logo
                    </button>
                  ) : null;
                })()}
                {form.builderLogo && (
                  <button type="button" onClick={() => sf('builderLogo', '')} className="text-gray-400 hover:text-red-500 text-xs underline">Remove</button>
                )}
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Type">
                <select value={form.type} onChange={e => sf('type', e.target.value)} className={sel}>
                  {TYPE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Status">
                <select value={form.status} onChange={e => sf('status', e.target.value)} className={sel}>
                  {STATUS_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Field label="Location *">
                  <input type="text" placeholder="e.g. Whitefield Road, Bangalore" value={form.location}
                    onChange={e => sf('location', e.target.value)} className={inp} />
                </Field>
              </div>
              <Field label="Zone">
                <select value={form.zone || ''} onChange={e => sf('zone', e.target.value)} className={sel}>
                  <option value="">Not set</option>
                  {ZONE_OPTIONS.map(o => <option key={o} value={o}>{o} Bangalore</option>)}
                </select>
              </Field>
            </div>
            <Field label="Map Location (Google Maps link)">
              <input type="text" placeholder="https://www.google.com/maps/place/…" value={form.mapLink || ''}
                onChange={e => sf('mapLink', e.target.value)} className={inp} />
              <p className="text-gray-400 text-xs mt-1">
                Open the project in Google Maps, copy the link from the address bar and paste it here. It is shown on the project page map. Leave empty to search by name and location.
              </p>
              {(() => {
                const src = getMapEmbedSrc({ mapEmbed: form.mapLink, address: `${form.name} ${form.location}`.trim() });
                return form.mapLink && src ? (
                  <div className="mt-2 border border-gray-200 overflow-hidden">
                    <iframe src={src} title="Map preview" width="100%" height="170" style={{ border: 0, display: 'block' }} loading="lazy" />
                  </div>
                ) : null;
              })()}
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Price Range *">
                <input type="text" placeholder="₹85L – ₹2.4Cr" value={form.price}
                  onChange={e => sf('price', e.target.value)} className={inp} />
              </Field>
              <Field label="Area">
                <input type="text" placeholder="1200 – 2800 sq.ft" value={form.area}
                  onChange={e => sf('area', e.target.value)} className={inp} />
              </Field>
            </div>

            {/* Listing details */}
            <div className="border-t border-gray-200 pt-4">
              <p className="text-[#c9a84c] text-xs font-bold tracking-widest uppercase mb-3">Listing Details (optional)</p>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="RERA Number">
                    <input type="text" placeholder="PRM/KA/RERA/1251/446/PR/..." value={form.rera}
                      onChange={e => sf('rera', e.target.value)} className={inp} />
                  </Field>
                  <Field label="Possession">
                    <input type="text" placeholder="Jun 2028" value={form.possession}
                      onChange={e => sf('possession', e.target.value)} className={inp} />
                  </Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Field label="No. of Units">
                    <input type="text" placeholder="1,898" value={form.units}
                      onChange={e => sf('units', e.target.value)} className={inp} />
                  </Field>
                  <Field label="Total Land Area">
                    <input type="text" placeholder="40 acres" value={form.totalArea}
                      onChange={e => sf('totalArea', e.target.value)} className={inp} />
                  </Field>
                  <Field label="Price / Sq.ft">
                    <input type="text" placeholder="₹15,200" value={form.pricePerSqft}
                      onChange={e => sf('pricePerSqft', e.target.value)} className={inp} />
                  </Field>
                </div>
                <Field label="Special Tag (red label on card)">
                  <input type="text" list="tag-options" placeholder="e.g. Township Project" value={form.tag}
                    onChange={e => sf('tag', e.target.value)} className={inp} />
                  <datalist id="tag-options">
                    {['Township Project', 'Luxury Project', 'Gated Community', 'Limited Units', 'Pre-Launch Offer', 'Best Seller'].map(t => <option key={t} value={t} />)}
                  </datalist>
                </Field>
                <Field label="Highlights (comma separated)">
                  <input type="text" placeholder="On Whitefield Main Road, 20+ Amenities, Clubhouse" value={form.highlightsText}
                    onChange={e => sf('highlightsText', e.target.value)} className={inp} />
                </Field>

                <Field label="Available Configurations">
                  <div className="space-y-2">
                    {form.configs.map((c, i) => (
                      <div key={i} className="flex gap-3 border border-gray-200 bg-gray-50/60 p-3">
                        {/* Floor plan image */}
                        <label className="relative w-20 h-20 shrink-0 border border-dashed border-gray-300 bg-white flex flex-col items-center justify-center text-gray-400 hover:border-[#c9a84c] hover:text-[#c9a84c] cursor-pointer overflow-hidden text-[10px] text-center">
                          {c.img
                            ? <img src={c.img} alt="" className="absolute inset-0 w-full h-full object-cover" />
                            : <>{mediaBusy === `cfg${i}` ? <AiOutlineLoading3Quarters className="animate-spin text-lg" /> : <MdImage className="text-xl" />}Floor plan</>}
                          <input type="file" accept="image/*" className="hidden"
                            onChange={e => { const files = e.target.files; uploadMany(files, `cfg${i}`, url => setConfig(i, 'img', url)); e.target.value = ''; }} />
                        </label>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="grid grid-cols-3 gap-2">
                            <input type="text" placeholder="1 BHK Apartment" value={c.bhk}
                              onChange={e => setConfig(i, 'bhk', e.target.value)} className={inp} />
                            <input type="text" placeholder="₹1.07 Cr" value={c.price}
                              onChange={e => setConfig(i, 'price', e.target.value)} className={inp} />
                            <input type="text" placeholder="692 sq. ft." value={c.size}
                              onChange={e => setConfig(i, 'size', e.target.value)} className={inp} />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <input type="text" placeholder="Bathrooms (e.g. 1)" value={c.bathrooms}
                              onChange={e => setConfig(i, 'bathrooms', e.target.value)} className={inp} />
                            <input type="text" placeholder="Balconies (e.g. 1)" value={c.balconies}
                              onChange={e => setConfig(i, 'balconies', e.target.value)} className={inp} />
                            <div className="flex gap-2">
                              {c.img && (
                                <button type="button" onClick={() => setConfig(i, 'img', '')}
                                  className="flex-1 border border-gray-300 text-gray-400 text-[10px] font-bold uppercase hover:text-red-500">Remove image</button>
                              )}
                              <button type="button" onClick={() => removeConfig(i)} title="Remove configuration"
                                className="w-10 ml-auto flex items-center justify-center border border-gray-300 text-gray-400 hover:text-red-500 hover:border-red-300">
                                <MdClose />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <button type="button" onClick={addConfig}
                      className="flex items-center gap-1 text-[#c9a84c] text-xs font-bold tracking-widest uppercase hover:underline">
                      <MdAdd className="text-base" /> Add Configuration
                    </button>
                  </div>
                </Field>
              </div>
            </div>

            <Field label="Project Image">
              <UploadZone
                onFile={handleImageUpload}
                uploading={uploading}
                uploadErr={uploadErr}
                currentValue={form.img}
                onRemove={() => sf('img', '')}
              />
            </Field>

            {/* More photos (photo slider on the list, gallery on the project page) */}
            <Field label={`More Photos (${form.gallery.length})`}>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {form.gallery.map((url, i) => (
                  <div key={url + i} className="relative aspect-[4/3] border border-gray-200 bg-gray-50 overflow-hidden group">
                    <img src={url} alt="" className="w-full h-full object-cover" onError={e => { e.target.style.opacity = 0.2; }} />
                    <span className="absolute top-1 left-1 bg-black/60 text-white text-[10px] font-bold px-1.5 py-0.5">{i + 2}</span>
                    <div className="absolute inset-x-0 bottom-0 flex opacity-0 group-hover:opacity-100 transition-opacity">
                      <button type="button" title="Use as the main image"
                        onClick={() => setForm(f => {
                          const next = f.gallery.filter((_, idx) => idx !== i);
                          return { ...f, img: url, gallery: f.img ? [f.img, ...next] : next };
                        })}
                        className="flex-1 bg-black/70 text-white text-[10px] font-bold uppercase py-1 hover:bg-[#c9a84c]">Main</button>
                      <button type="button" title="Remove photo"
                        onClick={() => sf('gallery', form.gallery.filter((_, idx) => idx !== i))}
                        className="w-7 bg-black/70 text-white flex items-center justify-center hover:bg-red-600"><MdClose /></button>
                    </div>
                  </div>
                ))}
                <label className="aspect-[4/3] border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-[#c9a84c] hover:text-[#c9a84c] cursor-pointer text-xs text-center px-1">
                  {mediaBusy === 'gallery' ? <AiOutlineLoading3Quarters className="animate-spin text-lg" /> : <MdAdd className="text-xl" />}
                  {mediaBusy === 'gallery' ? 'Uploading…' : 'Add photos'}
                  <input type="file" accept="image/*" multiple className="hidden"
                    onChange={e => { const files = e.target.files; uploadMany(files, 'gallery', url => setForm(f => ({ ...f, gallery: [...f.gallery, url] }))); e.target.value = ''; }} />
                </label>
              </div>
              <p className="text-gray-400 text-xs mt-1.5">Select several photos at once. They show in the photo slider on the project card and in the gallery on the project page.</p>
            </Field>

            <Field label="Short Description">
              <textarea rows={2} placeholder="Brief description shown on project cards…" value={form.desc}
                onChange={e => sf('desc', e.target.value)} className={`${inp} resize-none`} />
            </Field>

            {/* Project details page */}
            <div className="border-t border-gray-200 pt-4">
              <p className="text-[#c9a84c] text-xs font-bold tracking-widest uppercase mb-3">Project Page Details (optional)</p>
              <div className="space-y-4">

                <Field label="About the Project">
                  <textarea rows={5} placeholder="Full description shown in the About section. Leave a blank line between paragraphs."
                    value={form.about} onChange={e => sf('about', e.target.value)} className={`${inp} resize-y`} />
                </Field>
                <Field label="Why Consider This Project (one point per line)">
                  <textarea rows={3} placeholder={'Signature "bungalow in the sky" concept\n25,000 sq.ft clubhouse'}
                    value={form.whyText} onChange={e => sf('whyText', e.target.value)} className={`${inp} resize-y`} />
                </Field>
                <Field label="Amenities (comma separated)">
                  <input type="text" placeholder="Swimming Pool, Gym, Clubhouse, Kids Play Area" value={form.amenitiesText}
                    onChange={e => sf('amenitiesText', e.target.value)} className={inp} />
                </Field>
                <Field label="Location & Connectivity (one per line, Place - Distance)">
                  <textarea rows={3} placeholder={'Kempegowda Airport - 25 km\nManyata Tech Park - 12 km'}
                    value={form.nearbyText} onChange={e => sf('nearbyText', e.target.value)} className={`${inp} resize-y`} />
                </Field>

                {/* Video */}
                <Field label="Video (YouTube link or upload)">
                  <div className="flex gap-2">
                    <input type="text" placeholder="https://www.youtube.com/watch?v=..." value={form.video}
                      onChange={e => sf('video', e.target.value)} className={inp} />
                    <label className="shrink-0 flex items-center gap-1 px-3 border border-gray-300 text-gray-500 text-xs font-bold uppercase hover:border-[#c9a84c] hover:text-[#c9a84c] cursor-pointer">
                      {mediaBusy === 'video' ? <AiOutlineLoading3Quarters className="animate-spin" /> : <MdUpload />}
                      Upload
                      <input type="file" accept="video/*" className="hidden"
                        onChange={e => { const files = e.target.files; uploadMany(files, 'video', url => sf('video', url)); e.target.value = ''; }} />
                    </label>
                  </div>
                </Field>

                {/* Brochure */}
                <Field label="Brochure (PDF)">
                  {form.brochure ? (
                    <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 px-3 py-2.5">
                      <span className="w-9 h-9 shrink-0 bg-red-50 text-red-500 text-[10px] font-black flex items-center justify-center">PDF</span>
                      <a href={form.brochure} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-0 text-xs text-gray-700 truncate underline">{form.brochure}</a>
                      <button type="button" onClick={() => sf('brochure', '')} title="Remove"
                        className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 border border-gray-200"><MdClose /></button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 py-4 text-gray-500 text-xs font-semibold hover:border-[#c9a84c] hover:text-[#c9a84c] cursor-pointer">
                      {mediaBusy === 'pdf' ? <AiOutlineLoading3Quarters className="animate-spin" /> : <MdUpload className="text-lg" />}
                      {mediaBusy === 'pdf' ? 'Uploading…' : 'Upload brochure PDF (max 10 MB)'}
                      <input type="file" accept="application/pdf" className="hidden"
                        onChange={e => { const files = e.target.files; uploadMany(files, 'pdf', url => sf('brochure', url)); e.target.value = ''; }} />
                    </label>
                  )}
                </Field>

                {mediaErr && (
                  <p className="text-red-400 text-xs flex items-center gap-1.5"><MdErrorOutline className="w-3.5 h-3.5" />{mediaErr}</p>
                )}
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer select-none">
              <div
                className={`w-10 h-5 rounded-full transition-colors duration-200 relative shrink-0 ${form.featured ? 'bg-[#c9a84c]' : 'bg-gray-200'}`}
                onClick={() => sf('featured', !form.featured)}
              >
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${form.featured ? 'left-5' : 'left-0.5'}`} />
              </div>
              <span className="text-gray-500 text-sm">Mark as Featured</span>
            </label>
          </div>
        </Modal>
      )}

      {deleteId && (
        <DeleteModal
          onConfirm={() => { deleteProject(deleteId); setDeleteId(null); }}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
