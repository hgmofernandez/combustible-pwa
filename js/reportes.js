import { abrirDatabase, filtrarCargas, obtenerEstaciones } from './database.js';
import { formatearPesos, formatearLitros, exportarCSV, fechaActual, mostrarMensaje } from './utils.js';

// Elementos
const fechaInicio = document.getElementById('fechaInicio');
const fechaFin = document.getElementById('fechaFin');
const filtroEstacion = document.getElementById('filtroEstacion');
const btnFiltrar = document.getElementById('btnFiltrar');
const btnExportarCSV = document.getElementById('btnExportarCSV');
const listaResultados = document.getElementById('listaResultados');
const estacionesFiltro = document.getElementById('estaciones-filtro');

let resultadosActuales = [];

// Cargar estaciones para filtro
async function cargarEstacionesFiltro() {
    const estaciones = await obtenerEstaciones();
    estacionesFiltro.innerHTML = estaciones.map(e => `<option value="${e}">`).join('');
}

// Mostrar resultados
function mostrarResultados(cargas) {
    if (cargas.length === 0) {
        listaResultados.innerHTML = '<div class="info" style="text-align:center;">No hay registros</div>';
        return;
    }
    
    listaResultados.innerHTML = cargas.map(c => `
        <div class="item-carga">
            <div>
                <span class="fecha">📅 ${c.fecha}</span>
                <span class="total">${formatearPesos(c.total)}</span>
            </div>
            <div class="detalle">
                ${c.tipoCombustible} oct | ${formatearLitros(c.cantidad)} | ${c.estacion} | ${c.kilometraje} km | ${c.metodoPago}
            </div>
        </div>
    `).join('');
}

// Aplicar filtros
async function aplicarFiltros() {
    const filtros = {
        fechaInicio: fechaInicio.value,
        fechaFin: fechaFin.value,
        estacion: filtroEstacion.value,
        tipo: document.querySelector('input[name="filtroTipo"]:checked').value
    };
    
    const resultados = await filtrarCargas(filtros);
    resultadosActuales = resultados;
    mostrarResultados(resultados);
    mostrarMensaje(`Se encontraron ${resultados.length} registros`, 'exito');
}

// Exportar a CSV
function exportarResultados() {
    if (resultadosActuales.length === 0) {
        mostrarMensaje('No hay datos para exportar', 'error');
        return;
    }
    exportarCSV(resultadosActuales, 'reporte_combustible');
}

// Inicializar
async function init() {
    await abrirDatabase();
    
    // Fechas por defecto: último mes
    const hoy = new Date();
    const haceUnMes = new Date();
    haceUnMes.setMonth(hoy.getMonth() - 1);
    
    fechaFin.value = fechaActual();
    fechaInicio.value = haceUnMes.toISOString().split('T')[0];
    
    await cargarEstacionesFiltro();
    
    btnFiltrar.addEventListener('click', aplicarFiltros);
    btnExportarCSV.addEventListener('click', exportarResultados);
    document.getElementById('btnVolver').addEventListener('click', () => window.location.href = 'index.html');
    
    // Cargar datos iniciales
    await aplicarFiltros();
}

init();