/* =====================================================================
   app.js — Une todo: estado, búsqueda, vistas y eventos
   ---------------------------------------------------------------------
   El programa está dividido en tres tipos de código:

     [FUNCIONAL] Funciones puras: calculan y regresan un resultado nuevo.
                 (búsqueda, vistas que regresan texto HTML)
     [LÓGICA]    Reglas declarativas de reglas.js: deciden si un cuarto
                 cumple y por qué.
     [EFECTO]    Lo único que cambia el mundo exterior: escribir en la
                 página (DOM), guardar en localStorage, el mapa y los
                 eventos del usuario. Se mantiene al final y separado.

   Flujo cada vez que el usuario cambia algo:
     evento → actualizar(cambios) → filtros nuevos → buscar(filtros)
            → vistas(resultado) → dibujar en la página
   ===================================================================== */
'use strict';

(() => {
  const { configuracion: CFG, servicios: SERVICIOS, escuelas: ESCUELAS, cuartos: CUARTOS } = window.CP_DATOS;
  const U = window.CP_UTIL;
  const R = window.CP_REGLAS;
  const MAPA = window.CP_MAPA;
  const { pipe, mapear, filtrar, ordenarPor, tomar } = U;
  const N_SERVICIOS = Object.keys(SERVICIOS).length;
  const RUTA_IMG = 'img/cuartos/';
  const CLAVE_ALMACEN = 'cuartos-pinotepa:filtros';

  /* ---------- [EFECTO] Referencias a la página (se buscan UNA sola vez) ---------- */
  const $ = (sel) => document.querySelector(sel);
  const el = {
    form: $('#buscador'), escuela: $('#f-escuela'), presupuesto: $('#f-presupuesto'),
    rango: $('#f-presupuesto-rango'), distancia: $('#f-distancia'), oDistancia: $('#o-distancia'),
    tipo: $('#f-tipo'), orden: $('#f-orden'), servicios: $('#f-servicios'), soloPres: $('#f-solo-presupuesto'),
    indicadores: $('#indicadores'), resumen: $('#resumen'), lista: $('#lista'),
    escuelas: $('#lista-escuelas'), ficha: $('#ficha'), fichaCont: $('#ficha-contenido'),
    mapa: $('#mapa-general'), mapaEscuelas: $('#mapa-escuelas')
  };

  /* =================================================================
     ESTADO
     [FUNCIONAL] Los filtros son un objeto INMUTABLE: nunca se modifica,
     se reemplaza por uno nuevo ({ ...filtros, ...cambios }).
     "filtros" es la única variable que cambia en todo el programa.
     ================================================================= */
  const FILTROS_INICIALES = Object.freeze({
    escuela: ESCUELAS[0].id, presupuesto: CFG.presupuestoInicial, distancia: CFG.distanciaInicialKm,
    tipo: 'todos', orden: 'recomendado', servicios: [], soloPresupuesto: true
  });
  // Recupera los filtros de la última visita; si la escuela guardada ya no existe, usa la primera
  let filtros = { ...FILTROS_INICIALES, ...(U.almacen.leer(CLAVE_ALMACEN) || {}) };
  if (!ESCUELAS.some((e) => e.id === filtros.escuela)) filtros = { ...filtros, escuela: FILTROS_INICIALES.escuela };

  /* =================================================================
     CÁLCULOS POR ESCUELA (con caché)
     [FUNCIONAL] map transforma cada cuarto en un objeto nuevo con su
     distancia, minutos y costo real para esa escuela.
     OPTIMIZACIÓN: estos datos NO dependen del presupuesto, así que se
     calculan una sola vez por escuela y se guardan en un Map (memoización).
     ================================================================= */
  const cache = new Map();
  const escuelaPorId = new Map(ESCUELAS.map((e) => [e.id, e]));

  const calcularParaEscuela = (idEscuela) => {
    if (cache.has(idEscuela)) return cache.get(idEscuela);
    const esc = escuelaPorId.get(idEscuela);
    const datos = Object.freeze(CUARTOS.map((c) => {
      const distanciaKm = U.haversineKm(c.lat, c.lng, esc.lat, esc.lng) * CFG.factorRuta; // aprox. por calle
      return Object.freeze({
        cuarto: c,
        distanciaKm,
        minutos: Math.max(1, Math.round(distanciaKm / CFG.velocidadPieKmH * 60)),
        costo: U.costoReal(c, distanciaKm, CFG),
        incluye: new Set(c.incluye)                                     // Set: buscar un servicio es instantáneo
      });
    }));
    cache.set(idEscuela, datos);
    return datos;
  };

  /* =================================================================
     BÚSQUEDA  —  aquí se juntan los dos paradigmas
     ================================================================= */

  /* [LÓGICA] Los HECHOS de un cuarto: todo lo que las reglas necesitan saber.
     Es el equivalente a escribir en Prolog: costo_real(c01, 1350). distancia(c01, 0.44). … */
  const hechosDe = (r, f) => Object.freeze({
    costo: r.costo.total, presupuesto: f.presupuesto, extras: r.costo.extras,
    distanciaKm: r.distanciaKm, maxKm: f.distancia, minutos: r.minutos,
    incluye: r.incluye, requeridos: f.servicios, tipo: r.cuarto.tipo, tipoBuscado: f.tipo
  });

  /* [FUNCIONAL] Función currificada: enriquecer(f) regresa una función que
     recibe un cuarto y regresa una COPIA con hechos, clasificación y puntaje.
     [LÓGICA] R.clasificar deduce el nivel (Muy recomendable / Cumple / No cumple). */
  const enriquecer = (f) => (r) => {
    const hechos = hechosDe(r, f);
    return Object.freeze({
      ...r,
      hechos,
      diferencia: f.presupuesto - r.costo.total,                          // + te sobra · − te falta
      clasificacion: R.clasificar(hechos),
      puntaje: U.puntaje(r.costo.total, r.distanciaKm, r.incluye.size, f.presupuesto, f.distancia, N_SERVICIOS)
    });
  };

  /* [LÓGICA] Consultas a la base de reglas convertidas en filtros */
  const cumpleFiltros = R.satisface(['esta_cerca', 'es_del_tipo', 'tiene_servicios']);
  const teAlcanza = R.satisface(['te_alcanza']);

  /* [FUNCIONAL] buscar es PURA: filtros → resultado. No toca la página.
     pipe arma una "tubería": cada paso recibe lo que entrega el anterior. */
  const buscar = (f) => {
    const base = calcularParaEscuela(f.escuela);

    const candidatos = pipe(
      mapear(enriquecer(f)),                       // 1. agrega hechos + conclusión lógica
      filtrar((r) => cumpleFiltros(r.hechos))      // 2. deja los que están cerca, son del tipo y tienen los servicios
    )(base);

    const alcanzan = filtrar((r) => teAlcanza(r.hechos))(candidatos);

    const resultados = ordenarPor(U.ORDEN[f.orden])(f.soloPresupuesto ? alcanzan : candidatos);

    // Si ninguno alcanza: los 3 más baratos de los que se pasan
    const alternativas = resultados.length ? [] : pipe(
      filtrar((r) => !teAlcanza(r.hechos)),
      ordenarPor(U.ORDEN.precio),
      tomar(3)
    )(candidatos);

    return Object.freeze({
      resultados, alternativas, base,
      alcanza: alcanzan.length,
      visibles: resultados.length ? resultados : alternativas            // lo que se ve en la lista y en el mapa
    });
  };

  /* =================================================================
     VISTAS
     [FUNCIONAL] Funciones puras: datos → texto HTML. No escriben en la
     página; solo regresan el texto. Usan map + join en vez de ciclos.
     ================================================================= */
  const chipServicio = (clave, extra = '') =>
    `<li class="servicio ${extra}" title="${U.esc(SERVICIOS[clave].nombre)}"><span aria-hidden="true">${SERVICIOS[clave].icono}</span>${U.esc(SERVICIOS[clave].nombre)}</li>`;

  const etiquetaPresupuesto = (dif) => dif >= 0
    ? `<span class="insignia insignia--ok">✔ Te alcanza · te sobran ${U.dinero(dif)}</span>`
    : `<span class="insignia insignia--falta">Te faltan ${U.dinero(-dif)}</span>`;

  // [LÓGICA] La conclusión de las reglas, como insignia
  const etiquetaNivel = (cl) => `<span class="nivel ${cl.clase}">${cl.etiqueta}</span>`;

  const tarjeta = (r, presupuesto) => {
    const c = r.cuarto;
    const usoPct = Math.min(100, Math.round(r.costo.total / presupuesto * 100));
    const aparte = Object.keys(c.aparte);
    // OPTIMIZACIÓN: loading="lazy" descarga la imagen solo cuando está por verse;
    // width/height reservan su espacio para que la página no "brinque" al cargar.
    return `
    <article class="tarjeta ${r.diferencia < 0 ? 'tarjeta--excede' : ''}">
      <button class="tarjeta__foto" type="button" data-ver="${c.id}" aria-label="Ver fotos de ${U.esc(c.titulo)}">
        <img src="${RUTA_IMG}${c.fotos[0]}" alt="${U.esc(c.titulo)}" width="640" height="420" loading="lazy" decoding="async">
        <span class="tarjeta__fotos">📷 ${c.fotos.length}</span>
        <span class="tarjeta__tipo">${c.tipo === 'individual' ? 'Individual' : 'Compartido'} · ${U.esc(c.genero)}</span>
      </button>
      <div class="tarjeta__cuerpo">
        <div class="tarjeta__insignias">${etiquetaNivel(r.clasificacion)}${etiquetaPresupuesto(r.diferencia)}</div>
        <h3>${U.esc(c.titulo)}</h3>
        <p class="tarjeta__lugar">📍 ${U.esc(c.colonia)}</p>

        <div class="tarjeta__precio">
          <strong>${U.dinero(r.costo.total)}</strong><span>/mes real</span>
          <small>Renta ${U.dinero(c.renta)}${r.costo.extras ? ` + servicios ${U.dinero(r.costo.extras)}` : ''}${r.costo.transporte ? ` + transporte ${U.dinero(r.costo.transporte)}` : ''}</small>
        </div>

        <div class="barra" role="img" aria-label="Usa el ${usoPct}% de tu presupuesto">
          <span style="width:${usoPct}%"></span>
        </div>

        <ul class="datos">
          <li><b>${U.km(r.distanciaKm)}</b> a la escuela</li>
          <li><b>${r.minutos} min</b> caminando</li>
          <li><b>${c.libres}</b> ${c.libres === 1 ? 'libre' : 'libres'}</li>
        </ul>

        <ul class="servicios">${c.incluye.slice(0, 4).map((s) => chipServicio(s)).join('')}${c.incluye.length > 4 ? `<li class="servicio servicio--mas">+${c.incluye.length - 4}</li>` : ''}</ul>
        ${aparte.length ? `<p class="aparte">Se paga aparte: ${aparte.map((s) => U.esc(SERVICIOS[s].nombre)).join(', ')}</p>` : '<p class="aparte aparte--ok">Sin pagos extra de servicios</p>'}

        <div class="tarjeta__acciones">
          <button class="boton boton--primario" type="button" data-ver="${c.id}">Ver cuarto</button>
          <button class="boton boton--fantasma" type="button" data-mapa="${c.id}" aria-label="Ver ${U.esc(c.titulo)} en el mapa">📍 Mapa</button>
        </div>
      </div>
    </article>`;
  };

  // [FUNCIONAL] reduce: suma y mínimo sin ciclos ni variables que cambian
  const vistaIndicadores = ({ base, alcanza }, f) => {
    const libres = CUARTOS.reduce((s, c) => s + c.libres, 0);
    const minimo = base.reduce((m, r) => Math.min(m, r.costo.total), Infinity);
    const siglas = escuelaPorId.get(f.escuela).siglas;
    return [
      [libres, 'cuartos libres'],
      [alcanza, `te alcanzan cerca de ${U.esc(siglas)}`],
      [`desde ${U.dinero(minimo)}`, 'costo real al mes'],
      [ESCUELAS.length, 'escuelas']
    ].map(([n, t]) => `<li><strong>${n}</strong><span>${t}</span></li>`).join('');
  };

  const vistaEscuelas = (idActual) => ESCUELAS.map((e) => {
    const datos = calcularParaEscuela(e.id);
    const a1 = datos.filter((r) => r.distanciaKm <= 1).length;
    const a2 = datos.filter((r) => r.distanciaKm <= 2).length;
    const min = datos.reduce((m, r) => Math.min(m, r.costo.total), Infinity);
    return `
    <button type="button" class="escuela ${e.id === idActual ? 'escuela--activa' : ''}" data-escuela="${e.id}">
      <span class="escuela__nivel">${U.esc(e.nivel)}</span>
      <strong>${U.esc(e.siglas)}</strong>
      <span class="escuela__nombre">${U.esc(e.nombre)}</span>
      <span class="escuela__datos"><b>${a1}</b> a 1 km · <b>${a2}</b> a 2 km · desde <b>${U.dinero(min)}</b></span>
    </button>`;
  }).join('');

  // Botones rápidos arriba del mapa para cambiar de escuela
  const vistaBotonesEscuela = (idActual) => ESCUELAS.map((e) =>
    `<button type="button" class="chip-escuela ${e.id === idActual ? 'chip-escuela--activa' : ''}" data-escuela="${e.id}" aria-pressed="${e.id === idActual}">🎓 ${U.esc(e.siglas)}</button>`
  ).join('');

  // [LÓGICA] Explicación: qué reglas se cumplieron y cuáles no
  const vistaRazones = (cl) => `
    <ul class="razones">${cl.razones.map((x) =>
      `<li class="${x.verdadera ? 'razon--si' : 'razon--no'}">${x.verdadera ? '✔' : '✘'} ${U.esc(x.texto)}${x.tipo === 'ventaja' ? ' <small>(ventaja)</small>' : ''}</li>`).join('')}
    </ul>`;

  // Ficha completa del cuarto (galería, costos, reglas, mapa y contacto)
  const vistaFicha = (r, f) => {
    const c = r.cuarto, esc = escuelaPorId.get(f.escuela);
    const noIncluye = Object.keys(SERVICIOS).filter((s) => !r.incluye.has(s));
    const mensaje = encodeURIComponent(`Hola, vi el cuarto "${c.titulo}" en Cuartos Pinotepa. ¿Sigue disponible?`);
    const ruta = `https://www.google.com/maps/dir/?api=1&origin=${c.lat},${c.lng}&destination=${esc.lat},${esc.lng}&travelmode=walking`;
    return `
    <div class="galeria" data-indice="0">
      <img class="galeria__principal" src="${RUTA_IMG}${c.fotos[0]}" alt="Foto 1 de ${U.esc(c.titulo)}" width="640" height="420">
      ${c.fotos.length > 1 ? `
        <button class="galeria__flecha galeria__flecha--izq" type="button" data-accion="prev" aria-label="Foto anterior">‹</button>
        <button class="galeria__flecha galeria__flecha--der" type="button" data-accion="next" aria-label="Foto siguiente">›</button>
        <div class="galeria__miniaturas">${c.fotos.map((foto, i) =>
          `<button type="button" data-foto="${i}" class="${i === 0 ? 'activa' : ''}" aria-label="Ver foto ${i + 1}"><img src="${RUTA_IMG}${foto}" alt="" width="96" height="63" loading="lazy"></button>`).join('')}
        </div>` : ''}
    </div>

    <div class="ficha__cuerpo">
      <div class="tarjeta__insignias">${etiquetaNivel(r.clasificacion)}${etiquetaPresupuesto(r.diferencia)}</div>
      <h2 id="ficha-titulo">${U.esc(c.titulo)}</h2>
      <p class="tarjeta__lugar">📍 ${U.esc(c.direccion)}, ${U.esc(c.colonia)} · ${c.tipo === 'individual' ? 'Individual' : 'Compartido'} · ${U.esc(c.genero)}</p>
      <p>${U.esc(c.descripcion)}</p>

      <h3>¿Por qué es «${r.clasificacion.etiqueta.replace(/^\S+\s/, '')}»?</h3>
      ${vistaRazones(r.clasificacion)}

      <div class="ficha__columnas">
        <section>
          <h3>Costo al mes</h3>
          <table class="desglose">
            <tr><td>Renta</td><td>${U.dinero(c.renta)}</td></tr>
            ${Object.entries(c.aparte).map(([s, m]) => `<tr><td>${U.esc(SERVICIOS[s].nombre)} (aparte)</td><td>${U.dinero(m)}</td></tr>`).join('')}
            ${r.costo.transporte ? `<tr><td>Transporte (más de ${CFG.umbralTransporteKm} km)</td><td>${U.dinero(r.costo.transporte)}</td></tr>` : ''}
            <tr class="desglose__total"><td>Costo real</td><td>${U.dinero(r.costo.total)}</td></tr>
            <tr><td>Tu presupuesto</td><td>${U.dinero(f.presupuesto)}</td></tr>
            <tr><td>Depósito (una vez)</td><td>${U.dinero(c.deposito)}</td></tr>
          </table>
        </section>
        <section>
          <h3>Distancia a ${U.esc(esc.siglas)}</h3>
          <ul class="datos datos--ficha">
            <li><b>${U.km(r.distanciaKm)}</b> por calle (aprox.)</li>
            <li><b>${r.minutos} min</b> caminando</li>
            <li><b>${c.libres}</b> ${c.libres === 1 ? 'cuarto libre' : 'cuartos libres'}</li>
          </ul>
          <a class="enlace" href="${ruta}" target="_blank" rel="noopener noreferrer">🗺 Ver ruta en el mapa</a>
        </section>
      </div>

      <h3>Distancia en el mapa</h3>
      <div id="mapa-ficha" class="mapa mapa--ficha" role="region" aria-label="Mapa del cuarto a ${U.esc(esc.siglas)}"></div>

      <h3>Incluye</h3>
      <ul class="servicios">${c.incluye.map((s) => chipServicio(s)).join('')}</ul>
      ${noIncluye.length ? `<h3>No incluye / se paga aparte</h3><ul class="servicios">${noIncluye.map((s) => chipServicio(s, 'servicio--no')).join('')}</ul>` : ''}

      <h3>Reglas de la casa</h3>
      <ul class="reglas">${c.reglas.map((t) => `<li>${U.esc(t)}</li>`).join('')}</ul>

      <a class="boton boton--whatsapp" href="https://wa.me/${c.contacto.whatsapp}?text=${mensaje}" target="_blank" rel="noopener noreferrer">
        Escribir a ${U.esc(c.contacto.nombre)} por WhatsApp
      </a>
    </div>`;
  };

  // [FUNCIONAL] Texto del resumen según el resultado (puro)
  const textoResumen = (r, f, siglas) => {
    if (r.resultados.length) {
      const n = r.resultados.length;
      return `${n} ${n === 1 ? 'cuarto' : 'cuartos'} a menos de ${f.distancia} km de ${siglas}` +
        (f.soloPresupuesto ? ` que ${n === 1 ? 'cabe' : 'caben'} en ${U.dinero(f.presupuesto)} al mes` : '');
    }
    return r.alternativas.length ? `Ningún cuarto cabe en ${U.dinero(f.presupuesto)}. Estos son los más cercanos a tu presupuesto:` : '';
  };

  const VACIO = '<div class="vacio"><p>😕 No hay cuartos con esos filtros.</p><p>Prueba a aumentar la distancia o quitar algún servicio.</p></div>';

  /* =================================================================
     [EFECTO] DIBUJAR — el único lugar donde se escribe la página
     OPTIMIZACIÓN: requestAnimationFrame junta varios cambios seguidos
     en un solo repintado, y cada sección se escribe con UN innerHTML.
     ================================================================= */
  let ultimaBusqueda = null;
  let pendiente = false;

  const dibujar = () => {
    pendiente = false;
    const f = filtros;
    const r = buscar(f);                                   // [FUNCIONAL] calcula
    const esc = escuelaPorId.get(f.escuela);
    ultimaBusqueda = r;

    el.indicadores.innerHTML = vistaIndicadores(r, f);     // [EFECTO] escribe
    el.resumen.textContent = textoResumen(r, f, esc.siglas);
    el.lista.innerHTML = r.visibles.length ? r.visibles.map((x) => tarjeta(x, f.presupuesto)).join('') : VACIO;
    el.escuelas.innerHTML = vistaEscuelas(f.escuela);
    el.mapaEscuelas.innerHTML = vistaBotonesEscuela(f.escuela);
    MAPA.actualizarGeneral(esc, r.visibles, f.distancia, ESCUELAS);   // el mapa muestra los mismos cuartos
  };

  const programarDibujo = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(dibujar);
  };

  const guardar = U.debounce(() => U.almacen.guardar(CLAVE_ALMACEN, filtros), 400);

  // Punto ÚNICO por donde cambia el estado: crea filtros nuevos y redibuja
  const actualizar = (cambios) => {
    filtros = { ...filtros, ...cambios };
    programarDibujo();
    guardar();
  };

  /* =================================================================
     [EFECTO] FORMULARIO: llenar controles y escuchar cambios
     ================================================================= */
  const llenarFormulario = (f) => {
    el.escuela.innerHTML = ESCUELAS.map((e) =>
      `<option value="${e.id}">${U.esc(e.siglas)} — ${U.esc(e.nombre)}</option>`).join('');
    el.servicios.innerHTML = Object.entries(SERVICIOS).map(([k, s]) =>
      `<label class="chip"><input type="checkbox" value="${k}"><span>${s.icono} ${U.esc(s.nombre)}</span></label>`).join('');
    ponerValores(f);
  };

  const ponerValores = (f) => {
    el.escuela.value = f.escuela;
    el.presupuesto.value = el.rango.value = f.presupuesto;
    el.distancia.value = f.distancia;
    el.oDistancia.textContent = `${f.distancia} km`;
    el.tipo.value = f.tipo;
    el.orden.value = f.orden;
    el.soloPres.checked = f.soloPresupuesto;
    el.servicios.querySelectorAll('input').forEach((i) => { i.checked = f.servicios.includes(i.value); });
  };

  const leerPresupuesto = (v) => Math.min(20000, Math.max(0, Math.round(Number(v) || 0)));
  const presupuestoConPausa = U.debounce((v) => actualizar({ presupuesto: v }), 100);

  // OPTIMIZACIÓN: UN solo escuchador para todo el formulario (delegación de eventos)
  el.form.addEventListener('input', (e) => {
    const t = e.target;
    switch (t) {
      case el.presupuesto: {
        const v = leerPresupuesto(t.value);
        el.rango.value = v;                        // sincroniza la barra con el número
        presupuestoConPausa(v);
        break;
      }
      case el.rango:
        el.presupuesto.value = t.value;            // sincroniza el número con la barra
        presupuestoConPausa(Number(t.value));
        break;
      case el.distancia:
        el.oDistancia.textContent = `${t.value} km`;
        actualizar({ distancia: Number(t.value) });
        break;
      case el.escuela:  actualizar({ escuela: t.value }); break;
      case el.tipo:     actualizar({ tipo: t.value }); break;
      case el.orden:    actualizar({ orden: t.value }); break;
      case el.soloPres: actualizar({ soloPresupuesto: t.checked }); break;
      default:
        if (t.closest('#f-servicios')) {
          const elegidos = [...el.servicios.querySelectorAll('input:checked')].map((i) => i.value);
          actualizar({ servicios: elegidos });
        }
    }
  });

  el.form.addEventListener('submit', (e) => e.preventDefault());
  el.form.addEventListener('reset', (e) => {
    e.preventDefault();
    ponerValores(FILTROS_INICIALES);
    actualizar({ ...FILTROS_INICIALES });
  });

  /* ---------- [EFECTO] Elegir escuela (tarjetas, botones del mapa o el mapa) ---------- */
  const elegirEscuela = (id) => {
    if (!escuelaPorId.has(id)) return;
    el.escuela.value = id;
    actualizar({ escuela: id });
  };

  el.escuelas.addEventListener('click', (e) => {
    const b = e.target.closest('[data-escuela]');
    if (!b) return;
    elegirEscuela(b.dataset.escuela);
    document.getElementById('resultados').scrollIntoView({ behavior: 'smooth' });
  });

  el.mapaEscuelas.addEventListener('click', (e) => {
    const b = e.target.closest('[data-escuela]');
    if (b) elegirEscuela(b.dataset.escuela);
  });

  /* =================================================================
     [EFECTO] FICHA (ventana con galería y mapa)
     ================================================================= */
  const abrirFicha = (id) => {
    const r = ultimaBusqueda.visibles.find((x) => x.cuarto.id === id);
    if (!r) return;
    el.fichaCont.innerHTML = vistaFicha(r, filtros);
    el.ficha.dataset.cuarto = id;
    el.ficha.showModal();
    el.ficha.scrollTop = 0;
    // El mapa se dibuja después de abrir la ventana porque necesita su tamaño real
    MAPA.dibujarFicha(el.fichaCont.querySelector('#mapa-ficha'), r, escuelaPorId.get(filtros.escuela))
      .catch(() => { el.fichaCont.querySelector('#mapa-ficha').textContent = 'No se pudo cargar el mapa.'; });
  };

  const mostrarFoto = (indice) => {
    const fotos = CUARTOS.find((c) => c.id === el.ficha.dataset.cuarto).fotos;
    const i = (indice + fotos.length) % fotos.length;               // al llegar al final vuelve a la primera
    const gal = el.fichaCont.querySelector('.galeria');
    gal.dataset.indice = i;
    const img = gal.querySelector('.galeria__principal');
    img.src = RUTA_IMG + fotos[i];
    img.alt = `Foto ${i + 1} de ${fotos.length}`;
    gal.querySelectorAll('[data-foto]').forEach((b, j) => b.classList.toggle('activa', j === i));
  };

  // Delegación: un solo escuchador para todos los botones de la lista
  el.lista.addEventListener('click', (e) => {
    const ver = e.target.closest('[data-ver]');
    if (ver) return abrirFicha(ver.dataset.ver);
    const enMapa = e.target.closest('[data-mapa]');
    if (enMapa) {                                                    // botón "📍 Mapa"
      document.getElementById('mapa').scrollIntoView({ behavior: 'smooth' });
      asegurarMapa().then(() => MAPA.enfocarCuarto(enMapa.dataset.mapa));
    }
  });

  el.ficha.addEventListener('click', (e) => {
    if (e.target === el.ficha) return el.ficha.close();             // clic en el fondo oscuro
    const b = e.target.closest('[data-accion], [data-foto]');
    if (!b) return;
    const actual = Number(el.fichaCont.querySelector('.galeria')?.dataset.indice || 0);
    if (b.dataset.foto !== undefined) mostrarFoto(Number(b.dataset.foto));
    else if (b.dataset.accion === 'prev') mostrarFoto(actual - 1);
    else if (b.dataset.accion === 'next') mostrarFoto(actual + 1);
    else if (b.dataset.accion === 'cerrar') el.ficha.close();
  });

  el.ficha.addEventListener('keydown', (e) => {                     // flechas del teclado
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const gal = el.fichaCont.querySelector('.galeria');
    if (!gal.querySelector('[data-foto]')) return;
    mostrarFoto(Number(gal.dataset.indice) + (e.key === 'ArrowRight' ? 1 : -1));
  });

  el.ficha.addEventListener('close', MAPA.cerrarFicha);             // libera el mapa de la ficha

  /* =================================================================
     [EFECTO] MAPA GENERAL
     OPTIMIZACIÓN: IntersectionObserver crea el mapa (y descarga Leaflet)
     solo cuando la sección está a punto de verse.
     ================================================================= */
  let mapaListo = null;
  const asegurarMapa = () => {
    if (!mapaListo) {
      mapaListo = MAPA.crearGeneral(el.mapa)
        .then(() => {
          el.mapa.querySelector('.mapa__cargando')?.remove();
          MAPA.actualizarGeneral(escuelaPorId.get(filtros.escuela), ultimaBusqueda.visibles, filtros.distancia, ESCUELAS);
        })
        .catch(() => {
          mapaListo = null;
          el.mapa.innerHTML = '<p class="mapa__cargando">No se pudo cargar el mapa.</p>';
        });
    }
    return mapaListo;
  };

  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) { asegurarMapa(); observador.disconnect(); }
    }, { rootMargin: '300px' });                                     // empieza 300 px antes de llegar
    observador.observe(el.mapa);
  } else {
    asegurarMapa();
  }

  // Botones dentro de los globos del mapa: "Ver cuarto" o "Ver cuartos cerca de…"
  el.mapa.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ver], [data-escuela]');
    if (!b) return;
    if (b.dataset.ver) abrirFicha(b.dataset.ver);
    else elegirEscuela(b.dataset.escuela);
  });

  /* ---------- Arranque ---------- */
  llenarFormulario(filtros);
  dibujar();
})();
