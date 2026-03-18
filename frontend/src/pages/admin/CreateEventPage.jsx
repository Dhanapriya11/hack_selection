import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Type, MapPin, CalendarDays, Image, Tag, Users2, AlignLeft, PlusCircle } from 'lucide-react';
import api from '../../api/axios';

const INITIAL = { title: '', description: '', date: '', location: '', imageUrl: '', category: 'General', capacity: 300 };

const Field = ({ icon: Icon, label, children }) => (
  <div className="space-y-1.5">
    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
      <Icon size={12} className="text-cyan-400" />
      {label}
    </label>
    {children}
  </div>
);

const CreateEventPage = () => {
  const [form, setForm] = useState(INITIAL);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/events', form);
      toast.success('Event created successfully!');
      setForm(INITIAL);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="mb-5">
        <h1 className="text-2xl font-bold">Create Event</h1>
        <p className="text-sm text-slate-400 mt-0.5">Fill in the details to publish a new event</p>
      </div>

      <form onSubmit={submit} className="glass-card p-6 space-y-5">
        {/* row 1 */}
        <div className="grid md:grid-cols-2 gap-5">
          <Field icon={Type} label="Event Title">
            <input className="input-modern" placeholder="e.g. Tech Summit 2025" name="title" value={form.title} onChange={handleChange} required />
          </Field>
          <Field icon={MapPin} label="Location">
            <input className="input-modern" placeholder="e.g. San Francisco, CA" name="location" value={form.location} onChange={handleChange} required />
          </Field>
        </div>

        {/* row 2 */}
        <div className="grid md:grid-cols-2 gap-5">
          <Field icon={CalendarDays} label="Date & Time">
            <input className="input-modern" type="datetime-local" name="date" value={form.date} onChange={handleChange} required />
          </Field>
          <Field icon={Image} label="Image URL">
            <input className="input-modern" placeholder="https://example.com/image.jpg" name="imageUrl" value={form.imageUrl} onChange={handleChange} />
          </Field>
        </div>

        {/* row 3 */}
        <div className="grid md:grid-cols-2 gap-5">
          <Field icon={Tag} label="Category">
            <select className="input-modern" name="category" value={form.category} onChange={handleChange}>
              <option>General</option>
              <option>Tech</option>
              <option>Music</option>
              <option>Business</option>
            </select>
          </Field>
          <Field icon={Users2} label="Capacity">
            <input className="input-modern" type="number" min="1" name="capacity" value={form.capacity} onChange={handleChange} />
          </Field>
        </div>

        {/* description */}
        <Field icon={AlignLeft} label="Description">
          <textarea
            className="input-modern resize-none"
            rows="5"
            placeholder="Describe what attendees can expect…"
            name="description"
            value={form.description}
            onChange={handleChange}
            required
          />
        </Field>

        {/* divider */}
        <div className="border-t border-white/8" />

        {/* preview image */}
        {form.imageUrl && (
          <div className="rounded-xl overflow-hidden h-40">
            <img src={form.imageUrl} alt="preview" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting
            ? <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            : <PlusCircle size={16} />}
          {submitting ? 'Creating…' : 'Create Event'}
        </button>
      </form>
    </motion.section>
  );
};

export default CreateEventPage;
