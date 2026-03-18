import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip as ReTooltip,
  BarChart, XAxis, YAxis, Bar, CartesianGrid, Legend,
} from 'recharts';
import { BarChart2, PieChart as PieIcon } from 'lucide-react';
import api from '../../api/axios';

const COLORS = ['#22d3ee', '#a78bfa', '#2dd4bf', '#f472b6', '#fbbf24', '#818cf8'];

const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, category }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {category}
    </text>
  );
};

const CustomBarTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0e1420] px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-slate-200">{payload[0]?.payload?.eventTitle}</p>
      <p className="text-violet-300 mt-0.5">{payload[0].value} tickets sold</p>
    </div>
  );
};

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState({ ticketsByEvent: [], byCategory: [], upcomingForecast: [] });

  useEffect(() => {
    api.get('/admin/analytics')
      .then(({ data }) => setAnalytics(data))
      .catch(() => toast.error('Failed to fetch analytics'));
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-slate-400 mt-0.5">Platform engagement metrics</p>
      </div>

      <div className="grid xl:grid-cols-2 gap-5">
        {/* category distribution */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5"
        >
          <div className="flex items-center gap-2 mb-5">
            <div className="rounded-xl bg-cyan-400/10 p-2">
              <PieIcon size={15} className="text-cyan-400" />
            </div>
            <h3 className="font-semibold">Events by Category</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.byCategory}
                  dataKey="count"
                  nameKey="category"
                  outerRadius={110}
                  innerRadius={50}
                  paddingAngle={3}
                  labelLine={false}
                  label={<CustomPieLabel />}
                >
                  {analytics.byCategory.map((entry, index) => (
                    <Cell key={entry.category} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <ReTooltip
                  contentStyle={{ background: '#0e1420', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, fontSize: 12 }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Legend
                  formatter={(val) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{val}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* ticket popularity */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-card p-5"
        >
          <div className="flex items-center gap-2 mb-5">
            <div className="rounded-xl bg-violet-400/10 p-2">
              <BarChart2 size={15} className="text-violet-400" />
            </div>
            <h3 className="font-semibold">Ticket Popularity</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.ticketsByEvent} barCategoryGap="30%">
                <defs>
                  <linearGradient id="ticketGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.7} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#ffffff0d" />
                <XAxis
                  dataKey="eventTitle"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <ReTooltip content={<CustomBarTooltip />} cursor={{ fill: '#ffffff08' }} />
                <Bar dataKey="tickets" fill="url(#ticketGrad)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* expected crowd for upcoming events */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="glass-card p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="rounded-xl bg-emerald-400/10 p-2">
            <BarChart2 size={15} className="text-emerald-400" />
          </div>
          <h3 className="font-semibold">Expected Crowd (Upcoming Events)</h3>
        </div>

        {analytics.upcomingForecast?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 text-xs text-slate-400 uppercase tracking-wider">
                  <th className="text-left py-2.5 pr-4">Event</th>
                  <th className="text-left py-2.5 pr-4 hidden md:table-cell">Date</th>
                  <th className="text-left py-2.5 pr-4">Tickets</th>
                  <th className="text-left py-2.5 pr-4 hidden sm:table-cell">Capacity</th>
                  <th className="text-left py-2.5 pr-4 hidden lg:table-cell">Show-up rate</th>
                  <th className="text-left py-2.5 pr-4">Predicted crowd</th>
                </tr>
              </thead>
              <tbody>
                {analytics.upcomingForecast.map((e) => (
                  <tr key={e.eventId} className="border-b border-white/5 last:border-0">
                    <td className="py-3 pr-4">
                      <div className="space-y-0.5">
                        <p className="font-medium">{e.eventTitle}</p>
                        <p className="text-xs text-slate-500">{e.category}</p>
                      </div>
                    </td>
                    <td className="py-3 pr-4 hidden md:table-cell text-xs text-slate-400">
                      {e.date ? new Date(e.date).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 pr-4">{e.ticketsSold}</td>
                    <td className="py-3 pr-4 hidden sm:table-cell">
                      {e.capacity || '—'}
                    </td>
                    <td className="py-3 pr-4 hidden lg:table-cell text-xs text-slate-400">
                      {`${Math.round((e.showUpRate || 0) * 100)}%`}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-emerald-300">
                      {e.predictedCrowd}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No upcoming events with tickets yet.</p>
        )}
      </motion.div>
    </section>
  );
};

export default AnalyticsPage;
