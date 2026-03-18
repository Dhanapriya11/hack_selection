import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const StatusBadge = ({ status }) => {
  const isIn = status === 'checked-in';
  return (
    <span
      className={`badge border text-[11px] ${
        isIn
          ? 'bg-emerald-400/10 border-emerald-400/20 text-emerald-300'
          : 'bg-amber-400/10 border-amber-400/20 text-amber-300'
      }`}
    >
      {isIn ? 'Checked in' : 'Not checked in'}
    </span>
  );
};

const AttendeesPage = () => {
  const [events, setEvents] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [eventId, setEventId] = useState('');
  const [status, setStatus] = useState('');

  const filteredCount = useMemo(() => tickets.length, [tickets]);

  const load = async () => {
    setLoading(true);
    try {
      const [eventsRes, ticketsRes] = await Promise.all([
        api.get('/events'),
        api.get('/admin/attendees', { params: { eventId: eventId || undefined, status: status || undefined } })
      ]);
      setEvents(eventsRes.data?.events || []);
      setTickets(ticketsRes.data?.tickets || []);
    } catch {
      toast.error('Failed to load attendees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, status]);

  const exportCsv = async () => {
    try {
      setExporting(true);
      const params = new URLSearchParams();
      if (eventId) params.set('eventId', eventId);
      if (status) params.set('status', status);
      const res = await api.get(`/admin/attendees/export.csv?${params.toString()}`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'attendees-export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Attendees</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {loading ? 'Loading…' : `${filteredCount} ticket${filteredCount !== 1 ? 's' : ''} found`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="glass-card px-3 py-2 text-sm outline-none border border-white/10 rounded-xl bg-transparent"
          >
            <option value="">All events</option>
            {events.map((e) => (
              <option key={e._id} value={e._id}>
                {e.title}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="glass-card px-3 py-2 text-sm outline-none border border-white/10 rounded-xl bg-transparent"
          >
            <option value="">All statuses</option>
            <option value="not-checked-in">Not checked in</option>
            <option value="checked-in">Checked in</option>
          </select>

          <button
            onClick={exportCsv}
            disabled={exporting || loading}
            className="glass-card px-3 py-2 text-sm rounded-xl border border-cyan-400/30 text-cyan-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? 'Exporting…' : 'Download CSV'}
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Attendee</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Event</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden lg:table-cell">Phone</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Checked in at</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t._id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                  <td className="px-5 py-4">
                    <div className="space-y-0.5">
                      <p className="font-medium">{t.userId?.name || t.qrData?.attendeeDetails?.fullName || '—'}</p>
                      <p className="text-xs text-slate-500">{t.userId?.email || ''}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell text-slate-300">
                    {t.eventId?.title || '—'}
                  </td>
                  <td className="px-5 py-4 hidden lg:table-cell text-slate-400">
                    {t.registrationDetails?.phone || '—'}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={t.checkInStatus} />
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell text-xs text-slate-500">
                    {t.checkedInAt ? new Date(t.checkedInAt).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && !tickets.length && (
            <div className="py-12 text-center text-slate-500 text-sm">No attendees found for this filter.</div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AttendeesPage;

