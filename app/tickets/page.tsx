'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Ticket } from '@/types';
import { evaluateSla } from '@/lib/sla';
import { exportTicketsToCsv } from '@/lib/exportCsv';
import { seedDatabase } from '@/lib/seedData';
import Navbar from '@/components/Navbar';
import { Plus, Download, Search, Database, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function TicketsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [categoryFilter, setCategoryFilter] = useState('todas');
  const [priorityFilter, setPriorityFilter] = useState('todas');
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  useEffect(() => {
    const q = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ticket));
      setTickets(list);
    });
    return () => unsub();
  }, []);

  if (loading || !user) return null;

  const filteredTickets = tickets.filter((t) => {
    if (user.role === 'user' && t.createdBy !== user.uid) return false;
    if (user.role === 'tech' && t.assignedTo && t.assignedTo !== user.uid) return false;

    if (statusFilter !== 'todos' && t.status !== statusFilter) return false;
    if (categoryFilter !== 'todas' && t.category !== categoryFilter) return false;
    if (priorityFilter !== 'todas' && t.priority !== priorityFilter) return false;
    if (
      search &&
      !t.title.toLowerCase().includes(search.toLowerCase()) &&
      !t.code.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleSeed = async () => {
    setSeeding(true);
    await seedDatabase();
    setSeeding(false);
    alert('¡32 tickets de ejemplo cargados con éxito!');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Bandeja de Tickets</h1>
            <p className="text-sm text-slate-500">
              Mostrando {filteredTickets.length} incidencias registradas
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user.role === 'admin' && (
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-lg"
              >
                <Database className="w-4 h-4" />
                {seeding ? 'Cargando...' : 'Cargar Datos Demo'}
              </button>
            )}

            <button
              onClick={() => exportTicketsToCsv(filteredTickets)}
              className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg"
            >
              <Download className="w-4 h-4" /> Exportar CSV
            </button>

            <Link
              href="/tickets/new"
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
            >
              <Plus className="w-4 h-4" /> Nuevo Ticket
            </Link>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar código o título..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          >
            <option value="todos">Todos los estados</option>
            <option value="abierto">Abierto</option>
            <option value="en_curso">En curso</option>
            <option value="resuelto">Resuelto</option>
            <option value="cerrado">Cerrado</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          >
            <option value="todas">Todas las categorías</option>
            <option value="Hardware">Hardware</option>
            <option value="Software">Software</option>
            <option value="Red e Internet">Red e Internet</option>
            <option value="Impresoras">Impresoras</option>
            <option value="Cuentas y accesos">Cuentas y accesos</option>
            <option value="Otro">Otro</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          >
            <option value="todas">Todas las prioridades</option>
            <option value="critica">Crítica</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <th className="p-4">Ticket</th>
                <th className="p-4">Categoría</th>
                <th className="p-4">Prioridad</th>
                <th className="p-4">Estado</th>
                <th className="p-4">Técnico</th>
                <th className="p-4">SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredTickets.map((t) => {
                const sla = evaluateSla(t);
                return (
                  <tr
                    key={t.id}
                    onClick={() => router.push(`/tickets/${t.id}`)}
                    className="hover:bg-blue-50/40 cursor-pointer transition"
                  >
                    <td className="p-4">
                      <span className="font-mono text-xs text-blue-600 font-bold">{t.code}</span>
                      <p className="font-medium text-slate-900">{t.title}</p>
                      <span className="text-xs text-slate-400">
                        {new Date(t.createdAt).toLocaleDateString('es-MX')}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">{t.category}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                        t.priority === 'critica' ? 'bg-red-100 text-red-700' :
                        t.priority === 'alta' ? 'bg-orange-100 text-orange-700' :
                        t.priority === 'media' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-800 capitalize">
                        {t.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 text-xs">
                      {t.assignedToName || <span className="text-amber-600 italic">Sin asignar</span>}
                    </td>
                    <td className="p-4">
                      {sla.overallBreached ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">
                          <AlertCircle className="w-3.5 h-3.5" /> Vencido ({sla.resolutionMinutes}m)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded">
                          <CheckCircle2 className="w-3.5 h-3.5" /> En tiempo
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredTickets.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-sm">
              No hay tickets que coincidan con los filtros. Si es tu primera vez, entra como Admin y pulsa &quot;Cargar Datos Demo&quot;.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
