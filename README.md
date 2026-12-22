# TicketFlow

Mesa de ayuda web para registrar, asignar y dar seguimiento a tickets de soporte técnico.

Proyecto personal de Rafael David Mota López (@rafadavid12).

## Qué resuelve

En muchos equipos los reportes llegan por mensaje, correo o de palabra y se pierde quién lo atiende, qué tan urgente es y cuánto tardó en resolverse. TicketFlow ordena todo eso en un solo lugar, con estados, prioridades y tiempos de respuesta visibles.

## Funciones

- Creación de tickets con estado y prioridad
- Tres roles: usuario, técnico y administrador
- Asignación de tickets a técnicos
- SLA para medir tiempos de respuesta y resolución
- Comentarios en cada ticket para dar seguimiento
- Dashboard con indicadores por estado, prioridad y técnico
- Exportación de tickets a CSV para reportes

## Tecnologías

Next.js, TypeScript, Firebase y Recharts.

## Cómo correrlo en local

1. Instala dependencias con npm install
2. Configura tu proyecto de Firebase y agrega tus credenciales en .env.local
3. Corre npm run dev
4. Abre http://localhost:3000

## Autor

Rafael David Mota López, estudiante de Ingeniería en Tecnologías de la Información y Comunicaciones, Instituto Tecnológico de Toluca. Promedio general 8.5. GitHub github.com/rafadavid12

## Demo en vivo

https://ticketflow-livid.vercel.app/login<h2>Acceso demo (1 minuto, sin crear cuenta)</h2><p>En el login pulsa <strong>Entrar como Usuario</strong>, <strong>Técnico</strong> o <strong>Admin TI</strong>. Ya hay 32 tickets ficticios cargados. Acceso manual: <code>usuario@ticketflow.demo</code>, <code>tecnico@ticketflow.demo</code> o <code>admin@ticketflow.demo</code>, contraseña pública solo-demo <code>Demo1234!</code>.</p><p><strong>Límites:</strong> cuentas compartidas con datos ficticios; no ingreses información personal ni reutilices esa contraseña. La siembra demo solo reescribe <code>demo-ticket-1..32</code> y no borra tickets reales. La protección real depende de las reglas de Firestore del proyecto Firebase (no versionadas en este repo): antes de guardar datos reales, restringe por rol/UID y excluye a las cuentas demo de datos no-demo.</p>

