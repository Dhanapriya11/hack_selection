import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { CalendarDays, MapPin, CheckCircle2, XCircle, Ticket } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/ui/Loader';

const MyTicketsPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tickets/mine')
      .then(({ data }) => setTickets(data.tickets))
      .catch(() => toast.error('Failed to load tickets'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-cyan-400/10 p-2.5">
          <Ticket size={20} className="text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">My Tickets</h1>
          <p className="text-sm text-slate-400">{tickets.length} ticket{tickets.length !== 1 ? 's' : ''} in your wallet</p>
        </div>
      </div>

      {!tickets.length && (
        <div className="glass-card p-12 text-center">
          <Ticket size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No tickets yet. Browse events to get started.</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        <AnimatePresence>
          {tickets.map((ticket, i) => {
            const isUsed = ticket.checkInStatus === 'checked-in';
            return (
              <motion.article
                key={ticket._id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="rounded-2xl overflow-hidden border border-white/8 bg-[#0c1220]"
              >
                {/* top strip — event image or gradient */}
                {ticket.eventId?.imageUrl ? (
                  <div className="relative h-28 overflow-hidden">
                    <img
                      src={ticket.eventId.imageUrl}
                      alt={ticket.eventId.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0c1220]" />
                  </div>
                ) : (
                  <div className="h-3 bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500" />
                )}

                <div className="p-5 space-y-4">
                  {/* title + status */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-base leading-snug">{ticket.eventId?.title || 'Event'}</h3>
                    <span className={`shrink-0 flex items-center gap-1 badge text-[11px] ${
                      isUsed
                        ? 'bg-rose-400/10 text-rose-300 border border-rose-400/20'
                        : 'bg-emerald-400/10 text-emerald-300 border border-emerald-400/20'
                    }`}>
                      {isUsed
                        ? <XCircle size={11} />
                        : <CheckCircle2 size={11} />}
                      {isUsed ? 'Used' : 'Valid'}
                    </span>
                  </div>

                  {/* meta */}
                  <div className="space-y-1.5">
                    {ticket.eventId?.date && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <CalendarDays size={12} className="text-cyan-400" />
                        {new Date(ticket.eventId.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    )}
                    {ticket.eventId?.location && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <MapPin size={12} className="text-violet-400" />
                        {ticket.eventId.location}
                      </div>
                    )}
                  </div>

                  {/* separator */}
                  <div className="relative flex items-center gap-2 my-1">
                    <div className="absolute -left-5 w-4 h-4 rounded-full bg-[#080c14] border-r border-white/10" />
                    <div className="flex-1 border-t border-dashed border-white/10" />
                    <div className="absolute -right-5 w-4 h-4 rounded-full bg-[#080c14] border-l border-white/10" />
                  </div>

                  {/* QR code */}
                  <div className={`rounded-xl p-4 flex items-center justify-center ${isUsed ? 'opacity-40 grayscale' : 'bg-white'}`}>
                    <img src={ticket.qrCode} alt="QR Ticket" className="h-40 w-40 rounded-lg" />
                  </div>
                  {isUsed && (
                    <p className="text-center text-xs text-rose-400">This ticket has already been scanned.</p>
                  )}
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default MyTicketsPage;
