import { Ticket } from '@/types';
import { evaluateSla } from './sla';

export function exportTicketsToCsv(tickets: Ticket[]) {
  const headers = [
    'Codigo', 'Titulo', 'Categoria', 'Prioridad', 'Estado',
    'Usuario', 'Tecnico Asignado', 'Fecha Creacion',
    'Minutos 1ra Respuesta', 'Minutos Resolucion', 'Estado SLA'
  ];

  const rows = tickets.map((t) => {
    const sla = evaluateSla(t);
    return [
      t.code,
      `"${t.title.replace(/"/g, '""')}"`,
      t.category,
      t.priority.toUpperCase(),
      t.status.toUpperCase(),
      t.createdByName,
      t.assignedToName || 'Sin asignar',
      `"${new Date(t.createdAt).toLocaleString('es-MX')}"`,
      sla.responseMinutes,
      sla.resolutionMinutes,
      sla.overallBreached ? 'VENCIDO' : 'EN TIEMPO'
    ].join(',');
  });

  const csvString = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `TicketFlow_Reporte_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
