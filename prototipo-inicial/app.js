const servicios = [
  { id: 's1', nombre: 'Corte Clásico', duracion: 30, precio: 10 },
  { id: 's2', nombre: 'Corte + Barba Ritual', duracion: 60, precio: 18 }
];
const reservas = [];

const listaServicios = document.getElementById('lista-servicios');
const selectServicio = document.getElementById('select-servicio');
const feedback = document.getElementById('mensaje-feedback');

servicios.forEach(s => {
  listaServicios.innerHTML += `<article class="card"><h3>${s.nombre}</h3><p>Duración: ${s.duracion} min · $${s.precio}</p></article>`;
  selectServicio.innerHTML += `<option value="${s.id}">${s.nombre} (${s.duracion} min)</option>`;
});

document.getElementById('form-reserva').addEventListener('submit', (e) => {
  e.preventDefault();
  const recursoId = document.getElementById('select-recurso').value;
  const fecha = document.getElementById('input-fecha').value;
  const inicio = document.getElementById('select-hora').value;

  if (!fecha) {
    feedback.className = 'error';
    feedback.textContent = 'Selecciona una fecha válida.';
    return;
  }
  const ocupado = reservas.some(r => r.recursoId === recursoId && r.fecha === fecha && r.inicio === inicio);
  if (ocupado) {
    feedback.className = 'error';
    feedback.textContent = 'Horario ocupado: ya existe una reserva en esa franja.';
    return;
  }
  reservas.push({ recursoId, fecha, inicio });
  feedback.className = 'ok';
  feedback.textContent = `Reserva confirmada para ${fecha} a las ${inicio}.`;
  document.getElementById('lista-reservas').innerHTML += `<li>${fecha} · ${inicio} · ${recursoId} [CONFIRMADA]</li>`;
});
