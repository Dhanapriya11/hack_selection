import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { CalendarDays, MapPin, Trash2, Tag, AlertTriangle } from 'lucide-react';
import api from '../../api/axios';

const ManageEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [confirmId, setConfirmId] = useState(null);

  const fetchEvents = () => {
    api.get('/events')
      .then(({ data }) => setEvents(data.events))
      .catch(() => toast.error('Failed to fetch events'));
  };

  useEffect(() => { fetchEvents(); }, []);

  const remove = async (id) => {
    try {
      await api.delete(`/events/${id}`);
      toast.success('Event deleted');
      setConfirmId(null);
      fetchEvents();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Manage Events</h1>
        <p className="text-sm text-slate-400 mt-0.5">{events.length} event{events.length !== 1 ? 's' : ''} published</p>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Event</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Date</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden lg:table-cell">Location</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Category</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {events.map((event, i) => (
                  <motion.tr
                    key={event._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-white/5 hover:bg-white/3 transition-colors group"
                  >
                    {/* title + thumbnail */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {event.imageUrl && (
                          <img src={event.imageUrl} alt="" className="h-10 w-16 rounded-lg object-cover shrink-0 hidden sm:block" />
                        )}
                        <span className="font-medium">{event.title}</span>
                      </div>
                    </td>

                    {/* date */}
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="flex items-center gap-1.5 text-slate-400 whitespace-nowrap">
                        <CalendarDays size={12} className="text-cyan-400" />
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </td>

                    {/* location */}
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <MapPin size={12} className="text-violet-400" />
                        {event.location}
                      </span>
                    </td>

                    {/* category */}
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className="flex items-center gap-1 badge bg-white/5 border border-white/10 text-slate-300 text-[11px]">
                        <Tag size={10} />
                        {event.category || 'General'}
                      </span>
                    </td>

                    {/* action */}
                    <td className="px-5 py-4 text-right">
                      {confirmId === event._id ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="text-xs text-amber-300 flex items-center gap-1">
                            <AlertTriangle size={12} /> Sure?
                          </span>
                          <button onClick={() => remove(event._id)} className="text-xs font-medium text-rose-400 hover:text-rose-300 transition">Yes</button>
                          <button onClick={() => setConfirmId(null)} className="text-xs text-slate-500 hover:text-slate-300 transition">No</button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmId(event._id)}
                          className="opacity-0 group-hover:opacity-100 transition p-1.5 rounded-lg hover:bg-rose-400/10 text-rose-400"
                          title="Delete event"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>

          {!events.length && (
            <div className="py-12 text-center text-slate-500 text-sm">No events yet. Create your first event.</div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ManageEventsPage;
