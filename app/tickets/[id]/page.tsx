'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  doc, onSnapshot, updateDoc, collection, addDoc, query, where, setDoc
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Ticket, Comment, TicketStatus } from '@/types';
import { evaluateSla } from '@/lib/sla';
import { DEMO_USERS } from '@/lib/seedData';
import Navbar from '@/components/Navbar';
import { Send, Clock, AlertTriangle, CheckCircle, ArrowLeft } from 'lucide-react';

function TicketDetailPageContent() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (!id) return;
    const unsubTicket = onSnapshot(doc(db, 'tickets', id), (snap) => {
      if (snap.exists()) setTicket({ id: snap.id, ...snap.data() } as Ticket);
    });

    const q = query(collection(db, 'comments'), where('ticketId', '==', id));
    const unsubComments = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Comment));
      setComments(list.sort((a, b) => a.createdAt - b.createdAt));
    });

    return () => {
      unsubTicket();
      unsubComments();
    };
  }, [id]);

  if (!ticket || !user) return <div className="p-8 text-slate-700">Cargando detalle del ticket...</div>;
  const sla = evaluateSla(ticket);

  const triggerNotification = async (targetUserId: string, msg: string) => {
    const notifRef = doc(collection(db, 'notifications'));
    await setDoc(notifRef, {
      id: notifRef.id,
      userId: targetUserId,
      ticketId: ticket.id,
      message: msg,
      read: false,
      createdAt: Date.now(),
    });
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    const now = Date.now();
    const updates: Record<string, any> = { status: newStatus, updatedAt: now };

    if (!ticket.firstResponseAt && (user.role === 'tech' || user.role === 'admin')) {
      updates.firstResponseAt = now;
    }
    if (newStatus === 'resuelto') {
      updates.resolvedAt = now;
    }

    await updateDoc(doc(db, 'tickets', ticket.id), updates);
    await triggerNotification(
      ticket.createdBy,
      `Tu ticket ${ticket.code} cambió a estado: ${newStatus.replace('_', ' ').toUpperCase()}`
    );
  };

  const handleAssignTech = async () => {
    await updateDoc(doc(db, 'tickets', ticket.id), {
      assignedTo: DEMO_USERS.tech.uid,
      assignedToName: DEMO_USERS.tech.name,
      updatedAt: Date.now(),
    });
    await triggerNotification(DEMO_USERS.tech.uid, `Se te asignó el ticket ${ticket.code}: ${ticket.title}`);
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const now = Date.now();

    await addDoc(collection(db, 'comments'), {
      ticketId: ticket.id,
      authorId: user.uid,
      authorName: user.name,
      authorRole: user.role,
      message: newComment,
      createdAt: now,
    });

    if (!ticket.firstResponseAt && (user.role === 'tech' || user.role === 'admin')) {
      await updateDoc(doc(db, 'tickets', ticket.id), { firstResponseAt: now, updatedAt: now });
    }

    setNewComment('');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <button
          onClick={() => router.push('/tickets')}
          className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-600 mb-4 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a la bandeja
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-sm font-bold text-blue-600">{ticket.code}</span>
                <span className="text-xs text-slate-500">
                  Reportado por {ticket.createdByName} • {new Date(ticket.createdAt).toLocaleString('es-MX')}
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-900 mb-3">{ticket.title}</h1>
              <p className="text-slate-700 text-sm whitespace-pre-line mb-4">{ticket.description}</p>
              {ticket.photoUrl && (
                <img src={ticket.photoUrl} alt="Evidencia" className="max-h-64 rounded-lg border" />
              )}
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <h2 className="font-bold text-slate-800 mb-4">Seguimiento y Comentarios</h2>
              <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
                {comments.length === 0 && (
                  <p className="text-sm text-slate-400">Aún no hay comentarios en este ticket.</p>
                )}
                {comments.map((c) => (
                  <div key={c.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-900">{c.authorName}</span>
                      <span className="text-slate-500">{new Date(c.createdAt).toLocaleTimeString('es-MX')}</span>
                    </div>
                    <p className="text-sm text-slate-800">{c.message}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendComment} className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Escribe una actualización o respuesta..."
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-1 text-sm font-medium"
                >
                  <Send className="w-4 h-4" /> Enviar
                </button>
              </form>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Gestión del Ticket</h3>

              <div>
                <label className="block text-xs text-slate-600 mb-1">Estado actual</label>
                <select
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium"
                >
                  <option value="abierto">Abierto</option>
                  <option value="en_curso">En curso</option>
                  <option value="resuelto">Resuelto</option>
                  <option value="cerrado">Cerrado</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">Técnico asignado</label>
                <p className="text-sm font-medium text-slate-900 mb-2">
                  {ticket.assignedToName || 'Sin asignar'}
                </p>
                {user.role === 'admin' && !ticket.assignedTo && (
                  <button
                    onClick={handleAssignTech}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-medium"
                  >
                    Asignar a Ing. Sofía Ramírez
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600" /> Indicadores SLA
              </h3>

              <div className={`p-3 rounded-lg border ${sla.isResponseBreached ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                <p className="text-xs font-semibold text-slate-700">1ra Respuesta (Meta: {sla.responseTarget}m)</p>
                <p className={`text-sm font-bold flex items-center gap-1 ${sla.isResponseBreached ? 'text-red-700' : 'text-emerald-700'}`}>
                  {sla.isResponseBreached ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  {sla.responseMinutes} minutos
                </p>
              </div>

              <div className={`p-3 rounded-lg border ${sla.isResolutionBreached ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                <p className="text-xs font-semibold text-slate-700">Resolución (Meta: {sla.resolutionTarget}m)</p>
                <p className={`text-sm font-bold flex items-center gap-1 ${sla.isResolutionBreached ? 'text-red-700' : 'text-emerald-700'}`}>
                  {sla.isResolutionBreached ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  {sla.resolutionMinutes} minutos
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function TicketDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-700">Cargando detalle del ticket...</div>}>
      <TicketDetailPageContent />
    </Suspense>
  );
}
  
