# Plataforma Web para Gestión de Servicios y Reservas — Urban Cut Studio (Fase I)

- **URL Publicada en Producción:** https://urban-cut-reservas.web.app
- **Repositorio GitHub:** https://github.com/dan51122/urban-cut-reservas (etiqueta `fase-1`)
- **Zona Horaria Oficial:** `America/Guayaquil` (UTC-5)
- **Integrante:** Daniel Eduardo Uyaguari Guaman
- **Asignatura:** Programación y Plataformas Web — Universidad Politécnica Salesiana (Cuenca)

---

## 1. Descripción del Proyecto y Contexto
**Urban Cut Studio** es una aplicación web de página única (SPA) diseñada para centralizar el catálogo de servicios, la disponibilidad de sillones/barberos y la gestión de citas de una barbería masculina, evitando cruces de horarios y registros manuales.

### Flujo Principal
1. **Visitante:** Consulta el catálogo de servicios activos, detalles, precios y disponibilidad en tiempo real.
2. **Cliente (`CLIENT`):** Se registra o inicia sesión, selecciona servicio, barbero, fecha y franja horaria libre, confirma su reserva y consulta o cancela sus citas futuras desde **Mis Reservas**.
3. **Administrador (`ADMIN`):** Gestiona el catálogo (crear, editar, activar/desactivar servicios), configura franjas horarias de atención por barbero y administra el estado de las reservas (`CONFIRMADA`, `ATENDIDA`, `CANCELADA`).

---

## 2. Tecnologías y Versiones
- **Frontend:** Angular `22.3.0` (Standalone Components, Signals, Reactive Forms, Router Guards) + TypeScript
- **Backend / BaaS (Fase I):** Firebase `12.x` (Firebase Authentication, Cloud Firestore y Firebase Hosting)
- **Prototipo Base:** HTML5 semántico, CSS3 Grid/Flexbox y JavaScript ES6+
- **Control de Versiones:** Git y GitHub

---

## 3. Estructura del Repositorio
```text
urban-cut-reservas/
├── prototipo-inicial/              # Maquetación inicial HTML5, CSS adaptable y JS puro
├── frontend-angular/               # Aplicación SPA Angular + Firebase
│   ├── public/images/              # Recursos gráficos locales (corte.jpg, barba.jpg, premium.jpg)
│   ├── src/app/core/
│   │   ├── guards/                 # Protección de rutas (authGuard, adminGuard)
│   │   ├── models/                 # Interfaces TypeScript (UserProfile, ServiceItem, ResourceItem, BookingItem)
│   │   └── services/               # Servicios inyectables (AuthService, CatalogService, BookingService)
│   ├── src/app/features/           # Vistas: Catálogo/Reserva, Acceso, Mis Reservas y Panel Admin
│   ├── firebase.json               # Reescritura SPA y despliegue de Hosting + Firestore Rules
│   └── firestore.rules             # Reglas de seguridad declarativas por rol y propiedad
├── docs/                           # Diseño de arquitectura, modelo de datos y evidencias (image1..image6)
└── README.md                       # Documentación reproducible de Fase I
```

---

## 4. Instalación y Ejecución Local

### Requisitos Previos
- **Node.js** v20 o superior y **npm**
- **Angular CLI** (`npm install -g @angular/cli`)
- **Firebase CLI** (`npm install -g firebase-tools`)

### Pasos de Ejecución
1. Clonar el repositorio e ingresar al proyecto Angular:
   ```bash
   git clone [https://github.com/dan51122/urban-cut-reservas.git](https://github.com/dan51122/urban-cut-reservas.git)
   cd urban-cut-reservas/frontend-angular
   ```
2. Instalar las dependencias del proyecto:
   ```bash
   npm install
   ```
3. Verificar la configuración de Firebase en `src/app/core/services/firebase.config.ts` con las credenciales públicas del proyecto web de Firebase (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
4. Iniciar el servidor de desarrollo local:
   ```bash
   ng serve
   ```
   Abrir en el navegador `http://localhost:4200`.

### Compilación y Despliegue en Firebase
```bash
npm run build
firebase deploy
```

---

## 5. Autenticación, Roles y Procedimiento de Acceso

### Cuentas de Prueba (Cliente)
- **Correo:** `ejemplo@gmail.com`
- **Contraseña:** `ejemplo123`
- *(Las credenciales de administrador se entregan por el canal privado de la plataforma AVAC).*

### Asignación Controlada del Rol Administrador (`ADMIN`)
Por seguridad, el registro público (`/acceso`) crea exclusivamente cuentas con rol `CLIENT`, validación reforzada en el servidor mediante `firestore.rules` (`request.resource.data.role == 'CLIENT'`). Para promover un usuario a administrador:
1. Registrar el usuario desde la interfaz web o crearlo en **Firebase Console → Authentication**.
2. Abrir **Cloud Firestore → colección `users` → documento `{uid}`** del usuario.
3. Editar el campo `role` cambiando su valor de `"CLIENT"` a `"ADMIN"`.

---

## 6. Revisión de Usabilidad y Mejoras Aplicadas
Tras realizar pruebas de recorrido con un usuario externo y verificar navegación por teclado (`Tab`, `Enter`, foco visible), etiquetas de formulario y adaptación móvil, se incorporaron las siguientes mejoras:
- **Guía de reserva en 3 pasos** visible en la cabecera principal (*01. Ingresa con tu cuenta*, *02. Elige un servicio*, *03. Elige el horario de tu conveniencia*).
- **Retroalimentación explícita:** Alertas de confirmación, mensajes de error ante horarios ocupados o fechas pasadas, y mensajes de estado vacío cuando no existen turnos libres.
- **Diseño adaptable:** Ajuste de cuadrículas responsivas (`CSS Grid` con `auto-fit` y `minmax`) para evitar desbordamientos en pantallas móviles.

---

## 7. Limitaciones Conocidas (Alcance Fase I)
- **Concurrencia simultánea:** En Fase I la validación anti-solapamientos se ejecuta mediante consulta previa en Cloud Firestore y filtrado en `BookingService`; el bloqueo transaccional atómico en servidor se implementará en la Fase II con Spring Boot y PostgreSQL.
- **Horarios por día:** Desde el panel administrativo se edita la franja base de lunes a viernes; los horarios de fin de semana se definen en la configuración inicial de cada barbero.
- **Notificaciones y pagos:** No se incluyen pasarelas de pago ni envío de correos transaccionales externos por estar fuera del alcance mínimo de la Fase I.

---

## 8. Declaración de Uso Responsable de Inteligencia Artificial
En cumplimiento con los lineamientos de integridad académica de la asignatura, se declara el uso de herramientas de IA generativa como apoyo técnico durante el desarrollo de la Fase I:
- **Herramienta utilizada:** Google Gemini.
- **Finalidad:** Apoyo en la comprensión de arquitectura Angular/Firebase, depuración de errores de compilación y reglas de Firestore, y estructuración de la documentación.
- **Partes asistidas:**
  1. Lógica de cálculo de franjas disponibles y detección de solapamientos (`BookingService`) estandarizada a `America/Guayaquil (UTC-5)`.
  2. Depuración de reglas de seguridad declarativas en `firestore.rules` (incluyendo formato UTF-8 sin BOM para despliegue con Firebase CLI).
  3. Corrección de duplicidad en la carga inicial de datos (`CatalogService.seedDemoData`) mediante IDs canónicos fijos y optimización de consultas sin índices compuestos.
  4. Estructuración de este `README.md` y del informe de práctica.
- **Verificaciones realizadas:** Todo el código fue revisado, adaptado al dominio del proyecto y verificado en producción sobre `https://urban-cut-reservas.web.app` comprobando creación de cuentas, reservas, bloqueo de horarios ocupados, cancelaciones y permisos por rol.