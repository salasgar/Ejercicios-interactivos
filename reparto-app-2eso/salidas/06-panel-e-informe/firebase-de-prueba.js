// Firebase de mentira para comprobar el panel en Chrome sin cuenta ni red (tarea 06 del reparto P2E).
// Sustituye a src/firebase.js en una copia servida aparte: nunca va al repositorio con ese nombre.
// Espacio inventado: seis alumnos (el 4 y el 5 con curso 2 escrito antes de tiempo; el 5, pendiente de 1.º),
// tareas de 1.º, una de 2.º (unidad 21, con un ejercicio de 1.º) y una de pendientes (unidad 20).
// `localStorage['prueba.permiso']` = 'no' hace que las escrituras de curso fallen con «permission-denied».

const UID = 'profe-de-prueba';
const USUARIO = { uid: UID, email: 'profe-de-prueba@example.invalid' };
const AHORA = Date.now();
const hoy = new Date();
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dias = n => iso(new Date(hoy.getTime() + n * 86400000));

const codigos = [
  { id: 'K7QMP3XA', profesor: UID, n: 1, alta: 1 },
  { id: 'H4RTW9BC', profesor: UID, n: 2, alta: 1 },
  { id: 'Z2NV8KDE', profesor: UID, n: 3, alta: 1 },
  { id: 'M5PQ7RFG', profesor: UID, n: 4, alta: 1, curso: 2 },
  { id: 'T3WX6YHJ', profesor: UID, n: 5, alta: 1, curso: 2, pendientes: [1] },
  { id: 'B8CD2EKL', profesor: UID, n: 6, alta: 1 },
];
const tarea = (id, unidad, titulo, estrella, extra = {}) => ({ id, unidad, titulo: { es: titulo, en: titulo }, estrella, elegir: [], nElegir: 0, ...extra });
const config = {
  unidades: [],
  tareas: [
    tarea(1, 1, 'Semana 1', [['semaforo', 1], ['recta', 1]], { desde: dias(-20), hasta: dias(-13) }),
    tarea(2, 2, 'Semana 2', [['semaforo', 2], ['recta', 2]], { desde: dias(-6), hasta: dias(3) }),
    tarea(3, 21, 'Repaso para 2.º', [['recta', 1]], { desde: dias(-6), hasta: dias(2) }),
    tarea(4, 20, 'Pendientes: bloque 1', [['semaforo', 1]], { desde: dias(-6), hasta: dias(5) }),
    tarea(5, 2, 'Refuerzo (asignada)', [['recta', 3]], { asignada: true }),
  ],
};
const ej = terminado => ({ puntos: terminado ? 10 : 4, objetivo: 10, vidas: 5, racha: 0, aciertos: terminado ? 10 : 4, fallos: 2, reinicios: 0, terminado, dia: 120, repeticiones: 0, seg: 90 });
const docTarea = (t, slug, codigo, ejs) => ({ id: `t${t}--${slug}--${codigo}`, estado: JSON.stringify({ ej: ejs }), actualizado: AHORA - 3600000 });
const documentos = {
  'progreso-libre': [{ id: 'semaforo--K7QMP3XA', estado: JSON.stringify({ ej: [ej(true), ej(false)] }), actualizado: AHORA - 7200000 }],
  'progreso-tareas': [
    docTarea(2, 'semaforo', 'K7QMP3XA', [null, ej(true)]),
    docTarea(2, 'recta', 'K7QMP3XA', [null, ej(true)]),
    docTarea(2, 'semaforo', 'M5PQ7RFG', [null, ej(false)]),
    docTarea(3, 'recta', 'M5PQ7RFG', [ej(true)]),
    docTarea(3, 'recta', 'T3WX6YHJ', [ej(false)]),
    docTarea(4, 'semaforo', 'T3WX6YHJ', [ej(true)]),
  ],
  'asignaciones': [{ id: 'H4RTW9BC', tareas: [5], actualizado: AHORA - 86400000 }],
  'fallos': [
    { id: 'f1', alumno: 'K7QMP3XA', practica: 'semaforo', ejercicio: 1, item: '3 < 5', feedback: 'Mira el signo.', idioma: 'es', t: AHORA - 3600000, tarea: 2 },
    { id: 'f2', alumno: 'T3WX6YHJ', practica: 'recta', ejercicio: 1, item: '-2', feedback: 'A la izquierda.', idioma: 'es', t: AHORA - 3600000, tarea: 3 },
  ],
};

const permiso = () => { try { return localStorage.getItem('prueba.permiso') !== 'no'; } catch { return true; } };
const denegado = () => Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
const escrituras = (globalThis.__escrituras = []);

export function mensajeDeError(e) {
  return e?.code === 'permission-denied' ? 'No tienes permiso para hacer eso. Revisa las reglas de Firestore y el PROFESOR_UID.' : e?.message ?? String(e);
}

export async function iniciarFirebase() {
  const panel = {
    estadoProfesor: async () => 'activo',
    pedirAlta: async () => {},
    crearEspacio: async () => {},
    listarMisCodigos: async () => codigos.map(c => ({ ...c })),
    leerConfig: async () => ({ json: JSON.stringify(config), actualizado: AHORA }),
    guardarConfig: async json => { escrituras.push(['config', json]); Object.assign(config, JSON.parse(json)); },
    leerNombresCifrados: async () => null,
    guardarNombresCifrados: async () => {},
    leerDesde: async sub => (documentos[sub === 'progreso' ? 'progreso-libre' : sub] ?? []).map(d => ({ ...d })),
    guardarAsignacion: async (codigo, tareas, marca) => { escrituras.push(['asignacion', codigo, tareas, marca]); return tareas; },
    crearCodigos: async (lista, opciones = {}) => {
      if ((opciones.curso ?? 1) > 1 && !permiso()) throw denegado();
      escrituras.push(['crearCodigos', lista, opciones]);
      for (const { codigo, n } of lista) codigos.push({ id: codigo, profesor: UID, n, alta: AHORA, ...((opciones.curso ?? 1) > 1 && { curso: opciones.curso }) });
      return { creados: lista.map(x => x.codigo), chocan: [] };
    },
    cambiarMarcaCurso: async (codigo, { curso = 1, pendientes = [] } = {}) => {
      if (!permiso()) throw denegado();
      escrituras.push(['cambiarMarcaCurso', codigo, curso, pendientes]);
      const c = codigos.find(x => x.id === codigo);
      delete c.curso; delete c.pendientes;
      if (curso > 1) c.curso = curso;
      if (pendientes.length) c.pendientes = pendientes;
      return { curso, pendientes };
    },
    cambiarNumero: async () => {}, borrarCodigo: async () => {},
    listarProfesores: async () => [], listarSolicitudes: async () => [], darDeAlta: async () => {}, darDeBaja: async () => {}, borrarSolicitud: async () => {},
    leerLectores: async () => [], guardarLectores: async () => [],
  };
  return {
    observarSesion: cb => { cb(USUARIO); return () => {}; },
    usuario: () => USUARIO,
    entrarConGoogle: async () => {},
    salir: async () => {},
    datos: { panel },
  };
}
