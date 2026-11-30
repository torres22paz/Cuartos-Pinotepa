/* =====================================================================
   utilidades.js — Herramientas funcionales y cálculos puros
   ---------------------------------------------------------------------
   [FUNCIONAL] Todo este archivo es programación funcional:
     • Funciones PURAS: con los mismos datos regresan siempre el mismo
       resultado y no modifican nada fuera de ellas (no tocan la página,
       ni variables globales, ni los datos que reciben).
     • Funciones de ORDEN SUPERIOR: funciones que reciben o regresan
       otras funciones (pipe, debounce, los predicados "currificados").
     • INMUTABILIDAD: se usa Object.freeze y nunca se modifica un dato,
       siempre se crea uno nuevo.

   Excepción marcada con [EFECTO]: "almacen" (localStorage), que sí
   escribe fuera del programa. Se deja aquí aislada y señalada.
   ===================================================================== */
'use strict';

window.CP_UTIL = (() => {

  /* -------------------------------------------------------------------
     [FUNCIONAL] pipe — composición de funciones
     pipe(f, g, h)(x)  es lo mismo que  h(g(f(x)))
     Permite escribir la búsqueda como una "tubería" de pasos pequeños.
     reduce recorre la lista de funciones pasando el resultado de una a
     la siguiente.
     ------------------------------------------------------------------- */
  const pipe = (...fns) => (valor) => fns.reduce((acumulado, fn) => fn(acumulado), valor);

  /* -------------------------------------------------------------------
     [FUNCIONAL] Ordenar SIN modificar el arreglo original
     Array.sort cambia el arreglo que recibe (no es puro). Aquí se copia
     primero con [...lista] y se ordena la copia.
     Está "currificada": ordenarPor(comparador) regresa otra función que
     espera la lista. Así encaja dentro de pipe().
     ------------------------------------------------------------------- */
  const ordenarPor = (comparador) => (lista) => [...lista].sort(comparador);
  const filtrar = (predicado) => (lista) => lista.filter(predicado);
  const mapear = (fn) => (lista) => lista.map(fn);
  const tomar = (n) => (lista) => lista.slice(0, n);

  /* -------------------------------------------------------------------
     [FUNCIONAL] Distancia — fórmula de Haversine
     Distancia en línea recta entre dos puntos de la Tierra, en km.
     Función pura: solo matemáticas, no depende de nada externo.
     ------------------------------------------------------------------- */
  const RADIO_TIERRA_KM = 6371;
  const aRad = (grados) => grados * Math.PI / 180;

  const haversineKm = (lat1, lng1, lat2, lng2) => {
    const dLat = aRad(lat2 - lat1);
    const dLng = aRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(aRad(lat1)) * Math.cos(aRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(a));
  };

  /* -------------------------------------------------------------------
     [FUNCIONAL] Costo real al mes
     renta + servicios que se pagan aparte + transporte (si queda lejos).
     reduce suma todos los montos de "aparte" sin usar un ciclo for.
     Regresa un objeto NUEVO y congelado con el desglose.
     ------------------------------------------------------------------- */
  const costoReal = (cuarto, distanciaKm, cfg) => {
    const extras = Object.values(cuarto.aparte).reduce((suma, monto) => suma + monto, 0);
    const transporte = distanciaKm > cfg.umbralTransporteKm ? cfg.transporteMensual : 0;
    return Object.freeze({ renta: cuarto.renta, extras, transporte, total: cuarto.renta + extras + transporte });
  };

  /* -------------------------------------------------------------------
     [FUNCIONAL] Puntaje de 0 a 100 para desempatar dentro de un mismo
     nivel de recomendación (el nivel lo decide reglas.js).
     Pesa: lo que te sobra del presupuesto (50 %), cercanía (35 %) y
     servicios incluidos (15 %).
     ------------------------------------------------------------------- */
  const limitar = (n) => Math.max(0, Math.min(1, n));
  const puntaje = (total, distanciaKm, nIncluidos, presupuesto, maxKm, nServicios) => Math.round(100 * (
    0.50 * limitar(1 - total / (presupuesto * 1.25)) +
    0.35 * limitar(1 - distanciaKm / Math.max(maxKm, 0.5)) +
    0.15 * limitar(nIncluidos / nServicios)
  ));

  /* -------------------------------------------------------------------
     [FUNCIONAL] Comparadores: funciones guardadas en un objeto.
     Elegir el orden es elegir una función: ORDEN[f.orden].
     "recomendado" ordena primero por nivel lógico y luego por puntaje.
     ------------------------------------------------------------------- */
  const ORDEN = Object.freeze({
    recomendado: (a, b) => a.clasificacion.rango - b.clasificacion.rango || b.puntaje - a.puntaje,
    precio:      (a, b) => a.costo.total - b.costo.total,
    distancia:   (a, b) => a.distanciaKm - b.distanciaKm
  });

  /* -------------------------------------------------------------------
     [FUNCIONAL] Formato de números
     OPTIMIZACIÓN: el formateador se crea UNA vez y se reutiliza.
     ------------------------------------------------------------------- */
  const fmtDinero = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const dinero = (n) => fmtDinero.format(n);
  const km = (n) => n < 1 ? `${Math.round(n * 1000)} m` : `${n.toFixed(1)} km`;

  /* -------------------------------------------------------------------
     [FUNCIONAL] Seguridad: escapar texto antes de meterlo en HTML.
     Evita que un texto con "<script>" se ejecute (ataque XSS).
     ------------------------------------------------------------------- */
  const MAPA_ESCAPE = Object.freeze({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' });
  const esc = (txt) => String(txt).replace(/[&<>"']/g, (c) => MAPA_ESCAPE[c]);

  /* -------------------------------------------------------------------
     [FUNCIONAL] debounce — función de orden superior con CIERRE (closure)
     Recibe una función y regresa OTRA que espera una pausa antes de
     ejecutarla. La variable "t" queda guardada dentro del cierre.
     OPTIMIZACIÓN: al mover la barra del presupuesto no se recalcula en
     cada píxel, solo cuando el usuario se detiene.
     ------------------------------------------------------------------- */
  const debounce = (fn, ms = 120) => {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  };

  /* -------------------------------------------------------------------
     [EFECTO] localStorage: guarda los filtros para la siguiente visita.
     No es puro (escribe en el navegador); por eso va separado y con
     try/catch: algunos navegadores lo bloquean en modo privado.
     ------------------------------------------------------------------- */
  const almacen = Object.freeze({
    leer(clave) { try { return JSON.parse(localStorage.getItem(clave)); } catch { return null; } },
    guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin espacio o bloqueado */ } }
  });

  return Object.freeze({
    pipe, ordenarPor, filtrar, mapear, tomar,
    haversineKm, costoReal, puntaje, ORDEN, dinero, km, esc, debounce, almacen
  });
})();
