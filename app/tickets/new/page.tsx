'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Category, Priority } from '@/types';
import { DEMO_USERS } from '@/lib/seedData';
import Navbar from '@/components/Navbar';

export default function NewTicketPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Hardware');
  const [priority, setPriority] = useState<Priority>('media');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPhotoBase64(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);

    const ticketRef = doc(collection(db, 'tickets'));
    const code = `TK-${Math.floor(1000 + Math.random() * 9000)}`;

    const autoAssign = category === 'Hardware'
      ? { assignedTo: DEMO_USERS.tech.uid, assignedToName: DEMO_USERS.tech.name }
      : {};

    await setDoc(ticketRef, {
      id: ticketRef.id,
      code,
      title,
      description,
      category,
      priority,
      status: 'abierto',
      ...(photoBase64 ? { photoUrl: photoBase64 } : {}),
      createdBy: user.uid,
      createdByName: user.name,
      ...autoAssign,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    router.push('/tickets');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900 mb-1">Reportar Nuevo Problema</h1>
          <p className="text-sm text-slate-500 mb-6">
            Los tickets de categoría Hardware se asignan automáticamente al técnico especialista.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Título corto</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Monitor de PC-08 parpadea"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="Hardware">Hardware (Auto-asigna)</option>
                  <option value="Software">Software</option>
                  <option value="Red e Internet">Red e Internet</option>
                  <option value="Impresoras">Impresoras</option>
                  <option value="Cuentas y accesos">Cuentas y accesos</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Prioridad</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="baja">Baja (SLA 48h)</option>
                  <option value="media">Media (SLA 24h)</option>
                  <option value="alta">Alta (SLA 4h)</option>
                  <option value="critica">Crítica (SLA 2h)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Descripción detallada</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe qué ocurre, en qué equipo o laboratorio..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Evidencia fotográfica (opcional)</label>
              <input type="file" accept="image/*" onChange={handleImage} className="text-sm" />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
              >
                {submitting ? 'Enviando...' : 'Crear Ticket'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
