'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { collection, query, where, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { AppNotification } from '@/types';
import { Bell, BarChart3, Ticket, LogOut, LifeBuoy } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [openNotif, setOpenNotif] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'notifications'), where('userId', '==', user.uid));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as AppNotification));
      setNotifications(list.sort((a, b) => b.createdAt - a.createdAt));
    });
    return () => unsub();
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = async (notif: AppNotification) => {
    await updateDoc(doc(db, 'notifications', notif.id), { read: true });
    setOpenNotif(false);
    router.push(`/tickets/${notif.ticketId}`);
  };

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/tickets" className="flex items-center gap-2 font-bold text-lg text-blue-600">
            <LifeBuoy className="w-6 h-6" />
            <span>TicketFlow</span>
          </Link>
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link href="/tickets" className="flex items-center gap-1.5 text-slate-700 hover:text-blue-600">
              <Ticket className="w-4 h-4" /> Tickets
            </Link>
            {user.role === 'admin' && (
              <Link href="/analytics" className="flex items-center gap-1.5 text-slate-700 hover:text-blue-600">
                <BarChart3 className="w-4 h-4" /> Analítica
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <button
              onClick={() => setOpenNotif(!openNotif)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-full relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {openNotif && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 p-2 z-50">
                <p className="text-xs font-semibold text-slate-500 px-3 py-1.5 border-b">Notificaciones</p>
                {notifications.length === 0 ? (
                  <p className="text-sm text-slate-400 p-4 text-center">Sin notificaciones</p>
                ) : (
                  <div className="max-h-64 overflow-y-auto divide-y">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => markAsRead(n)}
                        className={`w-full text-left p-3 text-xs hover:bg-slate-50 ${!n.read ? 'bg-blue-50/60 font-medium' : ''}`}
                      >
                        <p className="text-slate-800">{n.message}</p>
                        <span className="text-[10px] text-slate-400">
                          {new Date(n.createdAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-800">{user.name}</p>
            <p className="text-[11px] uppercase text-blue-600 font-bold">{user.role}</p>
          </div>

          <button
            onClick={async () => { await logout(); router.push('/login'); }}
            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
            title="Cerrar sesión"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
