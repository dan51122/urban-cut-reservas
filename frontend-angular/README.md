# Plataforma Web para Gestión de Servicios y Reservas - Urban Cut Studio (Fase I)

- **URL Publicada:** https://urban-cut-reservas.web.app
- **Zona Horaria:** America/Guayaquil (UTC-5)
- **Integrante:** Daniel Eduardo Uyaguari Guaman

## Estructura del Repositorio
- `/prototipo-inicial`: Primera interfaz en HTML5 semántico, CSS adaptable y validación JavaScript.
- `/frontend-angular`: Aplicación Angular conectada a Firebase Authentication, Cloud Firestore y Firebase Hosting.
- `/docs`: Documentación de diseño, modelo de datos y capturas de evidencia de flujos.

## Instalación y Ejecución Local
1. `cd frontend-angular`
2. `npm install`
3. `ng serve` (abrir `http://localhost:4200`)

## Procedimiento Controlado de Asignación de Administrador
1. El registro público en `/acceso` asigna siempre `role: "CLIENT"` (aplicado por interfaz y validado en `frontend-angular/firestore.rules`).
2. Para crear un administrador: en Firebase Console -> Firestore Database -> colección `users`, editar el campo `role` del usuario de `"CLIENT"` a `"ADMIN"`, cerrar sesión y volver a iniciar.

## Revisión de Usabilidad y Accesibilidad
- **Pruebas realizadas:** Recorrido completo en escritorio, vista móvil (375px) y navegación por teclado (`Tab`).
- **Mejoras aplicadas:** Contorno `:focus-visible` de alto contraste en controles interactivos, mensajes descriptivos en estados vacíos (sin horarios disponibles o sin reservas) y alertas accesibles (`role="alert"`) en confirmaciones y cancelaciones.

## Declaración de Uso Responsable de IA
- **Herramienta:** Asistente de IA generativa.
- **Uso:** Apoyo en la estructura de modelos TypeScript, cálculo de intervalos sin solapamiento y reglas de seguridad de Firestore.
- **Verificación:** Todo el código fue integrado, compilado, desplegado y verificado manualmente por el autor en entorno real.
