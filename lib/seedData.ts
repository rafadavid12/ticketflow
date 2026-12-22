import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Category, Priority, TicketStatus } from '@/types';

export const DEMO_USERS = {
  user: {
    uid: '4eqR3EnibZZGZxQKLTaqVkKFj942',
    name: 'Carlos Mendoza (Usuario)',
    email: 'usuario@ticketflow.demo',
    role: 'user' as const,
  },
  tech: {
    uid: '9S7SZq132lf6rmU7Xc1SvUfKr0i1',
    name: 'Ing. Sofía Ramírez (Técnico)',
    email: 'tecnico@ticketflow.demo',
    role: 'tech' as const,
    specialty: 'Hardware' as Category,
  },
  admin: {
    uid: '06E0etFNlXUn4VocRfi28KoMMnp1',
    name: 'Admin Demo (Admin TI)',
    email: 'admin@ticketflow.demo',
    role: 'admin' as const,
  },
};

const SAMPLE_ISSUES: { title: string; desc: string; cat: Category; prio: Priority }[] = [
  { title: 'PC-14 del Lab 2 no da video', desc: 'Enciende los ventiladores pero el monitor dice Sin Señal.', cat: 'Hardware', prio: 'alta' },
  { title: 'Sin internet en el ala norte', desc: 'Ninguna máquina tiene salida a red, marca IP 169.254.', cat: 'Red e Internet', prio: 'critica' },
  { title: 'Impresora HP LaserJet atasca papel', desc: 'Al imprimir más de 5 hojas se atora en la bandeja 2.', cat: 'Impresoras', prio: 'media' },
  { title: 'Restablecer contraseña correo institucional', desc: 'Bloqueé mi cuenta tras varios intentos fallidos.', cat: 'Cuentas y accesos', prio: 'baja' },
  { title: 'Error de licencia en AutoCAD Sala A', desc: 'Pide servidor de licencias al abrir el programa.', cat: 'Software', prio: 'alta' },
  { title: 'Teclado con teclas pegadas en PC-03', desc: 'La barra espaciadora y el Enter no responden bien.', cat: 'Hardware', prio: 'baja' },
  { title: 'WiFi se desconecta cada 10 minutos', desc: 'En el salón 104 la señal cae constantemente.', cat: 'Red e Internet', prio: 'media' },
  { title: 'Tóner agotado en recepción', desc: 'Las hojas salen completamente rayadas y claras.', cat: 'Impresoras', prio: 'media' },
  { title: 'Alta de usuario nuevo en sistema de biblioteca', desc: 'Nuevo becario requiere acceso de captura.', cat: 'Cuentas y accesos', prio: 'media' },
  { title: 'Instalar Python 3.12 y VS Code en Lab 1', desc: 'Requerido para la clase de estructuras de datos.', cat: 'Software', prio: 'alta' },
];

export async function seedDatabase() {
  for (const u of Object.values(DEMO_USERS)) {
    await setDoc(doc(db, 'users', u.uid), u);
  }

  // Siembra idempotente: IDs fijos demo-ticket-1..32; nunca borra la colección.
  // Solo se crean/reescriben documentos demo; tickets reales quedan intactos.

  
  const now = Date.now();
  const statuses: TicketStatus[] = ['resuelto', 'cerrado', 'en_curso', 'abierto'];

  for (let i = 1; i <= 32; i++) {
    const sample = SAMPLE_ISSUES[i % SAMPLE_ISSUES.length];
    const daysAgo = Math.floor(Math.random() * 26);
    const createdAt = now - daysAgo * 24 * 60 * 60 * 1000 - Math.floor(Math.random() * 3600000);
    
    const status: TicketStatus = i <= 6 ? 'abierto' : i <= 11 ? 'en_curso' : statuses[i % 2];
    const isAssigned = status !== 'abierto' || i % 2 === 0;

    const breachSla = i % 4 === 0; 
    const responseDelayMin = breachSla ? 300 : 12;
    const resolutionDelayMin = breachSla ? 1800 : 90;

    const firstResponseAt = status !== 'abierto' ? createdAt + responseDelayMin * 60000 : undefined;
    const resolvedAt = (status === 'resuelto' || status === 'cerrado')
      ? createdAt + resolutionDelayMin * 60000
      : undefined;

    const ticketRef = doc(db, 'tickets', `demo-ticket-${i}`);
    await setDoc(ticketRef, {
      id: ticketRef.id, isDemo: true,
      code: `TK-${1000 + i}`,
      title: `${sample.title} (#${i})`,
      description: sample.desc,
      category: sample.cat,
      priority: sample.prio,
      status,
      createdBy: DEMO_USERS.user.uid,
      createdByName: DEMO_USERS.user.name,
      ...(isAssigned ? { assignedTo: DEMO_USERS.tech.uid, assignedToName: DEMO_USERS.tech.name } : {}),
      createdAt,
      ...(firstResponseAt ? { firstResponseAt } : {}),
      ...(resolvedAt ? { resolvedAt } : {}),
      updatedAt: resolvedAt || firstResponseAt || createdAt,
    });
  }
}
