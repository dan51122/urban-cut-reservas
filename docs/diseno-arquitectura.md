# Diseño y Definición de la Solución — Urban Cut Studio

## 1. Contexto y Reglas de Negocio
- **Dominio:** Barbería y estudio de cuidado masculino (`Urban Cut Studio`).
- **Zona horaria oficial:** `America/Guayaquil` (`UTC-5`).
- **Recurso reservable:** Sillón/Barbero (`Carlos Mendoza · Sillón 1`, `Mateo Ríos · Sillón 2`), cada uno con franjas horarias por día de la semana y compatibilidad por servicio.
- **No solapamiento:** Se rechaza cualquier reserva cuando `nuevoInicio < finExistente` y `nuevoFin > inicioExistente` para el mismo recurso. Se permite reservar inmediatamente al finalizar una cita previa.
- **Ciclo de estados:** `CONFIRMADA` -> `CANCELADA` (libera franja) o `ATENDIDA` (conserva historial).

## 2. Mapa de Navegación
- `/servicios` (Público / Cliente / Admin — ruta por defecto): Catálogo de servicios activos con fotografías, precios, guía en tres pasos y selector de barbero/fecha/franja disponible.
- `/acceso` (Público): Inicio de sesión y registro controlado (siempre crea rol `CLIENT`).
- `/mis-reservas` (Cliente autenticado — protegido con `authGuard`): Consulta y cancelación de reservas futuras propias.
- `/admin` (Administrador — protegido con `adminGuard`): Gestión de servicios, activación/desactivación de barberos, configuración de horarios y control de reservas.

## 3. Modelo de Datos (Cloud Firestore)
- `users/{uid}`: `{ uid, fullName, email, role: "CLIENT" | "ADMIN", createdAt }`
- `services/{id}`: `{ name, description, durationMin, price, category, imageUrl, active }`
- `resources/{id}`: `{ name, specialty, active, compatibleServiceIds[], schedule }`
- `bookings/{id}`: `{ clientId, clientName, serviceId, serviceName, resourceId, resourceName, dateStr, startTimeStr, endTimeStr, startMs, endMs, status, createdAtMs }`

## 4. Evidencias Adjuntas en `/docs`
- `image1.png` – `image2.png`: Vista principal de catálogo y selector de disponibilidad horaria en tiempo real.
- `image3.png`: Vista **Mis Reservas** del cliente con citas confirmadas y opción de cancelación.
- `image4.png` – `image5.png`: Panel de **Administración** con gestión de servicios, horarios de barberos y filtrado de reservas.
- `image6.png`: Adaptación responsiva en resolución móvil.