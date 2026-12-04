'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Ticket } from '@/types';
import { evaluateSla } from '@/lib/sla';
import Navbar from '@/components/Navbar';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#2563eb', '#f59e0b', '#10b981', '#64748b'];

export default function AnalyticsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'tickets'), (snap) => {
      setTickets(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ticket)));
    });
    return () => unsub();
  }, []);

  const total = tickets.length;
  const resolved = tickets.filter((t) => t.status === 'resuelto' || t.status === 'cerrado');
  const avgResponse = total
    ? Math.round(tickets.reduce((acc, t) => acc + evaluateSla(t).responseMinutes, 0) / total)
    : 0;
  const avgResolution = resolved.length
    ? Math.round(resolved.reduce((acc, t) => acc + evaluateSla(t).resolutionMinutes, 0) / resolved.length)
    : 0;
  const slaCompliance = total
    ? Math.round((tickets.filter((t) => !evaluateSla(t).overallBreached).length / total) * 100)
    : 100;

  const categories = ['Hardware', 'Software', 'Red e Internet', 'Impresoras', 'Cuentas y accesos', 'Otro'];
  const byCategory = categories.map((cat) => ({
    name: cat,
    cantidad: tickets.filter((t) => t.category === cat).length,
  }));

  const statuses = ['abierto', 'en_curso', 'resuelto', 'cerrado'];
  const byStatus = statuses.map((st) => ({
    name: st.replace('_', ' ').toUpperCase(),
    value: tickets.filter((t) => t.status === st).length,
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Analítica Operativa y SLA</h1>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Tickets</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{total}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase">1ra Respuesta Prom.</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">{avgResponse} min</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase">Resolución Prom. (MTTR)</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{avgResolution} min</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase">Cumplimiento SLA</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{slaCompliance}%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 h-80">
            <h2 className="font-bold text-slate-800 mb-4 text-sm">Tickets por Categoría</h2>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={byCategory}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="cantidad" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 h-80">
            <h2 className="font-bold text-slate-800 mb-4 text-sm">Distribución por Estado</h2>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {byStatus.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
