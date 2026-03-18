import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, CalendarDays, MapPin, Sparkles, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import SkeletonCard from '../../components/ui/SkeletonCard';

const categoryColors = {
  Tech:     'bg-cyan-500/15 text-cyan-300 border-cyan-400/25',
  Music:    'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/25',
  Business: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
  General:  'bg-slate-500/15 text-slate-300 border-slate-400/25',
};

const EventListPage = () => {
  const [events, setEvents] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const [evtsRes, recoRes] = await Promise.all([
          api.get('/events'),
          api.get('/admin/recommendations')
        ]);
        setEvents(evtsRes.data.events);
        setRecommendations(recoRes.data.recommendations || []);
      } catch {
        toast.error('Failed to load events');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const categories = useMemo(
    () => ['All', ...new Set(events.map((e) => e.category || 'General'))],
    [events]
  );

  const filtered = events.filter((event) => {
    const matchSearch = event.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || event.category === category;
    return matchSearch && matchCat;
  });

  return (
    <section className="space-y-6">
      {/* page header */}
      <div>
        <h1 className="text-2xl font-bold">Discover Events</h1>
        <p className="text-sm text-slate-400 mt-0.5">Find and book events that match your interests</p>
      </div>

      {/* search + filter bar */}
      <div className="glass-card p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            className="input-modern pl-10"
            placeholder="Search events by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <SlidersHorizontal size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <select
            className="input-modern pl-10 sm:w-44"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* events grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : filtered.map((event, i) => (
              <motion.article
                key={event._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
                whileHover={{ y: -5, transition: { duration: 0.18 } }}
                className="glass-card overflow-hidden flex flex-col group"
              >
                {/* image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  {/* category badge */}
                  <span className={`absolute top-3 left-3 badge border text-[11px] ${
                    categoryColors[event.category] || categoryColors.General
                  }`}>
                    {event.category || 'General'}
                  </span>
                </div>

                {/* body */}
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-base leading-snug">{event.title}</h3>
                  <p className="text-slate-400 text-xs mt-2 line-clamp-2 leading-relaxed">{event.description}</p>

                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <CalendarDays size={12} className="text-cyan-400 shrink-0" />
                      {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin size={12} className="text-violet-400 shrink-0" />
                      {event.location}
                    </div>
                  </div>

                  <div className="mt-auto pt-4">
                    <Link
                      to={`/app/events/${event._id}`}
                      className="flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition group/link"
                    >
                      View details
                      <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))
          }
        </AnimatePresence>

        {!loading && !filtered.length && (
          <div className="glass-card p-10 col-span-full text-center">
            <p className="text-slate-400">No events found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* AI recommendations */}
      {recommendations.length > 0 && (
        <div className="glow-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={16} className="text-amber-300" />
            <h3 className="font-semibold">Recommended for You</h3>
            <span className="badge bg-amber-400/10 text-amber-300 border border-amber-400/20 text-[10px] ml-1">AI</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recommendations.slice(0, 3).map((event) => (
              <Link
                key={event._id}
                to={`/app/events/${event._id}`}
                className="group flex items-center gap-3 rounded-xl p-3.5 bg-white/5 border border-white/8 hover:border-cyan-400/30 hover:bg-white/8 transition-all"
              >
                <img src={event.imageUrl} alt={event.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate group-hover:text-cyan-300 transition">{event.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{event.category} · {event.attendeesCount} attending</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default EventListPage;
