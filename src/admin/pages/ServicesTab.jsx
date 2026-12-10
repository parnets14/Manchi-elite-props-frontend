import { useState } from 'react';
import { useData } from '../context/DataContext';
import { SERVICE_ICONS, DEFAULT_SERVICES, ServiceIcon } from '../../utils/serviceIcons';
import { MdAdd, MdEdit, MdDelete, MdArrowUpward, MdArrowDownward, MdClose, MdErrorOutline } from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

const inp = 'w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 px-4 py-2.5 outline-none focus:border-[#c9a84c] text-sm transition-colors';
const lbl = 'block text-gray-400 text-xs tracking-widest uppercase mb-1.5';
const MAX_SERVICES = 8;
const EMPTY = { icon: 'home', title: '', desc: '' };

export default function ServicesTab() {
  const { settings, updateSettings } = useData();
  const items = (settings.services?.length ? settings.services : DEFAULT_SERVICES)
    .map(({ icon, title, desc }) => ({ icon, title, desc }));

  const [showModal, setShowModal] = useState(false);
  const [editIndex, setEditIndex] = useState(null);   // null = adding
  const [form, setForm]           = useState(EMPTY);
  const [saving, setSaving]       = useState(false);
  const [err, setErr]             = useState('');
  const [deleteIndex, setDeleteIndex] = useState(null);

  const persist = async (list) => {
    setSaving(true); setErr('');
    try { await updateSettings({ services: list }); return true; }
    catch (e) { setErr(e.response?.data?.message || 'Could not save. Please try again.'); return false; }
    finally { setSaving(false); }
  };

  const openAdd  = () => { setForm(EMPTY); setEditIndex(null); setErr(''); setShowModal(true); };
  const openEdit = (i) => { setForm(items[i]); setEditIndex(i); setErr(''); setShowModal(true); };

  const handleSave = async () => {
    if (!form.title.trim()) { setErr('Please enter a title.'); return; }
    const entry = { icon: form.icon, title: form.title.trim(), desc: form.desc.trim() };
    const list = editIndex === null ? [...items, entry] : items.map((s, i) => (i === editIndex ? entry : s));
    if (await persist(list)) setShowModal(false);
  };

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const list = [...items];
    [list[i], list[j]] = [list[j], list[i]];
    persist(list);
  };

  const confirmDelete = async () => {
    if (items.length <= 1) { setErr('Keep at least one service.'); setDeleteIndex(null); return; }
    await persist(items.filter((_, i) => i !== deleteIndex));
    setDeleteIndex(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-gray-400 text-sm">{items.length} services shown on the home page.</p>
        <button onClick={openAdd} disabled={items.length >= MAX_SERVICES}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-5 py-3 disabled:opacity-40">
          <MdAdd className="text-lg" /> Add Service
        </button>
      </div>

      {err && !showModal && <p className="text-red-500 text-sm flex items-center gap-1.5"><MdErrorOutline /> {err}</p>}

      <div className="bg-white border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {['#', 'Icon', 'Title', 'Description', 'Actions'].map(h => (
                <th key={h} className="text-left text-gray-400 text-xs font-medium px-4 py-3 uppercase tracking-widest whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((s, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-400 font-bold">{String(i + 1).padStart(2, '0')}</td>
                <td className="px-4 py-3">
                  <div className="w-10 h-10 bg-[#0d0d0d] text-[#c9a84c] flex items-center justify-center"><ServiceIcon name={s.icon} className="w-5 h-5" /></div>
                </td>
                <td className="px-4 py-3 text-gray-900 font-medium">{s.title}</td>
                <td className="px-4 py-3 text-gray-500 max-w-md">{s.desc}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <button onClick={() => move(i, -1)} disabled={i === 0 || saving} title="Move up" className="p-1.5 text-gray-400 hover:text-[#c9a84c] disabled:opacity-30"><MdArrowUpward /></button>
                  <button onClick={() => move(i, 1)} disabled={i === items.length - 1 || saving} title="Move down" className="p-1.5 text-gray-400 hover:text-[#c9a84c] disabled:opacity-30"><MdArrowDownward /></button>
                  <button onClick={() => openEdit(i)} title="Edit" className="p-1.5 text-gray-400 hover:text-[#c9a84c]"><MdEdit /></button>
                  <button onClick={() => setDeleteIndex(i)} title="Delete" className="p-1.5 text-gray-400 hover:text-red-500"><MdDelete /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / edit form */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg border-t-4 border-[#c9a84c]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="font-heading font-bold text-gray-900">{editIndex === null ? 'Add Service' : 'Edit Service'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-900"><MdClose className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className={lbl}>Title *</label>
                <input value={form.title} onChange={e => { setErr(''); setForm(f => ({ ...f, title: e.target.value })); }}
                  maxLength={60} placeholder="e.g. Residential Properties" className={inp} />
              </div>
              <div>
                <label className={lbl}>Description</label>
                <textarea value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))}
                  rows={3} maxLength={200} placeholder="Short description shown under the title" className={`${inp} resize-none`} />
              </div>
              <div>
                <label className={lbl}>Icon</label>
                <div className="grid grid-cols-8 gap-2">
                  {Object.keys(SERVICE_ICONS).map(key => (
                    <button key={key} type="button" title={key} onClick={() => setForm(f => ({ ...f, icon: key }))}
                      className={`h-10 flex items-center justify-center border transition-colors ${form.icon === key ? 'bg-[#0d0d0d] text-[#c9a84c] border-[#c9a84c]' : 'bg-white text-gray-500 border-gray-200 hover:border-[#c9a84c]'}`}>
                      <ServiceIcon name={key} className="w-5 h-5" />
                    </button>
                  ))}
                </div>
              </div>
              {err && <p className="text-red-500 text-xs flex items-center gap-1.5"><MdErrorOutline /> {err}</p>}
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button onClick={handleSave} disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase py-3.5 disabled:opacity-60">
                {saving && <AiOutlineLoading3Quarters className="animate-spin" />}
                {saving ? 'Saving...' : editIndex === null ? 'Add Service' : 'Save Changes'}
              </button>
              <button onClick={() => setShowModal(false)} className="px-8 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteIndex !== null && (
        <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center">
            <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">Delete this service?</h3>
            <p className="text-gray-400 text-sm mb-6">"{items[deleteIndex]?.title}" will be removed from the home page.</p>
            <div className="flex gap-3">
              <button onClick={confirmDelete} className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700">Delete</button>
              <button onClick={() => setDeleteIndex(null)} className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
