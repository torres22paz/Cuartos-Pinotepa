// utilidades.js - funciones de apoyo (programación funcional)
// Todas son puras: reciben datos y regresan un resultado nuevo, no modifican nada.
'use strict';

window.CP_UTIL = (() => {

  // pipe(f, g, h)(x) = h(g(f(x))), sirve para encadenar los pasos de la búsqueda
  const pipe = (...fns) => (valor) => fns.reduce((acumulado, fn) => fn(acumulado), valor);

  // versiones currificadas para usarlas dentro de pipe
  // ordenarPor copia la lista antes de ordenar porque sort modifica el arreglo original
  const ordenarPor = (comparador) => (lista) => [...lista].sort(comparador);
  const filtrar = (predicado) => (lista) => lista.filter(predicado);
  const mapear = (fn) => (lista) => lista.map(fn);
  const tomar = (n) => (lista) => lista.slice(0, n);

  // distancia en línea recta entre dos coordenadas (fórmula de Haversine), en km
  const RADIO_TIERRA_KM = 6371;
  const aRad = (grados) => grados * Math.PI / 180;

  const haversineKm = (lat1, lng1, lat2, lng2) => {
    const dLat = aRad(lat2 - lat1);
    const dLng = aRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(aRad(lat1)) * Math.cos(aRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(a));
  };

  // costo real = renta + servicios aparte + transporte si queda lejos
  const costoReal = (cuarto, distanciaKm, cfg) => {
    const extras = Object.values(cuarto.aparte).reduce((suma, monto) => suma + monto, 0);
    const transporte = distanciaKm > cfg.umbralTransporteKm ? cfg.transporteMensual : 0;
    return Object.freeze({ renta: cuarto.renta, extras, transporte, total: cuarto.renta + extras + transporte });
  };

  // puntaje 0-100 para desempatar: ahorro 50%, cercanía 35%, servicios 15%
  const limitar = (n) => Math.max(0, Math.min(1, n));
  const puntaje = (total, distanciaKm, nIncluidos, presupuesto, maxKm, nServicios) => Math.round(100 * (
    0.50 * limitar(1 - total / (presupuesto * 1.25)) +
    0.35 * limitar(1 - distanciaKm / Math.max(maxKm, 0.5)) +
    0.15 * limitar(nIncluidos / nServicios)
  ));

  // formas de ordenar; "recomendado" usa primero el nivel de las reglas y luego el puntaje
  const ORDEN = Object.freeze({
    recomendado: (a, b) => a.clasificacion.rango - b.clasificacion.rango || b.puntaje - a.puntaje,
    precio:      (a, b) => a.costo.total - b.costo.total,
    distancia:   (a, b) => a.distanciaKm - b.distanciaKm
  });

  const fmtDinero = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const dinero = (n) => fmtDinero.format(n);
  const km = (n) => n < 1 ? `${Math.round(n * 1000)} m` : `${n.toFixed(1)} km`;

  // escapa el texto antes de meterlo al HTML (evita XSS)
  const MAPA_ESCAPE = Object.freeze({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' });
  const esc = (txt) => String(txt).replace(/[&<>"']/g, (c) => MAPA_ESCAPE[c]);

  // espera a que el usuario deje de escribir/mover la barra antes de ejecutar fn
  const debounce = (fn, ms = 120) => {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  };

  // guarda los filtros en localStorage (con try/catch por si el navegador lo bloquea)
  const almacen = Object.freeze({
    leer(clave) { try { return JSON.parse(localStorage.getItem(clave)); } catch { return null; } },
    guardar(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin espacio o bloqueado */ } }
  });

  return Object.freeze({
    pipe, ordenarPor, filtrar, mapear, tomar,
    haversineKm, costoReal, puntaje, ORDEN, dinero, km, esc, debounce, almacen
  });
})();
