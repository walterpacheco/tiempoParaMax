let contadorId = 0;
let eventos = {}; // guardamos referencias de cada evento (fecha, gráfico, intervalo)

function calcularDiferencia(fechaObjetivo) {
  let ahora = new Date();
  let diferencia = fechaObjetivo - ahora;
  if (diferencia <= 0) return null;

  let segundos = Math.floor(diferencia / 1000);
  let minutos = Math.floor(segundos / 60);
  let horas = Math.floor(minutos / 60);
  let dias = Math.floor(horas / 24);
  let semanas = Math.floor(dias / 7);
  let meses = Math.floor(dias / 30.44);
  let años = Math.floor(dias / 365);

  return { años, meses: meses % 12, semanas: semanas % 4, dias: dias % 7, horas: horas % 24, minutos: minutos % 60, segundos: segundos % 60 };
}

function mostrarResultado(obj, contenedorId) {
  const resultado = document.getElementById(contenedorId);
  resultado.innerHTML = "";

  if (!obj) {
    resultado.innerHTML = `<div class="alert alert-danger">¡La fecha ya pasó!</div>`;
    return;
  }

  const colores = ["rojo", "azul", "verde", "amarillo"];
  const etiquetas = ["Años", "Meses", "Semanas", "Días", "Horas", "Minutos", "Segundos"];
  const valores = Object.values(obj);

  valores.forEach((valor, i) => {
    let color = colores[i % colores.length];
    resultado.innerHTML += `
      <div class="time-box ${color}">
        ${valor} <br> ${etiquetas[i]}
      </div>
    `;
  });
}

function inicializarGrafico(canvasId) {
  let ctx = document.getElementById(canvasId).getContext("2d");
  return new Chart(ctx, {
    type: 'doughnut',
    data: { labels: ['Progreso', 'Restante'], datasets: [{ data: [0, 100], backgroundColor: ['#2ecc71', '#e74c3c'] }] },
    options: { plugins: { legend: { display: true } } }
  });
}

function actualizarGrafico(grafico, fechaObjetivo, fechaInicio) {
  let ahora = new Date();
  let total = fechaObjetivo - fechaInicio;
  let restante = fechaObjetivo - ahora;

  if (restante <= 0) {
    grafico.data.datasets[0].data = [100, 0];
    grafico.update();
    return;
  }

  let porcentaje = 100 - Math.floor((restante / total) * 100);
  grafico.data.datasets[0].data = [porcentaje, 100 - porcentaje];
  grafico.update();
}

function crearEvento(nombre, fecha) {
  contadorId++;
  const resultadoId = `resultado${contadorId}`;
  const graficoId = `grafico${contadorId}`;
  const cardId = `card${contadorId}`;

  const col = document.createElement("div");
  col.className = "col-md-6 col-lg-4";
  col.setAttribute("id", cardId);

  col.innerHTML = `
    <div class="card shadow-sm h-100">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start">
          <h5 class="card-title" id="titulo-${cardId}">🎉 ${nombre}</h5>
          <div>
            <button class="btn btn-sm btn-outline-warning me-1" onclick="editarEvento('${cardId}')">✏️</button>
            <button class="btn btn-sm btn-outline-danger" onclick="eliminarEvento('${cardId}')">🗑</button>
          </div>
        </div>
        <p class="text-muted text-center" id="fecha-${cardId}">Fecha: ${fecha.toLocaleString()}</p>
        <div id="${resultadoId}" class="d-flex flex-wrap justify-content-center"></div>
        <div class="mt-3 text-center">
          <canvas id="${graficoId}" width="150" height="150"></canvas>
        </div>
      </div>
    </div>
  `;

  document.getElementById("eventosContainer").appendChild(col);

  const grafico = inicializarGrafico(graficoId);
  const fechaInicio = new Date();

  const intervalo = setInterval(() => {
    const diferencia = calcularDiferencia(eventos[cardId].fecha);
    mostrarResultado(diferencia, resultadoId);
    actualizarGrafico(grafico, eventos[cardId].fecha, fechaInicio);
  }, 1000);

  // guardar datos en memoria
  eventos[cardId] = { nombre, fecha, grafico, intervalo, resultadoId, graficoId };
}

function eliminarEvento(cardId) {
  const card = document.getElementById(cardId);
  if (card) {
    clearInterval(eventos[cardId].intervalo);
    delete eventos[cardId];
    card.remove();
  }
}

function editarEvento(cardId) {
  // cargar datos en modal
  document.getElementById("editCardId").value = cardId;
  document.getElementById("editNombreEvento").value = eventos[cardId].nombre;
  document.getElementById("editFechaEvento").value = eventos[cardId].fecha.toISOString().slice(0,16);

  const modal = new bootstrap.Modal(document.getElementById("editarEventoModal"));
  modal.show();
}

// guardar cambios del modal de edición
document.getElementById("formEditarEvento").addEventListener("submit", function(e) {
  e.preventDefault();
  const cardId = document.getElementById("editCardId").value;
  const nuevoNombre = document.getElementById("editNombreEvento").value;
  const nuevaFecha = new Date(document.getElementById("editFechaEvento").value);

  // actualizar datos en memoria
  eventos[cardId].nombre = nuevoNombre;
  eventos[cardId].fecha = nuevaFecha;

  // actualizar en la card
  document.getElementById(`titulo-${cardId}`).innerText = `🎉 ${nuevoNombre}`;
  document.getElementById(`fecha-${cardId}`).innerText = `Fecha: ${nuevaFecha.toLocaleString()}`;

  // cerrar modal
  bootstrap.Modal.getInstance(document.getElementById("editarEventoModal")).hide();
});

// CREAR NUEVO EVENTO
document.getElementById("formEvento").addEventListener("submit", function(e) {
  e.preventDefault();
  const nombre = document.getElementById("nombreEvento").value;
  const fecha = new Date(document.getElementById("fechaEvento").value);
  if (!nombre || isNaN(fecha)) return;

  crearEvento(nombre, fecha);

  this.reset();
  bootstrap.Modal.getInstance(document.getElementById("nuevoEventoModal")).hide();
});
