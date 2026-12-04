export type Role = 'user' | 'tech' | 'admin';
export type Category = 'Hardware' | 'Software' | 'Red e Internet' | 'Impresoras' | 'Cuentas y accesos' | 'Otro';
export type Priority = 'baja' | 'media' | 'alta' | 'critica';
export type TicketStatus = 'abierto' | 'en_curso' | 'resuelto' | 'cerrado';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: Role;
  specialty?: Category;
}

export interface Ticket {
  id: string;
  code: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  status: TicketStatus;
  photoUrl?: string;
  createdBy: string;
  createdByName: string;
  assignedTo?: string;
  assignedToName?: string;
  createdAt: number;
  firstResponseAt?: number;
  resolvedAt?: number;
  updatedAt: number;
}

export interface Comment {
  id: string;
  ticketId: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  message: string;
  createdAt: number;
}

export interface AppNotification {
  id: string;
  userId: string;
  ticketId: string;
  message: string;
  read: boolean;
  createdAt: number;
}
