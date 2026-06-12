import { abrirDatabase, obtenerTodasCargas, importarCargas } from './database.js';
import { mostrarMensaje } from './utils.js';

const btnRespaldar = document.getElementById('btnRespaldar');
const btnRestaurar = document.getElementById('btnRestaurar');
const estadoRespaldo = document.getElementById('estadoRespaldo');

// Realizar respaldo (exportar a JSON)
async function realizarRespaldo() {
    try {
        const cargas = await obtenerTodasCargas();
        const respaldo = {
            fecha: new Date().toISOString(),
            version: '1.0',
            datos: cargas
        };
        
        const json = JSON.stringify(respaldo, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        link.href = url;
        link.download = `respaldo_combustible_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        estadoRespaldo.innerHTML = '✅ Respaldo creado exitosamente<br>Se ha descargado un archivo JSON';
        mostrarMensaje('Respaldo creado', 'exito');
    } catch (error) {
        estadoRespaldo.innerHTML = '❌ Error al crear respaldo: ' + error.message;
        mostrarMensaje('Error al respaldar', 'error');
    }
}

// Restaurar desde archivo
function restaurarDatos() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    
    input.onchange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const contenido = JSON.parse(e.target.result);
                
                if (!contenido.datos || !Array.isArray(contenido.datos)) {
                    throw new Error('Archivo de respaldo inválido');
                }
                
                await importarCargas(contenido.datos);
                estadoRespaldo.innerHTML = '✅ Datos restaurados correctamente<br>Recarga la página para ver los cambios';
                mostrarMensaje('Restauración completada', 'exito');
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } catch (error) {
                estadoRespaldo.innerHTML = '❌ Error al restaurar: ' + error.message;
                mostrarMensaje('Error al restaurar', 'error');
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

// Inicializar
async function init() {
    await abrirDatabase();
    
    btnRespaldar.addEventListener('click', realizarRespaldo);
    btnRestaurar.addEventListener('click', restaurarDatos);
    document.getElementById('btnVolver').addEventListener('click', () => window.location.href = 'index.html');
}

init();