import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../../assets/logo.png';
import { MdErrorOutline, MdOutlineEmail, MdOutlineLock, MdOutlineVisibility, MdOutlineVisibilityOff, MdOutlineLogin, MdArrowBack } from 'react-icons/md';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';

export default function AdminLogin() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form,     setForm]     = useState({ email: '', password: '' });
  const [error,    setError]    = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(form.email, form.password);
    if (result.ok) navigate('/admin/dashboard');
    else setError(result.message);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=80')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d0d0d]/90 via-[#0d0d0d]/70 to-transparent" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <img src={logo} alt="MEP" className="h-20 w-auto object-contain" style={{ mixBlendMode: 'screen' }} />
          <div>
            <p className="text-gold tracking-[0.3em] uppercase text-xs mb-4">Admin Control Panel</p>
            <h2 className="font-heading text-4xl font-black text-white leading-tight mb-4">
              Manage Your<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f0c040] to-[#c9a84c]">Real Estate Empire</span>
            </h2>
            <p className="text-white/50 text-sm leading-relaxed max-w-sm">
              Control projects, manage enquiries, publish blog posts, and track your business performance — all from one place.
            </p>
            <div className="flex gap-8 mt-8">
              {[{ val: '500+', lbl: 'Clients' }, { val: '120+', lbl: 'Projects' }, { val: '15+', lbl: 'Years' }].map(({ val, lbl }) => (
                <div key={lbl}>
                  <p className="font-heading font-black text-gold text-2xl">{val}</p>
                  <p className="text-white/40 text-xs uppercase tracking-widest">{lbl}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-white/20 text-xs">© {new Date().getFullYear()} Manchi Elite Props. All rights reserved.</p>
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <img src={logo} alt="MEP" className="h-20 w-auto mx-auto object-contain" />
          </div>

          <div className="bg-white border border-gray-200 relative overflow-hidden shadow-sm">
            <div className="h-1 w-full bg-gradient-to-r from-[#f0c040] via-[#c9a84c] to-[#a07830]" />
            <div className="p-8 md:p-10">
              <div className="mb-8">
                <h1 className="font-heading text-2xl font-bold text-gray-900 mb-1">Welcome Back</h1>
                <p className="text-gray-400 text-sm">Sign in to your admin account</p>
              </div>

              {error && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-200 px-4 py-3 mb-6">
                  <MdErrorOutline className="w-4 h-4 text-red-400 shrink-0" />
                  <p className="text-red-500 text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-gray-400 text-xs tracking-widest uppercase mb-2">Email</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <MdOutlineEmail className="w-4 h-4" />
                    </span>
                    <input
                      id="email" type="email" required autoComplete="email"
                      value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="admin@manchieliteprops.com"
                      className="w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 pl-11 pr-4 py-3.5 outline-none focus:border-gold transition-colors duration-300 text-sm"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="block text-gray-400 text-xs tracking-widest uppercase mb-2">Password</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <MdOutlineLock className="w-4 h-4" />
                    </span>
                    <input
                      id="password" type={showPass ? 'text' : 'password'} required autoComplete="current-password"
                      value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="Enter password"
                      className="w-full bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-400 pl-11 pr-12 py-3.5 outline-none focus:border-gold transition-colors duration-300 text-sm"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200">
                      {showPass
                        ? <MdOutlineVisibilityOff className="w-4 h-4" />
                        : <MdOutlineVisibility className="w-4 h-4" />
                      }
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-[#f0c040] via-[#c9a84c] to-[#a07830] text-[#0d0d0d] font-heading font-black tracking-widest uppercase py-4 text-sm hover:opacity-90 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      <MdOutlineLogin className="w-4 h-4" />
                      Sign In to Admin
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-200 flex items-center justify-between text-xs text-gray-400">
                <span>Default: admin@manchieliteprops.com</span>
                <a href="/" className="hover:text-[#c9a84c] transition-colors duration-200 flex items-center gap-1">
                  <MdArrowBack className="w-3 h-3" />
                  Back to Site
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
