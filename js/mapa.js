// mapa.js - mapas con Leaflet (OpenStreetMap)
// Mapa general: todas las escuelas y los cuartos con líneas de distancia.
// Mapa de la ficha: solo el cuarto y la escuela elegida.
'use strict';

window.CP_MAPA = (() => {
  const U = window.CP_UTIL;
  const CFG = window.CP_DATOS.configuracion;

  // Leaflet se carga hasta que se necesita el mapa, no al abrir la página
  let promesaLeaflet = null;
  const cargarLeaflet = () => {
    if (window.L) return Promise.resolve(window.L);
    if (promesaLeaflet) return promesaLeaflet;
    promesaLeaflet = new Promise((resolver, rechazar) => {
      const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'vendor/leaflet/leaflet.css' });
      const js = Object.assign(document.createElement('script'), { src: 'vendor/leaflet/leaflet.js', async: true });
      js.onload = () => resolver(window.L);
      js.onerror = () => { promesaLeaflet = null; rechazar(new Error('No se pudo cargar Leaflet')); };
      // va antes de estilos.css para que no tape nuestros colores
      document.head.insertBefore(css, document.querySelector('link[href="css/estilos.css"]'));
      document.head.append(js);
    });
    return promesaLeaflet;
  };

  const capaCalles = (L) => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  });

  // marcadores hechos con HTML y CSS
  const iconoEscuela = (L, escuela, elegida = true) => L.divIcon({
    className: '', iconSize: null,
    html: `<span class="pin ${elegida ? 'pin--escuela' : 'pin--escuela-otra'}">🎓 ${U.esc(escuela.siglas)}</span>`
  });
  const iconoCuarto = (L, r) => L.divIcon({
    className: '', iconSize: null,
    html: `<span class="pin pin--cuarto ${r.diferencia < 0 ? 'pin--excede' : ''}">${U.dinero(r.costo.total)}</span>`
  });

  const etiquetaDistancia = (r) => `${U.km(r.distanciaKm)} · ${r.minutos} min 🚶`;

  // línea punteada del cuarto a la escuela (amarilla si se pasa del presupuesto)
  const linea = (L, r, escuela, opciones = {}) => L.polyline(
    [[r.cuarto.lat, r.cuarto.lng], [escuela.lat, escuela.lng]],
    { color: r.diferencia < 0 ? '#ffe600' : '#39ff14', weight: 3, opacity: .85, dashArray: '8 8', ...opciones }
  );

  // ---------- mapa general ----------
  let general = null;
  let capaGeneral = null;
  const marcadores = new Map();

  const crearGeneral = async (contenedor) => {
    const L = await cargarLeaflet();
    if (general) return general;
    general = L.map(contenedor, { scrollWheelZoom: false });
    capaCalles(L).addTo(general);
    capaGeneral = L.layerGroup().addTo(general);
    return general;
  };

  const actualizarGeneral = (escuela, lista, maxKm, escuelas) => {
    if (!general) return;
    const L = window.L;
    capaGeneral.clearLayers();
    marcadores.clear();

    // círculo con la distancia máxima (se divide entre factorRuta porque es línea recta)
    L.circle([escuela.lat, escuela.lng], {
      radius: (maxKm / CFG.factorRuta) * 1000,
      color: '#8a2be2', weight: 2, fillColor: '#8a2be2', fillOpacity: .08
    }).addTo(capaGeneral);

    const puntos = [[escuela.lat, escuela.lng]];
    lista.forEach((r) => {
      linea(L, r, escuela).addTo(capaGeneral);
      const m = L.marker([r.cuarto.lat, r.cuarto.lng], { icon: iconoCuarto(L, r), title: r.cuarto.titulo })
        .bindPopup(`<strong>${U.esc(r.cuarto.titulo)}</strong><br>
          ${etiquetaDistancia(r)} a ${U.esc(escuela.siglas)}<br>
          Costo real: <b>${U.dinero(r.costo.total)}</b>/mes<br>
          <button type="button" class="boton boton--primario boton--mini" data-ver="${r.cuarto.id}">Ver cuarto</button>`)
        .bindTooltip(etiquetaDistancia(r), { direction: 'top', offset: [0, -14] })
        .addTo(capaGeneral);
      marcadores.set(r.cuarto.id, m);
      puntos.push([r.cuarto.lat, r.cuarto.lng]);
    });

    // las otras escuelas se pueden tocar para elegirlas
    escuelas.filter((e) => e.id !== escuela.id).forEach((e) => {
      L.marker([e.lat, e.lng], { icon: iconoEscuela(L, e, false), zIndexOffset: 500, title: e.nombre })
        .bindPopup(`<strong>${U.esc(e.nombre)}</strong><br>${U.esc(e.nivel)}<br>
          <button type="button" class="boton boton--primario boton--mini" data-escuela="${e.id}">Ver cuartos cerca de ${U.esc(e.siglas)}</button>`)
        .addTo(capaGeneral);
      puntos.push([e.lat, e.lng]);
    });

    L.marker([escuela.lat, escuela.lng], { icon: iconoEscuela(L, escuela), zIndexOffset: 1000 })
      .bindPopup(`<strong>${U.esc(escuela.nombre)}</strong><br>Escuela elegida`).addTo(capaGeneral);

    general.fitBounds(L.latLngBounds(puntos).pad(0.15), { maxZoom: 16 });
  };

  const enfocarCuarto = (id) => {
    const m = marcadores.get(id);
    if (!m) return;
    general.setView(m.getLatLng(), 17);
    m.openPopup();
  };

  // ---------- mapa de la ficha ----------
  let mapaFicha = null;

  const dibujarFicha = async (contenedor, r, escuela) => {
    const L = await cargarLeaflet();
    if (mapaFicha) { mapaFicha.remove(); mapaFicha = null; }
    mapaFicha = L.map(contenedor, { scrollWheelZoom: false });
    capaCalles(L).addTo(mapaFicha);

    linea(L, r, escuela, { weight: 4, dashArray: '10 8' })
      .bindTooltip(etiquetaDistancia(r), { permanent: true, direction: 'center', className: 'etiqueta-distancia' })
      .addTo(mapaFicha);
    L.marker([r.cuarto.lat, r.cuarto.lng], { icon: L.divIcon({ className: '', iconSize: null, html: '<span class="pin pin--cuarto">🏠 Cuarto</span>' }) }).addTo(mapaFicha);
    L.marker([escuela.lat, escuela.lng], { icon: iconoEscuela(L, escuela) }).addTo(mapaFicha);

    mapaFicha.fitBounds([[r.cuarto.lat, r.cuarto.lng], [escuela.lat, escuela.lng]], { padding: [50, 50], maxZoom: 17 });
    // el dialog se acaba de abrir, hay que recalcular el tamaño del mapa
    requestAnimationFrame(() => mapaFicha && mapaFicha.invalidateSize());
  };

  const cerrarFicha = () => { if (mapaFicha) { mapaFicha.remove(); mapaFicha = null; } };

  return Object.freeze({ crearGeneral, actualizarGeneral, enfocarCuarto, dibujarFicha, cerrarFicha });
})();
