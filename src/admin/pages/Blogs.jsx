import { useState, useRef, useEffect, useCallback } from 'react';
import { useData } from '../context/DataContext';
import { uploadAPI } from '../../services/api';
import {
  MdAdd, MdEdit, MdDelete, MdClose, MdUpload, MdErrorOutline, MdStar,
  MdFormatBold, MdFormatItalic, MdFormatUnderlined, MdNotes,
  MdFormatListBulleted, MdFormatListNumbered, MdFormatIndentIncrease, MdFormatIndentDecrease,
} from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

const CATEGORIES = [
  { label: 'Market Trends',     key: 'market' },
  { label: 'Investment Tips',   key: 'investment' },
  { label: 'Home Buying Guide', key: 'guide' },
  { label: 'NRI Corner',        key: 'nri' },
  { label: 'Project News',      key: 'news' },
];

const catColor = {
  'Market Trends':      'bg-blue-500/15 text-blue-400',
  'Investment Tips':    'bg-[#c9a84c]/15 text-[#c9a84c]',
  'Home Buying Guide':  'bg-green-500/15 text-green-400',
  'NRI Corner':         'bg-purple-500/15 text-purple-400',
  'Project News':       'bg-red-500/15 text-red-400',
};

const EMPTY = {
  title: '', category: 'Market Trends', categoryKey: 'market',
  author: '', authorRole: '', status: 'Published',
  img: '', excerpt: '', content: '', tags: '', readTime: '5 min read', featured: false,
};

const inp = "w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 px-4 py-2.5 outline-none focus:border-[#c9a84c] text-sm transition-colors";
const sel = "w-full bg-gray-50 border border-gray-300 text-gray-900 px-4 py-2.5 outline-none focus:border-[#c9a84c] text-sm transition-colors";

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const blogDate = (b) => {
  const raw = b.createdAt || b.date;
  if (!raw) return '—';
  const d = new Date(raw);
  return isNaN(d) ? String(raw) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

/* ─── Simple WYSIWYG editor ─────────────────────────────────────────────────── */
const TOOLBAR = [
  { cmd: 'bold',        icon: <MdFormatBold className="w-4 h-4" />,        title: 'Bold' },
  { cmd: 'italic',      icon: <MdFormatItalic className="w-4 h-4" />,      title: 'Italic' },
  { cmd: 'underline',   icon: <MdFormatUnderlined className="w-4 h-4" />,  title: 'Underline' },
  { type: 'sep' },
  { cmd: 'formatBlock', value: 'h2', icon: 'H2',         title: 'Heading 2' },
  { cmd: 'formatBlock', value: 'h3', icon: 'H3',         title: 'Heading 3' },
  { cmd: 'formatBlock', value: 'p',  icon: <MdNotes className="w-4 h-4" />,  title: 'Paragraph' },
  { type: 'sep' },
  { cmd: 'insertUnorderedList',   icon: <MdFormatListBulleted className="w-4 h-4" />, title: 'Bullet list' },
  { cmd: 'insertOrderedList',     icon: <MdFormatListNumbered className="w-4 h-4" />, title: 'Numbered list' },
  { type: 'sep' },
  { cmd: 'indent',      icon: <MdFormatIndentIncrease className="w-4 h-4" />,  title: 'Indent' },
  { cmd: 'outdent',     icon: <MdFormatIndentDecrease className="w-4 h-4" />,  title: 'Outdent' },
];

const TEXT_COLORS = [
  '#111827', '#4b5563', '#9ca3af', '#c9a84c', '#b45309',
  '#dc2626', '#ea580c', '#16a34a', '#2563eb', '#7c3aed',
];

function ColorPicker({ onPick, onOpen }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('#c9a84c');
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const pick = (c) => { setCurrent(c || current); onPick(c); setOpen(false); };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        title="Text color"
        onMouseDown={e => { e.preventDefault(); onOpen(); setOpen(o => !o); }}
        className="px-2 py-1 text-xs text-gray-600 hover:bg-[#c9a84c]/15 rounded transition-colors min-w-[28px] flex flex-col items-center leading-none font-bold"
      >
        A
        <span className="block w-4 h-1 mt-0.5 rounded-sm" style={{ backgroundColor: current }} />
      </button>
      {open && (
        <div className="absolute z-20 top-full left-0 mt-1 bg-white border border-gray-200 shadow-lg p-2 w-[164px]">
          <div className="grid grid-cols-5 gap-1.5 mb-2">
            {TEXT_COLORS.map(c => (
              <button
                key={c}
                type="button"
                title={c}
                onMouseDown={e => { e.preventDefault(); pick(c); }}
                className="w-6 h-6 rounded-sm border border-gray-200 hover:scale-110 transition-transform"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 border-t border-gray-100 pt-2">
            <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
              <input
                type="color"
                value={current}
                onChange={e => pick(e.target.value)}
                className="w-6 h-6 p-0 border-0 cursor-pointer bg-transparent"
              />
              Custom
            </label>
            <button
              type="button"
              onMouseDown={e => { e.preventDefault(); pick(null); }}
              className="ml-auto text-xs text-gray-500 hover:text-[#c9a84c]"
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RichEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const isInternalChange = useRef(false);
  const savedRange = useRef(null);

  // Remember the selection so the native color input (which takes focus) can still apply to it
  const saveSelection = useCallback(() => {
    const sel = window.getSelection();
    if (sel?.rangeCount && editorRef.current?.contains(sel.anchorNode)) {
      savedRange.current = sel.getRangeAt(0).cloneRange();
    }
  }, []);

  const applyColor = useCallback((color) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    if (savedRange.current) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
    document.execCommand('styleWithCSS', false, true);
    // null = reset to the editor's default text color
    document.execCommand('foreColor', false, color || getComputedStyle(el).color);
    document.execCommand('styleWithCSS', false, false);
    saveSelection();
    onChange(el.innerHTML);
  }, [onChange, saveSelection]);

  // Set initial content once when modal opens
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      isInternalChange.current = true;
      el.innerHTML = value || '';
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // only on mount

  const run = useCallback((cmd, value) => {
    document.execCommand(cmd, false, value ?? null);
    editorRef.current?.focus();
  }, []);

  const handleInput = () => {
    isInternalChange.current = false;
    onChange(editorRef.current?.innerHTML || '');
  };

  return (
    <div className="border border-gray-300 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 bg-gray-50 border-b border-gray-200 px-2 py-1.5">
        {TOOLBAR.map((btn, i) =>
          btn.type === 'sep' ? (
            <span key={i} className="w-px h-5 bg-gray-300 mx-1" />
          ) : (
            <button
              key={i}
              type="button"
              title={btn.title}
              onMouseDown={e => { e.preventDefault(); run(btn.cmd, btn.value); }}
              className="px-2 py-1 text-xs text-gray-600 hover:bg-[#c9a84c]/15 hover:text-[#c9a84c] rounded transition-colors min-w-[28px] text-center font-medium"
            >
              {btn.icon}
            </button>
          )
        )}
        <span className="w-px h-5 bg-gray-300 mx-1" />
        <ColorPicker onOpen={saveSelection} onPick={applyColor} />
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        className="min-h-[220px] max-h-[340px] overflow-y-auto px-4 py-3 text-sm text-gray-800 outline-none
          [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-gray-900 [&_h2]:mt-3 [&_h2]:mb-1
          [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-gray-800 [&_h3]:mt-2 [&_h3]:mb-1
          [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1
          [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1
          [&_p]:mb-2 [&_strong]:font-bold [&_em]:italic [&_u]:underline
          leading-relaxed"
        data-placeholder="Write your article here…"
      />
    </div>
  );
}

/* ─── Main component ────────────────────────────────────────────────────────── */
export default function AdminBlogs() {
  const { blogs, addBlog, updateBlog, deleteBlog } = useData();
  const [showModal,    setShowModal]    = useState(false);
  const [editItem,     setEditItem]     = useState(null);
  const [form,         setForm]         = useState(EMPTY);
  const [deleteId,     setDeleteId]     = useState(null);
  const [imgUploading, setImgUploading] = useState(false);
  const [imgError,     setImgError]     = useState('');
  const [saving,       setSaving]       = useState(false);
  const fileInputRef = useRef(null);

  const sf = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openAdd = () => {
    setForm(EMPTY); setEditItem(null);
    setImgError(''); setSaving(false);
    setShowModal(true);
  };
  const openEdit = (b) => {
    setForm({ ...b, tags: Array.isArray(b.tags) ? b.tags.join(', ') : (b.tags || '') });
    setEditItem(b.id);
    setImgError(''); setSaving(false);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.author.trim()) return;
    setSaving(true);
    try {
      const catObj = CATEGORIES.find(c => c.label === form.category) || CATEGORIES[0];
      const data = {
        ...form,
        categoryKey: catObj.key,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      editItem ? await updateBlog({ ...data, id: editItem }) : await addBlog(data);
      setShowModal(false);
    } finally {
      setSaving(false);
    }
  };

  /* ── Image upload ── */
  const handleImageFile = async (file) => {
    if (!file) return;
    setImgError('');
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) { setImgError('Only JPG, PNG, WebP or GIF allowed.'); return; }
    if (file.size > 5 * 1024 * 1024)  { setImgError('Image must be under 5 MB.'); return; }
    setImgUploading(true);
    try {
      const res = await uploadAPI.upload(file);
      sf('img', res.data.url);
    } catch { setImgError('Upload failed. Please try again.'); }
    finally  { setImgUploading(false); }
  };
  const handleDrop = (e) => { e.preventDefault(); handleImageFile(e.dataTransfer.files?.[0]); };

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-gray-900">Blog Posts</h2>
          <p className="text-gray-400 text-sm mt-0.5">
            {blogs.length} posts
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-4 py-2.5 hover:opacity-90 transition-opacity self-start whitespace-nowrap">
          <MdAdd className="w-4 h-4" />
          New Post
        </button>
      </div>

      {/* ── Mobile Cards ── */}
      <div className="sm:hidden space-y-3">
        {blogs.map(b => (
          <div key={b.id} className="bg-white border border-gray-200 p-4">
            <div className="flex items-start gap-3 mb-2">
              {b.img && <img src={b.img.startsWith('/uploads') ? `https://manchi-elite-props-backend.onrender.com${b.img}` : b.img} alt="" className="w-12 h-12 object-cover shrink-0 opacity-80" />}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  {b.featured && <MdStar className="text-[#c9a84c] text-xs" />}
                  <p className="text-gray-900 font-semibold text-sm leading-snug line-clamp-2">{b.title}</p>
                </div>
                <p className="text-gray-400 text-xs">{b.author} · {blogDate(b)}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 mt-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-bold px-2 py-0.5 ${catColor[b.category] || 'bg-gray-100 text-gray-500'}`}>{b.category}</span>
                <span className="text-gray-400 text-xs">{(b.views || 0).toLocaleString()} views</span>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => openEdit(b)} className="p-2 text-gray-400 hover:text-[#c9a84c] hover:bg-[#c9a84c]/10 transition-colors">
                  <MdEdit className="w-4 h-4" />
                </button>
                <button onClick={() => setDeleteId(b.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <MdDelete className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {blogs.length === 0 && <div className="text-center py-16 text-gray-400 bg-white border border-gray-200">No blog posts yet.</div>}
      </div>

      {/* ── Desktop Table ── */}
      <div className="hidden sm:block bg-white border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {['Title','Category','Author','Date','Views','Actions'].map(h => (
                  <th key={h} className="text-left text-gray-400 text-xs font-medium px-5 py-4 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {blogs.map(b => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 max-w-[260px]">
                    <div className="flex items-center gap-2">
                      {b.featured && <MdStar className="text-[#c9a84c] text-xs shrink-0" />}
                      <p className="text-gray-900 font-medium leading-snug line-clamp-2">{b.title}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 ${catColor[b.category] || 'bg-gray-100 text-gray-500'}`}>{b.category}</span>
                  </td>
                  <td className="px-5 py-4 text-gray-500 whitespace-nowrap">{b.author}</td>
                  <td className="px-5 py-4 text-gray-500 whitespace-nowrap text-xs">{blogDate(b)}</td>
                  <td className="px-5 py-4 text-gray-500 text-xs">{(b.views || 0).toLocaleString()}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(b)} className="text-gray-400 hover:text-[#c9a84c] p-1.5 hover:bg-[#c9a84c]/10 transition-colors">
                        <MdEdit className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteId(b.id)} className="text-gray-400 hover:text-red-400 p-1.5 hover:bg-red-500/10 transition-colors">
                        <MdDelete className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {blogs.length === 0 && <div className="text-center py-16 text-gray-400">No blog posts yet.</div>}
        </div>
      </div>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowModal(false)}>
          <div className="bg-white border border-gray-300 w-full sm:max-w-2xl max-h-[94vh] flex flex-col rounded-t-xl sm:rounded-none overflow-hidden"
            onClick={e => e.stopPropagation()}>

            <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c] shrink-0" />

            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 shrink-0">
              <h3 className="font-heading text-base font-bold text-gray-900">{editItem ? 'Edit Post' : 'New Blog Post'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-900 p-1 transition-colors">
                <MdClose className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">

              {/* Title */}
              <Field label="Title *">
                <input type="text" placeholder="Post title…" value={form.title}
                  onChange={e => sf('title', e.target.value)} className={inp} />
              </Field>

              {/* Category + Read Time / Author + Role */}
              <div className="grid grid-cols-2 gap-4">
                <Field label="Category">
                  <select value={form.category} onChange={e => sf('category', e.target.value)} className={sel}>
                    {CATEGORIES.map(c => <option key={c.key}>{c.label}</option>)}
                  </select>
                </Field>
                <Field label="Read Time">
                  <input type="text" placeholder="5 min read" value={form.readTime}
                    onChange={e => sf('readTime', e.target.value)} className={inp} />
                </Field>
                <Field label="Author *">
                  <input type="text" placeholder="Author name" value={form.author}
                    onChange={e => sf('author', e.target.value)} className={inp} />
                </Field>
                <Field label="Author Role">
                  <input type="text" placeholder="e.g. Investment Advisor" value={form.authorRole}
                    onChange={e => sf('authorRole', e.target.value)} className={inp} />
                </Field>
              </div>

              {/* Cover Image */}
              <Field label="Cover Image">
                <input ref={fileInputRef} type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={e => handleImageFile(e.target.files?.[0])} />

                {form.img ? (
                  <div className="relative group border border-gray-300 overflow-hidden">
                    <img
                      src={form.img.startsWith('/uploads') ? `https://manchi-elite-props-backend.onrender.com${form.img}` : form.img}
                      alt="Cover preview" className="w-full h-40 object-cover"
                      onError={e => { e.target.style.display = 'none'; }} />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button type="button" onClick={() => fileInputRef.current?.click()}
                        className="bg-white text-gray-900 text-xs font-bold px-3 py-1.5 hover:bg-gray-100 transition-colors">Replace</button>
                      <button type="button" onClick={() => { sf('img', ''); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                        className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 hover:bg-red-700 transition-colors">Remove</button>
                    </div>
                    {imgUploading && (
                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <AiOutlineLoading3Quarters className="w-6 h-6 animate-spin text-[#c9a84c]" />
                      </div>
                    )}
                  </div>
                ) : (
                  <div onDragOver={e => e.preventDefault()} onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 hover:border-[#c9a84c] transition-colors cursor-pointer p-6 flex flex-col items-center justify-center gap-2 text-center">
                    {imgUploading ? (
                      <>
                        <AiOutlineLoading3Quarters className="w-8 h-8 animate-spin text-[#c9a84c]" />
                        <p className="text-sm text-gray-500">Uploading…</p>
                      </>
                    ) : (
                      <>
                        <MdUpload className="w-8 h-8 text-gray-400" />
                        <p className="text-sm font-medium text-gray-700">Click to upload or drag & drop</p>
                        <p className="text-xs text-gray-400">JPG, PNG, WebP, GIF · Max 5 MB</p>
                      </>
                    )}
                  </div>
                )}
                {imgError && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <MdErrorOutline className="w-3.5 h-3.5 shrink-0" />
                    {imgError}
                  </p>
                )}
              </Field>

              {/* Excerpt */}
              <Field label="Excerpt">
                <textarea rows={2} placeholder="Short summary shown on blog page…" value={form.excerpt}
                  onChange={e => sf('excerpt', e.target.value)} className={`${inp} resize-none`} />
              </Field>

              {/* Content — simple WYSIWYG */}
              <Field label="Content">
                <RichEditor
                  key={editItem ?? 'new'}
                  value={form.content}
                  onChange={v => sf('content', v)}
                />
              </Field>

              {/* Tags */}
              <Field label="Tags (comma-separated)">
                <input type="text" placeholder="Bangalore, Investment, 2025" value={form.tags}
                  onChange={e => sf('tags', e.target.value)} className={inp} />
              </Field>

              {/* Featured */}
              <div className="flex items-center">
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className={`w-10 h-5 rounded-full transition-colors ${form.featured ? 'bg-[#c9a84c]' : 'bg-gray-200'} relative shrink-0`}
                    onClick={() => sf('featured', !form.featured)}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${form.featured ? 'left-5' : 'left-0.5'}`} />
                  </div>
                  <span className="text-gray-500 text-sm">Featured</span>
                </label>
              </div>

            </div>

            {/* Footer buttons */}
            <div className="flex gap-3 px-5 py-4 border-t border-gray-200 shrink-0">
              <button onClick={handleSave} disabled={saving || imgUploading}
                className="flex-1 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase py-3 hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {saving && (
                  <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" />
                )}
                {editItem ? 'Save Changes' : 'Create Post'}
              </button>
              <button onClick={() => setShowModal(false)}
                className="px-5 border border-gray-300 text-gray-500 text-xs font-bold tracking-widest uppercase hover:border-gray-400 hover:text-gray-900 transition-all">
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center">
            <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">Delete Post?</h3>
            <p className="text-gray-400 text-sm mb-6">This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => { deleteBlog(deleteId); setDeleteId(null); }}
                className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700 transition-colors">Delete</button>
              <button onClick={() => setDeleteId(null)}
                className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-400 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
