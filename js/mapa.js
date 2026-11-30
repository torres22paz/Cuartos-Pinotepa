/* =====================================================================
   mapa.js — Mapas con Leaflet (OpenStreetMap)
   ---------------------------------------------------------------------
   • Mapa general: la escuela elegida, los cuartos encontrados y una
     línea de cada cuarto a la escuela con su distancia.
   • Mapa de la ficha: solo el cuarto ↔ la escuela, con la distancia
     y los minutos caminando escritos sobre la línea.

   [EFECTO] Dibujar un mapa cambia la página, así que este archivo es
   de "efectos". Aun así recibe todo por parámetro (escuela, lista de
   cuartos) y no lee el estado global: solo dibuja lo que le pasan.

   OPTIMIZACIÓN: Leaflet (~150 KB) NO se descarga al abrir la página.
   Se carga la primera vez que hace falta un mapa (carga diferida).
   ===================================================================== */
'use strict';

window.CP_MAPA = (() => {
  const U = window.CP_UTIL;
  const CFG = window.CP_DATOS.configuracion;

  /* ---------- Carga diferida de Leaflet (solo una vez) ---------- */
  let promesaLeaflet = null;
  const cargarLeaflet = () => {
    if (window.L) return Promise.resolve(window.L);
    if (promesaLeaflet) return promesaLeaflet;           // si ya se está cargando, reutiliza la promesa
    promesaLeaflet = new Promise((resolver, rechazar) => {
      const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'vendor/leaflet/leaflet.css' });
      const js = Object.assign(document.createElement('script'), { src: 'vendor/leaflet/leaflet.js', async: true });
      js.onload = () => resolver(window.L);
      js.onerror = () => { promesaLeaflet = null; rechazar(new Error('No se pudo cargar Leaflet')); };
      // El CSS de Leaflet va ANTES de estilos.css para que los colores de la página tengan prioridad
      document.head.insertBefore(css, document.querySelector('link[href="css/estilos.css"]'));
      document.head.append(js);
    });
    return promesaLeaflet;
  };

  /* ---------- Capa de calles (OpenStreetMap) ---------- */
  const capaCalles = (L) => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  });

  /* ---------- Marcadores propios (HTML + CSS, sin imágenes) ---------- */
  const iconoEscuela = (L, escuela, elegida = true) => L.divIcon({
    className: '', iconSize: null,
    html: `<span class="pin ${elegida ? 'pin--escuela' : 'pin--escuela-otra'}">🎓 ${U.esc(escuela.siglas)}</span>`
  });
  const iconoCuarto = (L, r) => L.divIcon({
    className: '', iconSize: null,
    html: `<span class="pin pin--cuarto ${r.diferencia < 0 ? 'pin--excede' : ''}">${U.dinero(r.costo.total)}</span>`
  });

  // Etiqueta de distancia que va a la mitad de la línea
  const etiquetaDistancia = (r) => `${U.km(r.distanciaKm)} · ${r.minutos} min 🚶`;

  // Línea punteada cuarto → escuela
  const linea = (L, r, escuela, opciones = {}) => L.polyline(
    [[r.cuarto.lat, r.cuarto.lng], [escuela.lat, escuela.lng]],
    { color: r.diferencia < 0 ? '#ffe600' : '#39ff14', weight: 3, opacity: .85, dashArray: '8 8', ...opciones }
  );

  /* =================================================================
     MAPA GENERAL
     Muestra TODAS las escuelas. La escuela elegida va resaltada y es
     a la que llegan las líneas; las demás se pueden tocar para elegirlas.
     ================================================================= */
  let general = null;          // instancia del mapa
  let capaGeneral = null;      // grupo con marcadores y líneas (se limpia en cada búsqueda)
  const marcadores = new Map();

  const crearGeneral = async (contenedor) => {
    const L = await cargarLeaflet();
    if (general) return general;
    general = L.map(contenedor, { scrollWheelZoom: false });   // no roba el scroll de la página
    capaCalles(L).addTo(general);
    capaGeneral = L.layerGroup().addTo(general);
    return general;
  };

  /* Redibuja el mapa general: todas las escuelas, la elegida y los cuartos de la lista */
  const actualizarGeneral = (escuela, lista, maxKm, escuelas) => {
    if (!general) return;                                       // el mapa aún no se crea: no hace nada
    const L = window.L;
    capaGeneral.clearLayers();
    marcadores.clear();

    // Círculo con la distancia máxima elegida (en línea recta)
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

    // Las demás escuelas: más discretas; al tocarlas se pueden elegir
    escuelas.filter((e) => e.id !== escuela.id).forEach((e) => {
      L.marker([e.lat, e.lng], { icon: iconoEscuela(L, e, false), zIndexOffset: 500, title: e.nombre })
        .bindPopup(`<strong>${U.esc(e.nombre)}</strong><br>${U.esc(e.nivel)}<br>
          <button type="button" class="boton boton--primario boton--mini" data-escuela="${e.id}">Ver cuartos cerca de ${U.esc(e.siglas)}</button>`)
        .addTo(capaGeneral);
      puntos.push([e.lat, e.lng]);
    });

    // La escuela elegida se dibuja al final para que quede encima de todo
    L.marker([escuela.lat, escuela.lng], { icon: iconoEscuela(L, escuela), zIndexOffset: 1000 })
      .bindPopup(`<strong>${U.esc(escuela.nombre)}</strong><br>Escuela elegida`).addTo(capaGeneral);

    // Encuadra todas las escuelas y los cuartos
    general.fitBounds(L.latLngBounds(puntos).pad(0.15), { maxZoom: 16 });
  };

  /* Centra el mapa general en un cuarto y abre su globo */
  const enfocarCuarto = (id) => {
    const m = marcadores.get(id);
    if (!m) return;
    general.setView(m.getLatLng(), 17);
    m.openPopup();
  };

  /* =================================================================
     MAPA DE LA FICHA (cuarto ↔ escuela)
     ================================================================= */
  let mapaFicha = null;

  const dibujarFicha = async (contenedor, r, escuela) => {
    const L = await cargarLeaflet();
    if (mapaFicha) { mapaFicha.remove(); mapaFicha = null; }   // libera el mapa anterior (memoria)
    mapaFicha = L.map(contenedor, { scrollWheelZoom: false });
    capaCalles(L).addTo(mapaFicha);

    linea(L, r, escuela, { weight: 4, dashArray: '10 8' })
      .bindTooltip(etiquetaDistancia(r), { permanent: true, direction: 'center', className: 'etiqueta-distancia' })
      .addTo(mapaFicha);
    L.marker([r.cuarto.lat, r.cuarto.lng], { icon: L.divIcon({ className: '', iconSize: null, html: '<span class="pin pin--cuarto">🏠 Cuarto</span>' }) }).addTo(mapaFicha);
    L.marker([escuela.lat, escuela.lng], { icon: iconoEscuela(L, escuela) }).addTo(mapaFicha);

    mapaFicha.fitBounds([[r.cuarto.lat, r.cuarto.lng], [escuela.lat, escuela.lng]], { padding: [50, 50], maxZoom: 17 });
    // El <dialog> acaba de abrirse: Leaflet necesita volver a medir su tamaño
    requestAnimationFrame(() => mapaFicha && mapaFicha.invalidateSize());
  };

  const cerrarFicha = () => { if (mapaFicha) { mapaFicha.remove(); mapaFicha = null; } };

  return Object.freeze({ crearGeneral, actualizarGeneral, enfocarCuarto, dibujarFicha, cerrarFicha });
})();
