import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { CalendarDays, MapPin, Users, Tag, ArrowLeft } from 'lucide-react';
import api from '../../api/axios';
import Loader from '../../components/ui/Loader';
import { useAuth } from '../../context/AuthContext';

const categoryColors = {
  Tech:     'bg-cyan-500/15 text-cyan-300 border-cyan-400/25',
  Music:    'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/25',
  Business: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
  General:  'bg-slate-500/15 text-slate-300 border-slate-400/25',
};

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    age: '',
    gender: 'male',
    govIdType: 'aadhar',
    govIdNumber: '',
    organization: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    notes: ''
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: user.name || prev.fullName,
        email: user.email || prev.email
      }));
    }
  }, [user]);

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(({ data }) => setEvent(data.event))
      .catch(() => toast.error('Failed to fetch event details'))
      .finally(() => setLoading(false));
  }, [id]);

  const buyTicket = async () => {
    const required = ['fullName', 'phone', 'age', 'gender', 'govIdType', 'govIdNumber'];
    const missing = required.find((key) => !form[key]);
    if (missing) {
      toast.error(`Please fill ${missing}`);
      return;
    }

    setBooking(true);
    try {
      await api.post('/tickets/purchase', {
        eventId: id,
        registrationDetails: {
          ...form,
          age: Number(form.age)
        }
      });
      toast.success('Ticket booked! Check My Tickets.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to book ticket');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Loader />;
  if (!event) return <div className="glass-card p-6">Event not found.</div>;

  const catClass = categoryColors[event.category] || categoryColors.General;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-5"
    >
      {/* back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition"
      >
        <ArrowLeft size={14} />
        Back to Events
      </button>

      {/* hero image */}
      <div className="relative rounded-2xl overflow-hidden h-72 md:h-96 shadow-2xl">
        <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080c14]/90 via-[#080c14]/20 to-transparent" />
        <div className="absolute bottom-5 left-5 right-5">
          <span className={`badge border text-[11px] mb-2 ${catClass}`}>
            {event.category || 'General'}
          </span>
          <h2 className="text-3xl font-extrabold text-white leading-tight">{event.title}</h2>
        </div>
      </div>

      {/* meta chips */}
      <div className="flex flex-wrap gap-2">
        <span className="flex items-center gap-1.5 badge bg-white/5 border border-white/10 text-slate-300 text-xs">
          <CalendarDays size={12} className="text-cyan-400" />
          {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </span>
        <span className="flex items-center gap-1.5 badge bg-white/5 border border-white/10 text-slate-300 text-xs">
          <MapPin size={12} className="text-violet-400" />
          {event.location}
        </span>
        <span className="flex items-center gap-1.5 badge bg-white/5 border border-white/10 text-slate-300 text-xs">
          <Users size={12} className="text-fuchsia-400" />
          {event.attendeesCount} attending
          {event.capacity && ` / ${event.capacity} capacity`}
        </span>
        <span className="flex items-center gap-1.5 badge bg-white/5 border border-white/10 text-slate-300 text-xs">
          <Tag size={12} className="text-amber-400" />
          {event.category || 'General'}
        </span>
      </div>

      {/* description */}
      <div className="glass-card p-5">
        <h3 className="section-title">About this Event</h3>
        <p className="mt-3 text-slate-300 leading-relaxed text-sm">{event.description}</p>
      </div>

      <div className="glass-card p-5 space-y-4">
        <h3 className="section-title">Ticket Registration Details</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            className="input-modern"
            placeholder="Full name"
            value={form.fullName}
            onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
          />
          <input
            className="input-modern"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          />
          <input
            className="input-modern"
            placeholder="Phone number"
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
          />
          <input
            className="input-modern"
            placeholder="Age"
            type="number"
            min="10"
            max="120"
            value={form.age}
            onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
          />
          <select
            className="input-modern"
            value={form.gender}
            onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <select
            className="input-modern"
            value={form.govIdType}
            onChange={(e) => setForm((prev) => ({ ...prev, govIdType: e.target.value }))}
          >
            <option value="aadhar">Aadhar</option>
            <option value="passport">Passport</option>
            <option value="driving-license">Driving License</option>
            <option value="other">Other</option>
          </select>
          <input
            className="input-modern sm:col-span-2"
            placeholder="Government ID number"
            value={form.govIdNumber}
            onChange={(e) => setForm((prev) => ({ ...prev, govIdNumber: e.target.value }))}
          />
          <input
            className="input-modern"
            placeholder="Organization (optional)"
            value={form.organization}
            onChange={(e) => setForm((prev) => ({ ...prev, organization: e.target.value }))}
          />
          <input
            className="input-modern"
            placeholder="Emergency contact name"
            value={form.emergencyContactName}
            onChange={(e) => setForm((prev) => ({ ...prev, emergencyContactName: e.target.value }))}
          />
          <input
            className="input-modern sm:col-span-2"
            placeholder="Emergency contact phone"
            value={form.emergencyContactPhone}
            onChange={(e) => setForm((prev) => ({ ...prev, emergencyContactPhone: e.target.value }))}
          />
          <textarea
            className="input-modern sm:col-span-2 resize-none"
            rows="3"
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          />
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={buyTicket}
        disabled={booking}
        className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {booking ? (
          <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
        ) : null}
        {booking ? 'Booking\u2026' : 'Get My Ticket'}
      </button>
    </motion.section>
  );
};

export default EventDetailsPage;
