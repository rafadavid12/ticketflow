'use client';

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { ShieldCheck, User, Wrench, LifeBuoy } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e?: React.FormEvent, demoEmail?: string) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, demoEmail || email, demoEmail ? 'Demo1234!' : password);
      router.push('/tickets');
    } catch (err: any) {
      console.error('Error Firebase Auth:', err);
      setError(`Error (${err.code || 'desconocido'}): ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
        <div className="flex items-center justify-center gap-2 mb-2 text-blue-600">
          <LifeBuoy className="w-8 h-8" />
          <h1 className="text-2xl font-bold text-slate-900">TicketFlow</h1>
        </div>
        <p className="text-center text-sm text-slate-500 mb-6">
          Mesa de ayuda TI con control de SLA y analítica
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg break-words">
            {error}
          </div>
        )}

        <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Correo electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usuario@ticketflow.demo"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-center mb-3">
            Entrar como demo (1 clic, sin crear cuenta)</p><p className="text-xs text-slate-500 text-center mb-3">Cuentas compartidas con datos ficticios: no ingreses información personal. Acceso manual: usuario@, tecnico@ o admin@ticketflow.demo · contraseña Demo1234!
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleLogin(undefined, 'usuario@ticketflow.demo')}
              className="flex items-center justify-between px-4 py-2.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-sm font-medium text-slate-700 disabled:opacity-50"
            >
              <span className="flex items-center gap-2"><User className="w-4 h-4 text-emerald-600" /> Entrar como Usuario</span>
              <span className="text-xs text-slate-400">Reporta fallas</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleLogin(undefined, 'tecnico@ticketflow.demo')}
              className="flex items-center justify-between px-4 py-2.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-sm font-medium text-slate-700 disabled:opacity-50"
            >
              <span className="flex items-center gap-2"><Wrench className="w-4 h-4 text-amber-600" /> Entrar como Técnico</span>
              <span className="text-xs text-slate-400">Resuelve tickets</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleLogin(undefined, 'admin@ticketflow.demo')}
              className="flex items-center justify-between px-4 py-2.5 border border-blue-200 bg-blue-50/50 rounded-lg hover:bg-blue-50 text-sm font-medium text-blue-900 disabled:opacity-50"
            >
              <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-blue-600" /> Entrar como Admin TI</span>
              <span className="text-xs text-blue-600">Analítica + Todo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
