import { useState } from 'react';
import { MdClose, MdCheck } from 'react-icons/md';
import { enquiriesAPI } from '../services/api';
import { digitsOnly } from '../utils/projectUtils';

export default function CallBackModal({ project, onClose }) {
  const [form, setForm] = useState({ name: '', phone: '' });
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setErr('Please enter your name.');
    if (digitsOnly(form.phone).length < 10) return setErr('Please enter a valid 10-digit phone number.');
    setErr(''); setState('sending');
    try {
      await enquiriesAPI.create({
        name: form.name.trim(),
        phone: form.phone.trim(),
        type: project.type,
        city: project.location,
        message: `Call back request for ${project.name}`,
      });
      setState('done');
    } catch {
      setState('error');
      setErr('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-md rounded-xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="h-1 bg-gold-gradient" />
        <div className="flex items-start justify-between p-6 pb-2">
          <div>
            <p className="text-gold text-xs font-bold tracking-widest uppercase mb-1">Get a Call Back</p>
            <h3 className="font-heading text-xl font-bold text-gray-900">{project.name}</h3>
            <p className="text-gray-500 text-sm">{project.location}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 p-1"><MdClose className="w-5 h-5" /></button>
        </div>

        {state === 'done' ? (
          <div className="p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-3">
              <MdCheck className="w-7 h-7" />
            </div>
            <p className="font-semibold text-gray-900">Thank you!</p>
            <p className="text-gray-500 text-sm mt-1">Our advisor will call you shortly.</p>
            <button onClick={onClose} className="btn-gold mt-5 py-2.5 px-6 text-xs">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="p-6 pt-4 space-y-3">
            <input type="text" placeholder="Your Name" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-4 py-3 text-sm outline-none focus:border-gold" />
            <input type="tel" placeholder="Phone Number" value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-4 py-3 text-sm outline-none focus:border-gold" />
            {err && <p className="text-red-500 text-xs">{err}</p>}
            <button type="submit" disabled={state === 'sending'}
              className="w-full bg-gold-gradient text-white font-bold text-sm tracking-wider uppercase py-3 rounded-md hover:opacity-90 disabled:opacity-60">
              {state === 'sending' ? 'Sending…' : 'Request Call Back'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
