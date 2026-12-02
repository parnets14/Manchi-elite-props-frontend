import { useState } from 'react';
import { useData } from '../context/DataContext';
import { MdDelete, MdOutlineEmail, MdOutlinePhone, MdClose } from 'react-icons/md';
import { FaWhatsapp } from 'react-icons/fa';

const statusStyle = {
  New:       'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  Contacted: 'bg-[#c9a84c]/15 text-[#c9a84c] border border-[#c9a84c]/30',
  Closed:    'bg-green-500/15 text-green-400 border border-green-500/30',
};

const formatDate = (e) => {
  const raw = e.createdAt || e.date;
  if (!raw) return '—';
  const d = new Date(raw);
  if (isNaN(d)) return String(raw);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
};

export default function AdminEnquiries() {
  const { enquiries, updateEnquiryStatus, deleteEnquiry } = useData();
  const [selected,     setSelected]     = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [deleteId,     setDeleteId]     = useState(null);

  const filtered = filterStatus === 'all'
    ? enquiries
    : enquiries.filter(e => e.status.toLowerCase() === filterStatus);

  const handleStatusChange = (id, status) => {
    updateEnquiryStatus(id, status);
    if (selected?.id === id) setSelected(prev => ({ ...prev, status }));
  };

  const handleDelete = () => {
    deleteEnquiry(deleteId);
    if (selected?.id === deleteId) setSelected(null);
    setDeleteId(null);
  };

  const counts = {
    all:       enquiries.length,
    new:       enquiries.filter(e => e.status === 'New').length,
    contacted: enquiries.filter(e => e.status === 'Contacted').length,
    closed:    enquiries.filter(e => e.status === 'Closed').length,
  };

  const filters = [
    { label: 'All',       val: 'all',       count: counts.all },
    { label: 'New',       val: 'new',       count: counts.new },
    { label: 'Contacted', val: 'contacted', count: counts.contacted },
    { label: 'Closed',    val: 'closed',    count: counts.closed },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-gray-900">Enquiries</h2>
          <p className="text-gray-400 text-sm mt-0.5">{enquiries.length} total</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {filters.map(({ label, val, count }) => (
            <button key={val} onClick={() => setFilterStatus(val)}
              className={`text-xs font-bold tracking-widest uppercase px-3 py-1.5 border transition-all duration-200 ${
                filterStatus === val
                  ? 'bg-[#c9a84c]/15 border-[#c9a84c]/50 text-[#c9a84c]'
                  : 'border-gray-300 text-gray-400 hover:border-gray-400 hover:text-gray-600'
              }`}>
              {label} <span className="opacity-60">({count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile: card list */}
      <div className="lg:hidden space-y-3">
        {filtered.map(e => (
          <div key={e.id}
            onClick={() => setSelected(selected?.id === e.id ? null : e)}
            className={`bg-white border p-4 cursor-pointer transition-colors ${
              selected?.id === e.id ? 'border-[#c9a84c]/40' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <p className="text-gray-900 font-semibold text-sm">{e.name}</p>
                <p className="text-gray-400 text-xs">{e.phone}</p>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 shrink-0 ${statusStyle[e.status]}`}>{e.status}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-gray-500 text-xs">{e.type} · {e.budget} · {e.city}</p>
                <p className="text-gray-400 text-xs mt-0.5">{formatDate(e)}</p>
              </div>
              <button
                onClick={ev => { ev.stopPropagation(); setDeleteId(e.id); }}
                className="text-gray-400 hover:text-red-400 p-1 hover:bg-red-500/10 transition-colors"
              >
                <MdDelete className="w-4 h-4" />
              </button>
            </div>

            {/* Inline detail expand on mobile */}
            {selected?.id === e.id && (
              <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                {e.email && (
                  <a href={`mailto:${e.email}`} className="flex items-center gap-2 text-xs text-[#c9a84c]">
                    <MdOutlineEmail className="w-3.5 h-3.5" />
                    {e.email}
                  </a>
                )}
                {e.message && <p className="text-gray-500 text-xs leading-relaxed bg-gray-50 p-3 border border-gray-200">{e.message}</p>}
                <div className="flex gap-2 pt-1">
                  {['New','Contacted','Closed'].map(s => (
                    <button key={s} onClick={ev => { ev.stopPropagation(); handleStatusChange(e.id, s); }}
                      className={`flex-1 text-xs font-bold tracking-widest uppercase py-1.5 border transition-all ${
                        e.status === s ? statusStyle[s] : 'border-gray-200 text-gray-400'
                      }`}>{s}</button>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <a href={`tel:${e.phone}`}
                    onClick={ev => ev.stopPropagation()}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-bold text-xs uppercase py-2.5">
                    <MdOutlinePhone className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <a href={`https://wa.me/${e.phone.replace(/\D/g,'')}`}
                    target="_blank" rel="noopener noreferrer"
                    onClick={ev => ev.stopPropagation()}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-green-700/20 border border-green-600/40 text-green-400 font-bold text-xs uppercase py-2.5">
                    WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400 bg-white border border-gray-200">No enquiries found.</div>
        )}
      </div>

      {/* Desktop: table + side panel */}
      <div className="hidden lg:grid lg:grid-cols-3 gap-5">
        {/* Table */}
        <div className={`${selected ? 'col-span-2' : 'col-span-3'} bg-white border border-gray-200 overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Name','Type','Budget','City','Status','Date',''].map((h, i) => (
                    <th key={i} className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(e => (
                  <tr key={e.id} onClick={() => setSelected(selected?.id === e.id ? null : e)}
                    className={`hover:bg-gray-50 transition-colors cursor-pointer ${selected?.id === e.id ? 'bg-[#c9a84c]/5' : ''}`}>
                    <td className="px-5 py-3.5">
                      <p className="text-gray-900 font-medium">{e.name}</p>
                      <p className="text-gray-400 text-xs">{e.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{e.type}</td>
                    <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">{e.budget}</td>
                    <td className="px-5 py-3.5 text-gray-500">{e.city}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-bold px-2.5 py-1 ${statusStyle[e.status]}`}>{e.status}</span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs whitespace-nowrap">{formatDate(e)}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={ev => { ev.stopPropagation(); setDeleteId(e.id); }}
                        className="text-gray-400 hover:text-red-400 p-1.5 hover:bg-red-500/10 transition-colors">
                        <MdDelete className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center py-16 text-gray-400">No enquiries found.</div>}
          </div>
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="bg-white border border-gray-200 overflow-hidden self-start">
            <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c]" />
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-heading font-bold text-gray-900 text-lg leading-tight">{selected.name}</h3>
                  <p className="text-gray-400 text-xs mt-0.5">{formatDate(selected)}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-900 transition-colors p-1 shrink-0">
                  <MdClose className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2.5 text-sm mb-5">
                {[
                  { label: 'Phone',  value: selected.phone,  href: `tel:${selected.phone}` },
                  { label: 'Email',  value: selected.email,  href: `mailto:${selected.email}` },
                  { label: 'City',   value: selected.city },
                  { label: 'Type',   value: selected.type },
                  { label: 'Budget', value: selected.budget },
                ].map(({ label, value, href }) => (
                  <div key={label} className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <span className="text-gray-400 text-xs uppercase tracking-widest shrink-0">{label}</span>
                    {href
                      ? <a href={href} className="text-[#c9a84c] hover:text-[#f0c040] transition-colors text-xs text-right break-all">{value}</a>
                      : <span className="text-gray-900 text-xs text-right">{value}</span>}
                  </div>
                ))}
              </div>

              {selected.message && (
                <div className="bg-gray-50 border border-gray-200 p-3.5 mb-4">
                  <p className="text-gray-400 text-xs uppercase tracking-widest mb-1.5">Message</p>
                  <p className="text-gray-600 text-sm leading-relaxed">{selected.message}</p>
                </div>
              )}

              <div className="mb-4">
                <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">Update Status</p>
                <div className="flex gap-2">
                  {['New', 'Contacted', 'Closed'].map(s => (
                    <button key={s} onClick={() => handleStatusChange(selected.id, s)}
                      className={`flex-1 text-xs font-bold tracking-widest uppercase py-2 border transition-all ${
                        selected.status === s ? statusStyle[s] : 'border-gray-200 text-gray-400 hover:border-gray-300'
                      }`}>{s}</button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <a href={`tel:${selected.phone}`}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase py-2.5 hover:opacity-90 transition-opacity">
                  <MdOutlinePhone className="w-3.5 h-3.5" />
                  Call
                </a>
                <a href={`https://wa.me/${selected.phone.replace(/\D/g,'')}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-green-700/20 border border-green-600/40 text-green-400 font-bold text-xs tracking-widest uppercase py-2.5 hover:bg-green-700/30 transition-colors">
                  <FaWhatsapp className="w-3.5 h-3.5" />
                  WA
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 bg-red-500/10 flex items-center justify-center text-red-400 mx-auto mb-4">
              <MdDelete className="w-7 h-7" />
            </div>
            <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">Delete Enquiry?</h3>
            <p className="text-gray-400 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700 transition-colors">Delete</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-400 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
