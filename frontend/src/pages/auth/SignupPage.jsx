import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { User, Mail, Lock, Eye, EyeOff, Zap, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SignupPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [showPass, setShowPass] = useState(false);
  const { signup, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await signup(form);
      toast.success('Account created! Welcome to Vyntra.');
      navigate(user.role === 'admin' ? '/admin' : '/app');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#080c14] flex">
      {/* left branding panel */}
      <div className="hidden lg:flex lg:w-[52%] relative flex-col justify-between p-12 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-violet-600/15 blur-[90px]" />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-cyan-500/15 blur-[80px]" />
        </div>
        <div className="flex items-center gap-2 z-10">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-extrabold text-2xl gradient-text">Vyntra</span>
        </div>
        <div className="z-10 space-y-4">
          <h2 className="text-4xl font-black text-white leading-tight">
            Your events,<br />
            <span className="gradient-text">amplified.</span>
          </h2>
          {["Free to get started","QR tickets in seconds","Analytics dashboard included"].map((t) => (
            <div key={t} className="flex items-center gap-2 text-slate-300">
              <div className="w-5 h-5 rounded-full bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center">
                <Shield size={11} className="text-cyan-300" />
              </div>
              <span className="text-sm">{t}</span>
            </div>
          ))}
        </div>
        <p className="text-slate-600 text-sm z-10">© 2026 Vyntra Inc.</p>
      </div>

      {/* right form panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <div className="flex items-center gap-2 lg:hidden mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-extrabold text-xl gradient-text">Vyntra</span>
            </div>
            <h1 className="text-3xl font-bold text-white">Create your account</h1>
            <p className="text-slate-400 mt-1 text-sm">Join thousands of event creators on Vyntra</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input className="input-modern pl-10" name="name" placeholder="Full name" required value={form.name} onChange={handleChange} />
            </div>

            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input className="input-modern pl-10" name="email" type="email" placeholder="you@email.com" required value={form.email} onChange={handleChange} />
            </div>

            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                className="input-modern pl-10 pr-12"
                name="password" type={showPass ? 'text' : 'password'}
                placeholder="Password (min 6 chars)" minLength="6" required
                value={form.password} onChange={handleChange}
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* role picker */}
            <div className="grid grid-cols-2 gap-3">
              {['user','admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm({ ...form, role: r })}
                  className={`rounded-xl border py-3 text-sm font-medium transition-all ${
                    form.role === r
                      ? 'border-cyan-400 bg-cyan-400/10 text-cyan-300'
                      : 'border-slate-700 bg-white/5 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {r === 'user' ? '🎟 Attendee' : '🎪 Organizer'}
                </button>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              type="submit" disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading
                ? <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                : 'Create account'
              }
            </motion.button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link className="text-cyan-400 font-medium hover:text-cyan-300 transition" to="/login">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default SignupPage;
