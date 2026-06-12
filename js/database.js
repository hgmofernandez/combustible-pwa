const DB_NAME = 'CombustibleDB';
const DB_VERSION = 1;
const STORE_NAME = 'cargas';

let db = null;

// Abrir base de datos
export function abrirDatabase() {
    return new Promise((resolve, reject) => {
        if (db && db.name === DB_NAME) {
            resolve(db);
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                const store = database.createObjectStore(STORE_NAME, { 
                    keyPath: 'id', 
                    autoIncrement: true 
                });
                store.createIndex('fecha', 'fecha', { unique: false });
                store.createIndex('estacion', 'estacion', { unique: false });
                store.createIndex('tipoCombustible', 'tipoCombustible', { unique: false });
            }
        };
    });
}

// Insertar carga
export async function insertarCarga(carga) {
    const database = await abrirDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.add(carga);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Obtener todas las cargas
export async function obtenerTodasCargas() {
    const database = await abrirDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
    });
}

// Obtener última carga
export async function obtenerUltimaCarga() {
    const cargas = await obtenerTodasCargas();
    if (cargas.length === 0) return null;
    cargas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    return cargas[0];
}

// Obtener último kilometraje
export async function obtenerUltimoKilometraje() {
    const cargas = await obtenerTodasCargas();
    if (cargas.length === 0) return 0;
    cargas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    return cargas[0].kilometraje || 0;
}

// Obtener estaciones únicas
export async function obtenerEstaciones() {
    const cargas = await obtenerTodasCargas();
    const estaciones = [...new Set(cargas.map(c => c.estacion))];
    return estaciones.sort();
}

// Filtrar cargas
export async function filtrarCargas(filtros) {
    let cargas = await obtenerTodasCargas();
    
    // Filtro por fecha
    if (filtros.fechaInicio) {
        cargas = cargas.filter(c => c.fecha >= filtros.fechaInicio);
    }
    if (filtros.fechaFin) {
        cargas = cargas.filter(c => c.fecha <= filtros.fechaFin);
    }
    
    // Filtro por estación
    if (filtros.estacion && filtros.estacion !== '') {
        cargas = cargas.filter(c => c.estacion === filtros.estacion);
    }
    
    // Filtro por tipo
    if (filtros.tipo && filtros.tipo !== 'todos') {
        cargas = cargas.filter(c => c.tipoCombustible == filtros.tipo);
    }
    
    cargas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    return cargas;
}

// Obtener resumen mensual
export async function obtenerResumenMensual(fecha) {
    const cargas = await obtenerTodasCargas();
    const [year, month] = fecha.split('-');
    const cargasMes = cargas.filter(c => {
        const [cYear, cMonth] = c.fecha.split('-');
        return cYear === year && cMonth === month;
    });
    
    const totalGastado = cargasMes.reduce((sum, c) => sum + c.total, 0);
    const totalLitros = cargasMes.reduce((sum, c) => sum + c.cantidad, 0);
    const promedio = totalLitros > 0 ? Math.round(totalGastado / totalLitros) : 0;
    
    return { totalGastado, totalLitros, promedio, cantidad: cargasMes.length };
}

// Eliminar todas las cargas (para restauración)
export async function eliminarTodasCargas() {
    const database = await abrirDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

// Importar cargas (para restauración)
export async function importarCargas(cargas) {
    await eliminarTodasCargas();
    for (const carga of cargas) {
        await insertarCarga(carga);
    }
}