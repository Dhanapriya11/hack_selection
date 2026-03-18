import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { Users, CalendarDays, Ticket, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';

const statConfig = [
  { key: 'totalUsers',   label: 'Total Users',   Icon: Users,         color: 'text-cyan-400',    bg: 'bg-cyan-400/10',    border: 'border-cyan-400/20'   },
  { key: 'totalEvents',  label: 'Total Events',  Icon: CalendarDays,  color: 'text-violet-400',  bg: 'bg-violet-400/10',  border: 'border-violet-400/20' },
  { key: 'totalTickets', label: 'Tickets Sold',  Icon: Ticket,        color: 'text-fuchsia-400', bg: 'bg-fuchsia-400/10', border: 'border-fuchsia-400/20'},
  { key: 'checkedIn',    label: 'Checked In',    Icon: CheckCircle2,  color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20'},
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0e1420] px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-slate-200">{label}</p>
      <p className="text-cyan-300 mt-0.5">{payload[0].value} attendees</p>
    </div>
  );
};

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Failed to load admin stats'));
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-sm text-slate-400 mt-0.5">Platform overview at a glance</p>
      </div>

      {/* stat cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statConfig.map(({ key, label, Icon, color, bg, border }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className={`glass-card p-5 border ${border}`}
          >
            <div className="flex items-start justify-between">
              <div className={`rounded-xl p-2.5 ${bg}`}>
                <Icon size={20} className={color} />
              </div>
            </div>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">
              {data?.stats[key] ?? '—'}
            </p>
            <p className="text-sm text-slate-400 mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* top events chart */}
      <div className="glass-card p-5">
        <h3 className="font-semibold mb-5">Top Events by Attendance</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.topEvents || []} barCategoryGap="30%">
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#ffffff0d" />
              <XAxis
                dataKey="title"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                interval={0}
                width={80}
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff08' }} />
              <Bar dataKey="attendeesCount" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
};

export default AdminDashboardPage;
