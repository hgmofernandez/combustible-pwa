// Formatear pesos chilenos
export function formatearPesos(valor) {
    return '$' + valor.toLocaleString('es-CL');
}

// Formatear litros
export function formatearLitros(valor) {
    return valor.toFixed(1) + ' L';
}

// Obtener fecha actual en YYYY-MM-DD
export function fechaActual() {
    const hoy = new Date();
    return hoy.toISOString().split('T')[0];
}

// Obtener mes actual en YYYY-MM
export function mesActual() {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
}

// Exportar a CSV
export function exportarCSV(cargas, nombreArchivo = 'reporte_combustible') {
    if (!cargas || cargas.length === 0) {
        alert('No hay datos para exportar');
        return;
    }
    
    const headers = ['Fecha', 'Tipo Combustible', 'Cantidad (L)', 'Precio Unitario ($)', 'Total ($)', 'Estación', 'Kilometraje', 'Método Pago'];
    const filas = cargas.map(c => [
        c.fecha,
        c.tipoCombustible,
        c.cantidad,
        c.precioUnitario,
        c.total,
        c.estacion,
        c.kilometraje,
        c.metodoPago
    ]);
    
    const csvContent = [headers, ...filas].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${nombreArchivo}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    alert('✅ CSV exportado exitosamente');
}

// Mostrar mensaje temporal
export function mostrarMensaje(texto, tipo = 'exito') {
    const div = document.createElement('div');
    div.className = `mensaje-${tipo}`;
    div.textContent = texto;
    document.querySelector('main').insertBefore(div, document.querySelector('main').firstChild);
    setTimeout(() => div.remove(), 3000);
}