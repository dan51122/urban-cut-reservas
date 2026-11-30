# Diseño y Definición de la Solución - Urban Cut Studio

## 1. Contexto y Reglas de Negocio
- **Dominio:** Barbería y estudio de cuidado masculino (`Urban Cut Studio`).
- **Zona horaria oficial:** `America/Guayaquil` (`UTC-5`).
- **Recurso reservable:** Sillón/Barbero (`Carlos Mendoza - Sillón 1`, `Mateo Ríos - Sillón 2`), cada uno con franjas horarias por día de la semana y compatibilidad por servicio.
- **No solapamiento:** Se rechaza cualquier reserva cuando `nuevoInicio < finExistente` y `nuevoFin > inicioExistente` para el mismo recurso. Se permite reservar inmediatamente al finalizar una cita previa.
- **Ciclo de estados:** `CONFIRMADA` -> `CANCELADA` (libera franja) o `ATENDIDA` (conserva historial).

## 2. Mapa de Navegación
- `/catalogo` (Público / Cliente / Admin): Catálogo de servicios activos y selector de fecha/recurso/franja disponible.
- `/acceso` (Público): Inicio de sesión y registro controlado (siempre crea rol `CLIENT`).
- `/mis-reservas` (Cliente autenticado): Consulta y cancelación de reservas futuras propias.
- `/admin` (Administrador): Gestión de servicios, activación/desactivación de recursos y control de reservas.

## 3. Modelo Preliminar de Datos (Cloud Firestore)
- `users/{uid}`: `{ uid, fullName, email, role: "CLIENT" | "ADMIN", createdAt }`
- `services/{id}`: `{ name, description, durationMin, price, active }`
- `resources/{id}`: `{ name, specialty, active, compatibleServiceIds[], schedule }`
- `bookings/{id}`: `{ clientId, clientName, serviceId, serviceName, resourceId, resourceName, dateStr, startTimeStr, endTimeStr, startMs, endMs, status, createdAtMs }`
