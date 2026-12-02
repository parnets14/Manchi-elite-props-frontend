import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { MdErrorOutline, MdCheck, MdOutlineWarningAmber } from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

export default function AdminSettings() {
  const { settings, updateSettings, deleteEnquiry, enquiries } = useData();
  const { admin } = useAuth();

  const [saving,       setSaving]       = useState(false);
  const [saved,        setSaved]        = useState('');   // which section saved
  const [saveErr,      setSaveErr]      = useState('');
  const [site,         setSite]         = useState({ ...settings });
  const [passwords,    setPasswords]    = useState({ current: '', newPass: '', confirm: '' });
  const [pwError,      setPwError]      = useState('');
  const [pwSaved,      setPwSaved]      = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [clearing,     setClearing]     = useState(false);

  // Keep site form in sync when settings load from API
  useEffect(() => { setSite({ ...settings }); }, [settings]);

  const flash = (section) => {
    setSaved(section);
    setTimeout(() => setSaved(''), 3000);
  };

  const handleSaveSite = async () => {
    setSaving(true);
    setSaveErr('');
    try {
      await updateSettings(site);
      flash('site');
    } catch (err) {
      setSaveErr(err.response?.data?.message || 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = () => {
    if (!passwords.current || !passwords.newPass) { setPwError('All fields required.'); return; }
    if (passwords.newPass !== passwords.confirm)   { setPwError('Passwords do not match.'); return; }
    if (passwords.newPass.length < 6)              { setPwError('Password must be at least 6 characters.'); return; }
    // TODO: wire to PATCH /api/auth/password once backend endpoint is added
    setPwError('');
    setPasswords({ current: '', newPass: '', confirm: '' });
    setPwSaved(true);
    setTimeout(() => setPwSaved(false), 3000);
  };

  const handleClearEnquiries = async () => {
    setClearing(true);
    try {
      await Promise.all(enquiries.map(e => deleteEnquiry(e.id)));
      flash('clear');
    } finally {
      setClearing(false);
      setClearConfirm(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">

      {/* Site Information */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] to-[#c9a84c]" />
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-heading font-bold text-gray-900">Site Information</h3>
          <p className="text-gray-400 text-xs mt-0.5">These values appear on the live website (footer & contact page)</p>
        </div>
        <div className="p-6 space-y-4">
          {saveErr && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 px-4 py-3">
              <MdErrorOutline className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-red-500 text-sm">{saveErr}</p>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: 'Site Name',  key: 'siteName' },
              { label: 'Tagline',    key: 'tagline',  span: true },
              { label: 'Phone',      key: 'phone' },
              { label: 'Email',      key: 'email' },
              { label: 'WhatsApp',   key: 'whatsapp' },
              { label: 'Address',    key: 'address',  span: true },
            ].map(({ label, key, span }) => (
              <div key={key} className={span ? 'sm:col-span-2' : ''}>
                <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">{label}</label>
                <input type="text" value={site[key] || ''}
                  onChange={e => setSite({ ...site, [key]: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-900 px-4 py-3 outline-none focus:border-gold text-sm" />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={handleSaveSite} disabled={saving}
              className="flex items-center gap-2 bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-6 py-3 hover:opacity-90 transition-opacity disabled:opacity-60">
              {saving ? (
                <>
                  <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" />
                  Saving…
                </>
              ) : 'Save Site Info'}
            </button>
            {saved === 'site' && (
              <span className="flex items-center gap-1.5 text-green-500 text-sm">
                <MdCheck className="w-4 h-4" />
                Saved
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Admin Profile (display-only — from JWT) */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-heading font-bold text-gray-900">Admin Profile</h3>
          <p className="text-gray-400 text-xs mt-0.5">Your current login account</p>
        </div>
        <div className="p-6 grid sm:grid-cols-2 gap-4">
          {[
            { label: 'Name',  value: admin?.name  || '—' },
            { label: 'Email', value: admin?.email || '—' },
            { label: 'Role',  value: admin?.role  || '—' },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-gray-400 text-xs tracking-widest uppercase mb-1">{label}</p>
              <p className="text-gray-900 text-sm font-medium">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-heading font-bold text-gray-900">Change Password</h3>
          <p className="text-gray-400 text-xs mt-0.5">Update your admin login password</p>
        </div>
        <div className="p-6 space-y-4">
          {pwError && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 px-4 py-3">
              <p className="text-red-500 text-sm">{pwError}</p>
            </div>
          )}
          {[
            { label: 'Current Password', key: 'current' },
            { label: 'New Password',     key: 'newPass' },
            { label: 'Confirm Password', key: 'confirm' },
          ].map(({ label, key }) => (
            <div key={key}>
              <label className="block text-gray-400 text-xs tracking-widest uppercase mb-1.5">{label}</label>
              <input type="password" value={passwords[key]}
                onChange={e => setPasswords({ ...passwords, [key]: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 px-4 py-3 outline-none focus:border-gold text-sm" />
            </div>
          ))}
          <div className="flex items-center gap-4">
            <button onClick={handlePasswordChange}
              className="bg-gradient-to-r from-[#f0c040] to-[#c9a84c] text-[#0d0d0d] font-heading font-black text-xs tracking-widest uppercase px-6 py-3 hover:opacity-90 transition-opacity">
              Update Password
            </button>
            {pwSaved && (
              <span className="flex items-center gap-1.5 text-green-500 text-sm">
                <MdCheck className="w-4 h-4" />
                Password updated
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white border border-red-500/20 overflow-hidden">
        <div className="px-6 py-4 border-b border-red-500/10">
          <h3 className="font-heading font-bold text-red-400">Danger Zone</h3>
        </div>
        <div className="p-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-gray-900 font-semibold text-sm">Clear All Enquiries</p>
            <p className="text-gray-400 text-xs mt-0.5">Permanently delete all enquiry data. This cannot be undone.</p>
          </div>
          <button onClick={() => setClearConfirm(true)}
            className="border border-red-500/30 text-red-400 font-bold text-xs tracking-widest uppercase px-5 py-2.5 hover:bg-red-500/10 transition-colors whitespace-nowrap">
            Clear Data
          </button>
        </div>
      </div>

      {/* Clear Confirm Modal */}
      {clearConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-red-500/30 w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 bg-red-500/10 flex items-center justify-center text-red-400 mx-auto mb-4">
              <MdOutlineWarningAmber className="w-7 h-7" />
            </div>
            <h3 className="font-heading text-lg font-bold text-gray-900 mb-2">Clear All Enquiries?</h3>
            <p className="text-gray-400 text-sm mb-6">This will permanently delete all {enquiries.length} enquiries.</p>
            <div className="flex gap-3">
              <button onClick={handleClearEnquiries} disabled={clearing}
                className="flex-1 bg-red-600 text-white font-bold text-xs tracking-widest uppercase py-3 hover:bg-red-700 transition-colors disabled:opacity-60">
                {clearing ? 'Clearing…' : 'Clear All'}
              </button>
              <button onClick={() => setClearConfirm(false)} disabled={clearing}
                className="flex-1 border border-gray-300 text-gray-500 font-bold text-xs tracking-widest uppercase py-3 hover:border-gray-400 transition-colors disabled:opacity-60">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
