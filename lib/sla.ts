import { Priority, Ticket } from '@/types';

export const SLA_TARGETS: Record<Priority, { responseMin: number; resolutionMin: number }> = {
  critica: { responseMin: 15, resolutionMin: 120 },
  alta:    { responseMin: 60, resolutionMin: 240 },
  media:   { responseMin: 240, resolutionMin: 1440 },
  baja:    { responseMin: 480, resolutionMin: 2880 },
};

export function evaluateSla(ticket: Ticket) {
  const now = Date.now();
  const target = SLA_TARGETS[ticket.priority];

  const responseEnd = ticket.firstResponseAt || now;
  const responseMinutes = Math.max(1, Math.floor((responseEnd - ticket.createdAt) / 60000));
  const isResponseBreached = responseMinutes > target.responseMin;

  const resolutionEnd = ticket.resolvedAt || (ticket.status === 'cerrado' ? ticket.updatedAt : now);
  const resolutionMinutes = Math.max(1, Math.floor((resolutionEnd - ticket.createdAt) / 60000));
  const isResolutionBreached = resolutionMinutes > target.resolutionMin;

  return {
    responseMinutes,
    responseTarget: target.responseMin,
    isResponseBreached,
    resolutionMinutes,
    resolutionTarget: target.resolutionMin,
    isResolutionBreached,
    overallBreached: isResponseBreached || isResolutionBreached,
  };
}
