import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const PublicCheckInPage = () => {
  const { ticketId } = useParams();
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get('t') || '', [searchParams]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');

  const loadStatus = async () => {
    setError('');
    setLoading(true);
    try {
      const { data } = await api.get(`/tickets/public/${ticketId}/status`, { params: { t: token } });
      setTicket(data.ticket);
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to load ticket status';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId, token]);

  const doCheckIn = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/tickets/public/${ticketId}/check-in`, { token });
      toast[data.success ? 'success' : 'error'](data.message);
      await loadStatus();
    } catch (err) {
      const msg = err.response?.data?.message || 'Check-in failed';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const checkedIn = ticket?.checkInStatus === 'checked-in';

  return (
    <section className="max-w-xl mx-auto space-y-5">
      <div className="glass-card p-6">
        <h1 className="text-2xl font-bold">Ticket Check-in</h1>
        <p className="text-sm text-slate-400 mt-1">
          Scan result for ticket <span className="text-slate-200 font-mono">{ticketId}</span>
        </p>
      </div>

      <div className="glass-card p-6 space-y-4">
        {loading ? (
          <p className="text-sm text-slate-400">Loading…</p>
        ) : error ? (
          <div className="space-y-3">
            <p className="text-sm text-rose-300">{error}</p>
            <button onClick={loadStatus} className="btn-ghost px-4 py-2 text-sm">
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <p className="text-sm text-slate-400">Attendee</p>
              <p className="text-base font-semibold">{ticket?.attendeeDetails?.fullName || '—'}</p>
              <p className="text-xs text-slate-500">{ticket?.attendeeDetails?.email || ''}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-slate-400">Event</p>
              <p className="text-base font-semibold">{ticket?.event?.title || '—'}</p>
              {ticket?.event?.date && (
                <p className="text-xs text-slate-500">{new Date(ticket.event.date).toLocaleString()}</p>
              )}
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm">
                Status:{' '}
                <span className={checkedIn ? 'text-amber-300 font-semibold' : 'text-emerald-300 font-semibold'}>
                  {checkedIn ? 'Already checked in' : 'Not checked in'}
                </span>
              </p>
            </div>

            {!checkedIn ? (
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={doCheckIn}
                  disabled={submitting}
                  className="btn-primary px-4 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Checking in…' : 'Yes, Check in'}
                </button>
                <Link to="/" className="btn-ghost px-4 py-2 text-sm">
                  No, Cancel
                </Link>
              </div>
            ) : (
              <div className="pt-1">
                <Link to="/" className="btn-ghost px-4 py-2 text-sm inline-block">
                  Done
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default PublicCheckInPage;

