import { 
    abrirDatabase, insertarCarga, obtenerUltimaCarga, obtenerUltimoKilometraje,
    obtenerEstaciones, obtenerResumenMensual, obtenerTodasCargas 
} from './database.js';
import { formatearPesos, formatearLitros, fechaActual, mesActual, mostrarMensaje } from './utils.js';

// Elementos del DOM
const fechaInput = document.getElementById('fecha');
const cantidadInput = document.getElementById('cantidad');
const precioInput = document.getElementById('precio');
const estacionInput = document.getElementById('estacion');
const kilometrajeInput = document.getElementById('kilometraje');
const btnRegistrar = document.getElementById('btnRegistrar');
const btnLimpiar = document.getElementById('btnLimpiar');
const ultimaCargaDiv = document.getElementById('ultimaCarga');
const resumenMesDiv = document.getElementById('resumenMes');
const estacionesLista = document.getElementById('estaciones-lista');

// Cargar preferencias desde localStorage
function cargarPreferencias() {
    const ultimaEstacion = localStorage.getItem('ultimaEstacion');
    if (ultimaEstacion) estacionInput.value = ultimaEstacion;
    
    const ultimoTipo = localStorage.getItem('ultimoTipo');
    if (ultimoTipo) {
        const radio = document.querySelector(`input[name="tipo"][value="${ultimoTipo}"]`);
        if (radio) radio.checked = true;
    }
    
    const ultimoPago = localStorage.getItem('ultimoPago');
    if (ultimoPago) {
        const radio = document.querySelector(`input[name="pago"][value="${ultimoPago}"]`);
        if (radio) radio.checked = true;
    }
}

// Guardar preferencias
function guardarPreferencias() {
    localStorage.setItem('ultimaEstacion', estacionInput.value);
    const tipoSeleccionado = document.querySelector('input[name="tipo"]:checked');
    if (tipoSeleccionado) localStorage.setItem('ultimoTipo', tipoSeleccionado.value);
    const pagoSeleccionado = document.querySelector('input[name="pago"]:checked');
    if (pagoSeleccionado) localStorage.setItem('ultimoPago', pagoSeleccionado.value);
}

// Cargar lista de estaciones históricas
async function cargarEstacionesHistoricas() {
    const estaciones = await obtenerEstaciones();
    estacionesLista.innerHTML = estaciones.map(e => `<option value="${e}">`).join('');
}

// Mostrar última carga
async function mostrarUltimaCarga() {
    const ultima = await obtenerUltimaCarga();
    if (ultima) {
        ultimaCargaDiv.innerHTML = `Última carga: ${ultima.fecha} - ${ultima.tipoCombustible} oct - ${ultima.estacion} - ${formatearPesos(ultima.total)}`;
    } else {
        ultimaCargaDiv.innerHTML = 'Última carga: --';
    }
}

// Mostrar resumen del mes
async function mostrarResumenMes() {
    const resumen = await obtenerResumenMensual(mesActual());
    resumenMesDiv.innerHTML = `
        Total gastado: ${formatearPesos(resumen.totalGastado)}<br>
        Litros: ${formatearLitros(resumen.totalLitros)}<br>
        Promedio: ${formatearPesos(resumen.promedio)}/L<br>
        Cargas: ${resumen.cantidad}
    `;
}

// Registrar nueva carga
async function registrarCarga() {
    // Validaciones
    const fecha = fechaInput.value;
    if (!fecha) {
        mostrarMensaje('Ingrese fecha', 'error');
        return;
    }
    
    const tipoCombustible = parseInt(document.querySelector('input[name="tipo"]:checked').value);
    const cantidad = parseFloat(cantidadInput.value);
    if (!cantidad || cantidad <= 0) {
        mostrarMensaje('Ingrese cantidad válida', 'error');
        return;
    }
    
    const precioUnitario = parseInt(precioInput.value);
    if (!precioUnitario || precioUnitario <= 0) {
        mostrarMensaje('Ingrese precio válido', 'error');
        return;
    }
    
    const estacion = estacionInput.value.trim();
    if (!estacion) {
        mostrarMensaje('Ingrese estación', 'error');
        return;
    }
    
    const kilometraje = parseInt(kilometrajeInput.value);
    if (!kilometraje || kilometraje <= 0) {
        mostrarMensaje('Ingrese kilometraje válido', 'error');
        return;
    }
    
    // Validar kilometraje
    const ultimoKm = await obtenerUltimoKilometraje();
    if (kilometraje <= ultimoKm) {
        mostrarMensaje(`El kilometraje (${kilometraje}) debe ser mayor al último registro (${ultimoKm})`, 'error');
        return;
    }
    
    const metodoPago = document.querySelector('input[name="pago"]:checked').value;
    const total = Math.round(cantidad * precioUnitario);
    
    const carga = {
        fecha,
        tipoCombustible,
        cantidad,
        precioUnitario,
        total,
        estacion,
        kilometraje,
        metodoPago
    };
    
    try {
        await insertarCarga(carga);
        guardarPreferencias();
        mostrarMensaje('✅ Carga registrada exitosamente', 'exito');
        limpiarFormulario();
        await mostrarUltimaCarga();
        await mostrarResumenMes();
        await cargarEstacionesHistoricas();
    } catch (error) {
        mostrarMensaje('❌ Error al registrar: ' + error.message, 'error');
    }
}

// Limpiar formulario
function limpiarFormulario() {
    fechaInput.value = fechaActual();
    cantidadInput.value = '';
    precioInput.value = '';
    kilometrajeInput.value = '';
    document.querySelector('input[name="tipo"][value="95"]').checked = true;
    document.querySelector('input[name="pago"][value="efectivo"]').checked = true;
}

// Navegación
function navegar(url) {
    window.location.href = url;
}

// Inicializar
async function init() {
    await abrirDatabase();
    fechaInput.value = fechaActual();
    cargarPreferencias();
    await cargarEstacionesHistoricas();
    await mostrarUltimaCarga();
    await mostrarResumenMes();
    
    btnRegistrar.addEventListener('click', registrarCarga);
    btnLimpiar.addEventListener('click', limpiarFormulario);
    document.getElementById('btnListado').addEventListener('click', () => navegar('reportes.html'));
    document.getElementById('btnReportes').addEventListener('click', () => navegar('reportes.html'));
    document.getElementById('btnRespaldos').addEventListener('click', () => navegar('respaldos.html'));
}

init();