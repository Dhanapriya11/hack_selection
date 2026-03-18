import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Shield, User2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const initials = user?.name?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';

  useEffect(() => {
    api.get('/tickets/mine')
      .then(({ data }) => setTickets(data.tickets || []))
      .catch(() => toast.error('Unable to load registered events'));
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-xl mx-auto space-y-4"
    >
      {/* avatar card */}
      <div className="glass-card p-8 flex flex-col items-center text-center space-y-3">
        <div className="relative">
          <div className="h-24 w-24 rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center text-3xl font-extrabold text-white shadow-lg">
            {initials}
          </div>
          <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-400 border-2 border-[#080c14]" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">{user?.name}</h2>
          <span className={`mt-1 inline-block badge text-xs border ${
            user?.role === 'admin'
              ? 'bg-violet-400/10 text-violet-300 border-violet-400/20'
              : 'bg-cyan-400/10 text-cyan-300 border-cyan-400/20'
          }`}>
            {user?.role === 'admin' ? '🎪 Organizer' : '🎟 Attendee'}
          </span>
        </div>
      </div>

      {/* details card */}
      <div className="glass-card p-5 space-y-1">
        <h3 className="section-title mb-4">Account Details</h3>

        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/4 border border-white/8">
            <div className="rounded-lg bg-cyan-400/10 p-2">
              <User2 size={15} className="text-cyan-400" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider">Name</p>
              <p className="font-medium text-sm">{user?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/4 border border-white/8">
            <div className="rounded-lg bg-violet-400/10 p-2">
              <Mail size={15} className="text-violet-400" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider">Email</p>
              <p className="font-medium text-sm">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/4 border border-white/8">
            <div className="rounded-lg bg-fuchsia-400/10 p-2">
              <Shield size={15} className="text-fuchsia-400" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase tracking-wider">Role</p>
              <p className="font-medium text-sm capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-5 space-y-3">
        <h3 className="section-title">Registered Events</h3>
        {!tickets.length ? (
          <p className="text-sm text-slate-400">No event registrations yet.</p>
        ) : (
          <div className="space-y-2">
            {tickets.map((ticket) => (
              <div key={ticket._id} className="rounded-xl border border-white/8 bg-white/4 p-3">
                <p className="text-sm font-semibold text-slate-100">{ticket.eventId?.title || 'Event'}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {ticket.eventId?.date ? new Date(ticket.eventId.date).toLocaleDateString() : 'Date not available'}
                  {' • '}
                  {ticket.eventId?.location || 'Location not available'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Status: {ticket.checkInStatus === 'checked-in' ? 'Checked In' : 'Not Checked In'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
};

export default ProfilePage;
