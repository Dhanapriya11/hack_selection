import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CalendarDays, QrCode, BarChart3, Zap } from 'lucide-react';

const features = [
  { icon: CalendarDays, title: 'Smart Events', desc: 'Create and manage events with ease' },
  { icon: QrCode,       title: 'QR Tickets',  desc: 'Instant digital tickets & scanning' },
  { icon: BarChart3,    title: 'Analytics',    desc: 'Real-time insights & heatmaps' },
  { icon: Zap,          title: 'Fast & Secure',desc: 'JWT-secured, lightning-fast API' },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const OnboardingPage = () => (
  <div className="min-h-screen bg-[#080c14] bg-hero-mesh text-white overflow-hidden flex flex-col">
    {/* floating orbs */}
    <div className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute top-[-10%] left-[-5%] w-[520px] h-[520px] rounded-full bg-cyan-500/10 blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[520px] h-[520px] rounded-full bg-violet-600/10 blur-[100px]" />
    </div>

    {/* navbar */}
    <header className="flex items-center justify-between px-6 md:px-12 py-5">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center">
          <Zap size={16} className="text-white" />
        </div>
        <span className="font-extrabold text-xl gradient-text">Vyntra</span>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition">Log in</Link>
        <Link to="/signup" className="btn-primary text-sm px-4 py-2">Get Started</Link>
      </div>
    </header>

    {/* hero */}
    <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <span className="badge bg-cyan-400/10 text-cyan-300 border border-cyan-400/20 mb-5">
          ✦ Smart Event Management
        </span>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.08] max-w-4xl mx-auto">
          Manage Events{' '}
          <span className="gradient-text">Like a Pro</span>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Vyntra combines AI recommendations, QR ticketing, and real-time analytics
          into one beautifully crafted platform.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link to="/signup" className="btn-primary px-8 py-3 text-base">
            Start for free
          </Link>
          <Link
            to="/login"
            className="btn-ghost px-8 py-3 text-base text-white border-white/20 hover:border-white/40"
          >
            Sign in
          </Link>
        </div>
      </motion.div>

      {/* feature cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-20 max-w-5xl w-full"
      >
        {features.map((f) => (
          <motion.div key={f.title} variants={item} className="glow-card p-5 text-left">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 border border-white/10 flex items-center justify-center mb-3">
              <f.icon size={20} className="text-cyan-300" />
            </div>
            <p className="font-semibold">{f.title}</p>
            <p className="text-sm text-slate-400 mt-1">{f.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </main>

    <footer className="text-center py-6 text-xs text-slate-600">
      © 2026 Vyntra. Built for hackers.
    </footer>
  </div>
);

export default OnboardingPage;
