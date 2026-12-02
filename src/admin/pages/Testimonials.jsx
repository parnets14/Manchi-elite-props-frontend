import { useState } from 'react';
import { useData } from '../context/DataContext';
import { MdAdd, MdEdit, MdDelete, MdClose, MdStar, MdOutlineVisibility } from 'react-icons/md';

const EMPTY = { name: '', role: '', rating: 5, text: '', status: 'Active' };

const inp = "w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 px-4 py-2.5 outline-none focus:border-gold text-sm transition-colors";

function Stars({ count, size = 'sm' }) {
  const sz = size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <MdStar key={i} className={`${sz} ${i <= count ? 'text-[#c9a84c] fill-[#c9a84c]' : 'text-gray-200 fill-gray-200'}`} />
      ))}
    </div>
  );
}

export default function AdminTestimonials() {
  const { testimonials, addTestimonial, updateTestimonial, deleteTestimonial } = useData();
  const [showModal, setShowModal] = useState(false);
  const [editItem,  setEditItem]  = useState(null);
  const [form,      setForm]      = useState(EMPTY);
  const [deleteId,  setDeleteId]  = useState(null);
  const [viewItem,  setViewItem]  = useState(null);
  const [saving,    setSaving]    = useState(false);

  const sf = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openAdd  = () => { setForm(EMPTY); setEditItem(null); setShowModal(true); };
  const openEdit = (t) => { setForm({ ...t }); setEditItem(t.id); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.text.trim()) return;
    setSaving(true);
    try {
      if (editItem) await updateTestimonial({ ...form, id: editItem });
      else await addTestimonial(form);
      setShowModal(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-gray-900">Testimonials</h2>
          <p className="text-gray-400 text-sm mt-0.5">{testimonials.length} total · {testimonials.filter(t => t.status === 'Active').length} active</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-4 py-2.5 hover:opacity-90 transition-opacity self-start whitespace-nowrap">
          <MdAdd className="w-4 h-4" />
          Add Testimonial
        </button>
      </div>

      {/* Mobile Cards */}
      <div className="sm:hidden space-y-3">
        {testimonials.map((t) => (
          <div key={t.id} className="bg-white border border-gray-200 p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f0c040] to-[#c9a84c] flex items-center justify-center text-[#0d0d0d] font-black text-sm shrink-0">
                {t.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 font-semibold text-sm">{t.name}</p>
                <p className="text-gray-400 text-xs">{t.role}</p>
                <Stars count={t.rating} />
              </div>
            </div>
            <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mb-3">{t.text}</p>
            <div className="flex items-center justify-between">
              <span className={`text-xs px-2 py-0.5 ${t.status === 'Active' ? 'bg-green-500/15 text-green-400' : 'bg-gray-100 text-gray-400'}`}>{t.status}</span>
              <div className="flex gap-1">
                <button onClick={() => setViewItem(t)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors">
                  <MdOutlineVisibility className="w-4 h-4" />
                </button>
                <button onClick={() => openEdit(t)} className="p-2 text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors">
                  <MdEdit className="w-4 h-4" />
                </button>
                <button onClick={() => setDeleteId(t.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <MdDelete className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {testimonials.length === 0 && <div className="text-center py-16 text-gray-400 bg-white border border-gray-200">No testimonials yet.</div>}
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block bg-white border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {['#','Client','Role','Rating','Review','Status','Actions'].map(h => (
                  <th key={h} className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {testimonials.map((t, i) => (
                <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 text-gray-400 text-xs">{i + 1}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#f0c040] to-[#c9a84c] flex items-center justify-center text-[#0d0d0d] font-black text-sm shrink-0">
                        {t.name.charAt(0)}
                      </div>
                      <p className="text-gray-900 font-semibold whitespace-nowrap">{t.name}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-500 whitespace-nowrap">{t.role}</td>
                  <td className="px-5 py-4"><Stars count={t.rating} /></td>
                  <td className="px-5 py-4 max-w-xs">
                    <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{t.text}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 ${t.status === 'Active' ? 'bg-green-500/15 text-green-400 border border-green-500/30' : 'bg-gray-100 text-gray-400 border border-gray-200'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setViewItem(t)} className="p-1.5 border border-gray-200 text-gray-400 hover:border-blue-500/40 hover:text-blue-400 hover:bg-blue-500/10 transition-all">
                        <MdOutlineVisibility className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => openEdit(t)} className="p-1.5 border border-gray-200 text-gray-400 hover:border-[#c9a84c]/50 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-all">
                        <MdEdit className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteId(t.id)} className="p-1.5 border border-gray-200 text-gray-400 hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/10 transition-all">
                        <MdDelete className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {testimonials.length === 0 && <div className="text-center py-16 text-gray-400">No testimonials yet.</div>}
        </div>
      </div>

      {/* View Modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setViewItem(null)}>
          <div className="bg-white border border-gray-300 w-full sm:max-w-md rounded-t-xl sm:rounded-none overflow-hidden"
            onClick={e => e.stopPropagation()}>
            <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c]" />
            <div className="p-6">
              <div className="flex items-start justify-between mb-5">
                <h3 className="font-heading text-lg font-bold text-gray-900">Testimonial</h3>
                <button onClick={() => setViewItem(null)} className="text-gray-400 hover:text-gray-900 p-1 transition-colors">
                  <MdClose className="w-5 h-5" />
                </button>
              </div>
              <Stars count={viewItem.rating} size="lg" />
              <div className="bg-gray-50 border border-gray-200 p-5 my-5">
                <p className="text-gray-600 text-sm leading-relaxed italic">"{viewItem.text}"</p>
              </div>
              <div className="flex items-center gap-4 p-4 bg-gray-50 border border-gray-200 mb-5">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#f0c040] to-[#c9a84c] flex items-center justify-center text-[#0d0d0d] font-black text-lg shrink-0">
                  {viewItem.name.charAt(0)}
                </div>
                <div>
                  <p className="text-gray-900 font-heading font-bold">{viewItem.name}</p>
                  <p className="text-gray-400 text-sm">{viewItem.role}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => { openEdit(viewItem); setViewItem(null); }}
                  className="flex-1 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase py-3 hover:opacity-90 transition-opacity">
                  Edit
                </button>
                <button onClick={() => setViewItem(null)}
                  className="px-5 border border-gray-200 text-gray-400 font-bold text-xs tracking-widest uppercase hover:border-gray-300 transition-colors">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowModal(false)}>
          <div className="bg-white border border-gray-300 w-full sm:max-w-lg max-h-[94vh] flex flex-col rounded-t-xl sm:rounded-none overflow-hidden"
            onClick={e => e.stopPropagation()}>
            <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c] shrink-0" />
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 shrink-0">
              <h3 className="font-heading text-base font-bold text-gray-900">{editItem ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-900 p-1 transition-colors">
                <MdClose className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">Client Name *</label>
                  <input type="text" placeholder="e.g. Rajesh Kumar" value={form.name}
                    onChange={e => sf('name', e.target.value)} className={inp} />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">Role</label>
                  <input type="text" placeholder="e.g. Software Engineer" value={form.role}
                    onChange={e => sf('role', e.target.value)} className={inp} />
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">Review *</label>
                <textarea rows={4} placeholder="Client's review…" value={form.text}
                  onChange={e => sf('text', e.target.value)} className={`${inp} resize-none`} />
              </div>
              <div>
                <label className="block text-gray-400 text-xs tracking-widest uppercase mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(n => (
                    <button key={n} type="button" onClick={() => sf('rating', n)}
                      className={`flex-1 py-2.5 text-sm font-bold border transition-all flex items-center justify-center gap-1 ${
                        form.rating >= n ? 'bg-[#c9a84c]/15 border-[#c9a84c]/50 text-[#c9a84c]' : 'border-gray-200 text-gray-400 hover:border-gray-300'
                      }`}>
                      {n} <MdStar className="text-xs" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-5 py-4 border-t border-gray-200 shrink-0">
              <button onClick={handleSave} disabled={saving}
                className="flex-1 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase py-3 hover:opacity-90 transition-opacity disabled:opacity-60">
                {saving ? 'Saving…' : editItem ? 'Save Changes' : 'Add Testimonial'}
              </button>
              <button onClick={() => setShowModal(false)}
                className="px-5 border border-gray-300 text-gray-500 text-xs font-bold tracking-widest uppercase hover:border-gray-400 hover:text-gray-900 transition-all">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 bg-red-500/10 flex items-center justify-center text-red-400 mx-auto mb-4">
              <MdDelete className="w-7 h-7" />
            </div>
            <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">Delete Testimonial?</h3>
            <p className="text-gray-400 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => { deleteTestimonial(deleteId); setDeleteId(null); }} className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700 transition-colors">Delete</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-400 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
