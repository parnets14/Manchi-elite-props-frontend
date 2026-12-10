import { useEffect, useMemo, useState } from 'react';
import { landsAPI, uploadAPI } from '../../services/api';
import { isVideoUrl } from '../../utils/projectUtils';
import {
  LAND_TYPES, AREA_UNITS, FACINGS, LAND_STATUSES, KHATA_TYPES, DOCUMENT_OPTIONS, areaText, placeText,
} from '../../utils/landUtils';
import { MdAdd, MdEdit, MdDelete, MdClose, MdStar, MdErrorOutline, MdSearch, MdVisibilityOff, MdOpenInNew } from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

const statusStyle = {
  Available: 'bg-green-500/15 text-green-600 border border-green-500/30',
  Reserved:  'bg-amber-500/15 text-amber-600 border border-amber-500/30',
  Sold:      'bg-red-500/15 text-red-500 border border-red-500/30',
};

const EMPTY = {
  title: '', landType: 'Residential Plot', status: 'Available', featured: false, published: true,
  location: '', locality: '', city: 'Bengaluru', pincode: '', mapLink: '', landmark: '',
  landArea: '', areaUnit: 'Sq.ft', dimensions: '', facing: '', roadWidth: '',
  price: '', pricePerUnit: '', priceNegotiable: false,
  approval: '', khataType: '', documents: [],
  description: '', highlightsText: '', nearbyText: '',
  img: '', gallery: [],
};

const inp = 'w-full bg-white border border-gray-200 px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#c9a84c]';

function Field({ label, required, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-[11px] font-semibold uppercase tracking-widest text-gray-500 mb-1.5">
        {label}{required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {hint && <p className="text-gray-400 text-xs mt-1">{hint}</p>}
    </div>
  );
}

function Section({ n, title, children }) {
  return (
    <div className="border border-gray-200">
      <div className="flex items-center gap-3 px-5 py-3 bg-gray-50 border-b border-gray-200">
        <span className="w-6 h-6 rounded-full bg-[#c9a84c] text-white text-xs font-bold flex items-center justify-center">{n}</span>
        <h4 className="text-xs font-bold tracking-widest uppercase text-gray-800">{title}</h4>
      </div>
      <div className="p-5 grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

const Thumb = ({ url, className = '' }) => (isVideoUrl(url)
  ? <video src={url} muted preload="metadata" className={className} />
  : <img src={url} alt="" className={className} />);

export default function AdminLands() {
  const [lands, setLands]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [query, setQuery]     = useState('');
  const [filter, setFilter]   = useState('all');

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId]       = useState(null);
  const [form, setForm]           = useState(EMPTY);
  const [saving, setSaving]       = useState(false);
  const [formErr, setFormErr]     = useState('');
  const [busy, setBusy]           = useState('');   // 'main' | 'gallery'
  const [deleteId, setDeleteId]   = useState(null);

  const load = () => landsAPI.getAllAdmin()
    .then(res => setLands(res.data.data || []))
    .catch(err => setError(err.response?.data?.message || 'Could not load lands.'))
    .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const sf = (k, v) => { setFormErr(''); setForm(f => ({ ...f, [k]: v })); };
  const onChange = (e) => sf(e.target.name, e.target.value);

  const openAdd = () => { setForm(EMPTY); setEditId(null); setFormErr(''); setShowModal(true); };
  const openEdit = (l) => {
    setForm({
      ...EMPTY, ...l,
      landArea: l.landArea ?? '',
      documents: l.documents || [],
      gallery: l.gallery || [],
      highlightsText: (l.highlights || []).join('\n'),
      nearbyText: (l.nearby || []).map(n => (n.distance ? `${n.place} - ${n.distance}` : n.place)).join('\n'),
    });
    setEditId(l._id); setFormErr(''); setShowModal(true);
  };

  const toggleDoc = (d) => sf('documents', form.documents.includes(d) ? form.documents.filter(x => x !== d) : [...form.documents, d]);

  const upload = async (files, kind) => {
    const list = [...files];
    if (!list.length) return;
    const ok = kind === 'main' ? /^image\// : /^(image|video)\//;
    if (list.some(f => !ok.test(f.type))) { setFormErr(kind === 'main' ? 'Main photo must be an image.' : 'Please choose image or video files.'); return; }
    setBusy(kind); setFormErr('');
    try {
      for (const file of list) {
        const res = await uploadAPI.upload(file);
        if (kind === 'main') setForm(f => ({ ...f, img: res.data.url }));
        else setForm(f => ({ ...f, gallery: [...f.gallery, res.data.url] }));
      }
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally { setBusy(''); }
  };

  const handleSave = async () => {
    const missing = ['title', 'location', 'city', 'price'].find(k => !String(form[k]).trim());
    if (missing) { setFormErr('Please fill the title, address, city and price.'); return; }
    if (!(Number(form.landArea) > 0)) { setFormErr('Please enter the land area.'); return; }
    const lines = (s) => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
    const { highlightsText, nearbyText, _id, __v, createdAt, updatedAt, ...rest } = form;
    const data = {
      ...rest,
      landArea: Number(form.landArea),
      highlights: lines(highlightsText),
      nearby: lines(nearbyText).map(l => {
        const m = l.match(/^(.*?)\s+[-:]\s+(.*)$/);
        return m ? { place: m[1].trim(), distance: m[2].trim() } : { place: l, distance: '' };
      }),
    };
    setSaving(true);
    try {
      if (editId) await landsAPI.update(editId, data); else await landsAPI.create(data);
      setShowModal(false);
      await load();
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Could not save. Please try again.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await landsAPI.remove(deleteId); setLands(l => l.filter(x => x._id !== deleteId)); }
    catch (err) { setError(err.response?.data?.message || 'Could not delete.'); }
    setDeleteId(null);
  };

  const quick = async (l, patch) => {
    try {
      const res = await landsAPI.update(l._id, patch);
      setLands(list => list.map(x => (x._id === l._id ? res.data.data : x)));
    } catch (err) { setError(err.response?.data?.message || 'Could not update.'); }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lands.filter(l =>
      (filter === 'all' || l.status === filter) &&
      (!q || [l.title, l.location, l.locality, l.city, l.landType].some(v => (v || '').toLowerCase().includes(q))));
  }, [lands, query, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-gray-900">Lands For Sale</h2>
          <p className="text-gray-400 text-sm mt-0.5">{lands.length} total. Shown on the website at /lands</p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-5 py-3">
          <MdAdd className="text-lg" /> Add Land
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {['all', ...LAND_STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`text-xs font-bold tracking-widest uppercase px-3 py-1.5 border ${filter === s ? 'bg-[#c9a84c]/15 border-[#c9a84c]/50 text-[#c9a84c]' : 'border-gray-300 text-gray-400 hover:text-gray-600'}`}>
              {s === 'all' ? 'All' : s} <span className="opacity-60">({s === 'all' ? lands.length : lands.filter(l => l.status === s).length})</span>
            </button>
          ))}
        </div>
        <div className="relative max-w-xs w-full">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search lands..."
            className="w-full bg-white border border-gray-200 pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#c9a84c]" />
        </div>
      </div>

      {error && <p className="text-red-500 text-sm bg-red-50 border border-red-100 px-4 py-2.5">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-20 text-[#c9a84c]"><AiOutlineLoading3Quarters className="w-7 h-7 animate-spin" /></div>
      ) : (
        <div className="bg-white border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {['Land', 'Type', 'Location', 'Area', 'Price', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(l => (
                <tr key={l._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3 min-w-[220px]">
                      <div className="w-14 h-10 bg-gray-100 border border-gray-200 overflow-hidden shrink-0">
                        {(l.img || l.gallery?.[0]) && <Thumb url={l.img || l.gallery[0]} className="w-full h-full object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-gray-900 font-medium truncate max-w-[240px]">{l.title}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-2">
                          {l.featured && <span className="text-[#c9a84c] flex items-center gap-0.5"><MdStar /> Featured</span>}
                          {!l.published && <span className="flex items-center gap-0.5"><MdVisibilityOff /> Hidden</span>}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-600 whitespace-nowrap">{l.landType}</td>
                  <td className="px-5 py-3 text-gray-600">{placeText(l)}</td>
                  <td className="px-5 py-3 text-gray-600 whitespace-nowrap">{areaText(l)}</td>
                  <td className="px-5 py-3 text-gray-900 font-medium whitespace-nowrap">{l.price}</td>
                  <td className="px-5 py-3">
                    <select value={l.status} onChange={e => quick(l, { status: e.target.value })}
                      className={`text-xs font-bold px-2 py-1 bg-transparent cursor-pointer ${statusStyle[l.status]}`}>
                      {LAND_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    <a href={`/lands/${l._id}`} target="_blank" rel="noopener noreferrer" title="View on website"
                      className="inline-block text-gray-400 hover:text-[#c9a84c] p-1.5"><MdOpenInNew className="w-4 h-4" /></a>
                    <button onClick={() => openEdit(l)} title="Edit" className="text-gray-400 hover:text-[#c9a84c] p-1.5"><MdEdit className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteId(l._id)} title="Delete" className="text-gray-400 hover:text-red-400 p-1.5"><MdDelete className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-16 text-gray-400">No lands yet. Click "Add Land" to create the first one.</div>}
        </div>
      )}

      {/* Add / edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl max-h-[92vh] flex flex-col border-t-4 border-[#c9a84c]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="font-heading font-bold text-gray-900">{editId ? 'Edit Land' : 'Add New Land'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-900"><MdClose className="w-5 h-5" /></button>
            </div>

            <div className="overflow-y-auto p-6 space-y-5">
              <Section n={1} title="Basic Details">
                <Field label="Title" required className="sm:col-span-2" hint="e.g. 40x60 BDA approved plot near Devanahalli">
                  <input name="title" value={form.title} onChange={onChange} maxLength={150} className={inp} />
                </Field>
                <Field label="Land Type">
                  <select name="landType" value={form.landType} onChange={onChange} className={inp}>{LAND_TYPES.map(o => <option key={o}>{o}</option>)}</select>
                </Field>
                <Field label="Status">
                  <select name="status" value={form.status} onChange={onChange} className={inp}>{LAND_STATUSES.map(o => <option key={o}>{o}</option>)}</select>
                </Field>
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={form.featured} onChange={e => sf('featured', e.target.checked)} className="accent-[#c9a84c] w-4 h-4" />
                  Featured (shown first)
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={form.published} onChange={e => sf('published', e.target.checked)} className="accent-[#c9a84c] w-4 h-4" />
                  Show on website
                </label>
              </Section>

              <Section n={2} title="Location">
                <Field label="Address / Survey No." required className="sm:col-span-2">
                  <input name="location" value={form.location} onChange={onChange} maxLength={300} className={inp} />
                </Field>
                <Field label="Locality / Area"><input name="locality" value={form.locality} onChange={onChange} placeholder="e.g. Devanahalli" className={inp} /></Field>
                <Field label="City" required><input name="city" value={form.city} onChange={onChange} className={inp} /></Field>
                <Field label="Pincode"><input name="pincode" value={form.pincode} onChange={onChange} maxLength={10} className={inp} /></Field>
                <Field label="Landmark"><input name="landmark" value={form.landmark} onChange={onChange} placeholder="e.g. Near Airport Road" className={inp} /></Field>
                <Field label="Google Maps Link" className="sm:col-span-2">
                  <input name="mapLink" value={form.mapLink} onChange={onChange} placeholder="https://maps.google.com/..." className={inp} />
                </Field>
              </Section>

              <Section n={3} title="Size & Price">
                <Field label="Land Area" required>
                  <div className="flex gap-2">
                    <input name="landArea" type="number" min="0" step="any" value={form.landArea} onChange={onChange} className={inp} />
                    <select name="areaUnit" value={form.areaUnit} onChange={onChange} className={`${inp} !w-28`}>{AREA_UNITS.map(o => <option key={o}>{o}</option>)}</select>
                  </div>
                </Field>
                <Field label="Dimensions"><input name="dimensions" value={form.dimensions} onChange={onChange} placeholder="40 x 60" className={inp} /></Field>
                <Field label="Facing">
                  <select name="facing" value={form.facing} onChange={onChange} className={inp}><option value="">Not set</option>{FACINGS.map(o => <option key={o}>{o}</option>)}</select>
                </Field>
                <Field label="Road Width"><input name="roadWidth" value={form.roadWidth} onChange={onChange} placeholder="30 ft" className={inp} /></Field>
                <Field label="Price" required><input name="price" value={form.price} onChange={onChange} placeholder="e.g. 2.5 Cr" className={inp} /></Field>
                <Field label="Price per unit"><input name="pricePerUnit" value={form.pricePerUnit} onChange={onChange} placeholder="e.g. 4,500 / sq.ft" className={inp} /></Field>
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer sm:col-span-2">
                  <input type="checkbox" checked={form.priceNegotiable} onChange={e => sf('priceNegotiable', e.target.checked)} className="accent-[#c9a84c] w-4 h-4" />
                  Price is negotiable
                </label>
              </Section>

              <Section n={4} title="Legal & Documents">
                <Field label="Approval" hint="e.g. BDA, BMRDA, DTCP, RERA"><input name="approval" value={form.approval} onChange={onChange} className={inp} /></Field>
                <Field label="Khata">
                  <select name="khataType" value={form.khataType} onChange={onChange} className={inp}><option value="">Not set</option>{KHATA_TYPES.map(o => <option key={o}>{o}</option>)}</select>
                </Field>
                <div className="sm:col-span-2 grid sm:grid-cols-2 gap-2">
                  {DOCUMENT_OPTIONS.map(d => (
                    <label key={d} className={`flex items-center gap-2 border px-3 py-2 text-sm cursor-pointer ${form.documents.includes(d) ? 'border-[#c9a84c] bg-[#c9a84c]/5' : 'border-gray-200 text-gray-600'}`}>
                      <input type="checkbox" checked={form.documents.includes(d)} onChange={() => toggleDoc(d)} className="accent-[#c9a84c]" />{d}
                    </label>
                  ))}
                </div>
              </Section>

              <Section n={5} title="Description">
                <Field label="About this land" className="sm:col-span-2">
                  <textarea name="description" value={form.description} onChange={onChange} rows={4} maxLength={4000} className={`${inp} resize-none`} />
                </Field>
                <Field label="Highlights" hint="One per line" className="sm:col-span-2">
                  <textarea name="highlightsText" value={form.highlightsText} onChange={onChange} rows={3} placeholder={'Corner plot\nClear title\nNear IT park'} className={`${inp} resize-none`} />
                </Field>
                <Field label="Nearby places" hint='One per line: "Place - distance"' className="sm:col-span-2">
                  <textarea name="nearbyText" value={form.nearbyText} onChange={onChange} rows={3} placeholder={'Kempegowda Airport - 12 km\nNH 44 - 2 km'} className={`${inp} resize-none`} />
                </Field>
              </Section>

              <Section n={6} title="Photos & Videos">
                <Field label="Main photo" className="sm:col-span-2">
                  {form.img ? (
                    <div className="flex items-center gap-3 border border-gray-200 p-2">
                      <img src={form.img} alt="" className="w-20 h-14 object-cover" />
                      <p className="flex-1 text-xs text-gray-400 truncate">{form.img}</p>
                      <button type="button" onClick={() => sf('img', '')} className="text-gray-400 hover:text-red-500 p-1"><MdClose /></button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 hover:border-[#c9a84c] text-gray-500 text-sm py-6 cursor-pointer">
                      {busy === 'main' ? <AiOutlineLoading3Quarters className="animate-spin" /> : <MdAdd />}
                      {busy === 'main' ? 'Uploading...' : 'Click to upload main photo'}
                      <input type="file" accept="image/*" className="hidden" onChange={e => { upload(e.target.files, 'main'); e.target.value = ''; }} />
                    </label>
                  )}
                </Field>
                <Field label={`More photos & videos (${form.gallery.length})`} className="sm:col-span-2" hint="Images up to 10 MB, videos up to 100 MB.">
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {form.gallery.map((url, i) => (
                      <div key={url + i} className="relative aspect-[4/3] border border-gray-200 overflow-hidden group">
                        <Thumb url={url} className="w-full h-full object-cover" />
                        <button type="button" onClick={() => sf('gallery', form.gallery.filter((_, x) => x !== i))}
                          className="absolute top-1 right-1 w-6 h-6 bg-black/70 text-white flex items-center justify-center hover:bg-red-600"><MdClose /></button>
                      </div>
                    ))}
                    <label className="aspect-[4/3] border-2 border-dashed border-gray-300 hover:border-[#c9a84c] hover:text-[#c9a84c] text-gray-400 flex flex-col items-center justify-center text-xs cursor-pointer">
                      {busy === 'gallery' ? <AiOutlineLoading3Quarters className="animate-spin text-lg" /> : <MdAdd className="text-xl" />}
                      {busy === 'gallery' ? 'Uploading...' : 'Add'}
                      <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={e => { upload(e.target.files, 'gallery'); e.target.value = ''; }} />
                    </label>
                  </div>
                </Field>
              </Section>
            </div>

            <div className="border-t border-gray-200 p-4">
              {formErr && <p className="text-red-500 text-xs flex items-center gap-1.5 mb-3"><MdErrorOutline className="w-4 h-4" />{formErr}</p>}
              <div className="flex gap-3">
                <button onClick={handleSave} disabled={saving || !!busy}
                  className="flex-1 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase py-3.5 disabled:opacity-50">
                  {saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Land'}
                </button>
                <button onClick={() => setShowModal(false)} className="px-8 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center">
            <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">Delete this land?</h3>
            <p className="text-gray-400 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700">Delete</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
