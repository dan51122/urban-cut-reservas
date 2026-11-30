# Plataforma Web para Gestión de Servicios y Reservas — Urban Cut Studio (Fase I)

- **URL Publicada:** https://urban-cut-reservas.web.app
- **Zona Horaria Oficial:** `America/Guayaquil` (UTC-5)
- **Integrante:** Daniel Eduardo Uyaguari Guaman
- **Asignatura:** Programación y Plataformas Web — Universidad Politécnica Salesiana (Cuenca)

---

## 1. Tecnologías y Versiones
- **Frontend:** Angular `22.3.0` (Standalone Components, Signals, Reactive Forms, Router Guards) + TypeScript
- **Backend / BaaS (Fase I):** Firebase `12.x` (Firebase Authentication, Cloud Firestore y Firebase Hosting)
- **Prototipo Base:** HTML5 semántico, CSS3 Grid/Flexbox y JavaScript ES6+

---

## 2. Estructura del Repositorio
```text
urban-cut-reservas/
├── prototipo-inicial/          # Maquetación inicial HTML5, CSS adaptable y JS puro
├── frontend-angular/           # Aplicación SPA Angular + Firebase
│   ├── src/app/core/           # Modelos, Guards y Servicios (Auth, Catalog, Booking)
│   ├── src/app/features/       # Vistas: Catálogo/Reserva, Acceso, Mis Reservas, Admin
│   ├── firebase.json           # Reescritura SPA para recarga directa de rutas
│   └── firestore.rules         # Reglas de seguridad por rol y propiedad de datos
├── docs/                       # Documento de arquitectura, bocetos y capturas de prueba
└── README.md                   # Documentación reproducible de Fase I