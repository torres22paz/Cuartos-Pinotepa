// reglas.js - programación lógica
// Las reglas se declaran como datos y el motor las aplica a los hechos de cada cuarto.
// Son las mismas reglas que están en logica/reglas.pl (Prolog).
'use strict';

window.CP_REGLAS = (() => {
  const U = window.CP_UTIL;

  // obligatoria: si falla, el cuarto no cumple | ventaja: suma a favor
  const REGLAS = Object.freeze([

    // te_alcanza(C) :- costo_real(C, Costo), presupuesto(P), Costo =< P.
    { id: 'te_alcanza', tipo: 'obligatoria',
      verdadera: (h) => h.costo <= h.presupuesto,
      si: (h) => `Te alcanza: cuesta ${U.dinero(h.costo)} y tu presupuesto es ${U.dinero(h.presupuesto)}`,
      no: (h) => `Se pasa ${U.dinero(h.costo - h.presupuesto)} de tu presupuesto` },

    // esta_cerca(C) :- distancia(C, D), distancia_maxima(Max), D =< Max.
    { id: 'esta_cerca', tipo: 'obligatoria',
      verdadera: (h) => h.distanciaKm <= h.maxKm,
      si: (h) => `Está a ${U.km(h.distanciaKm)}, dentro de tu máximo de ${h.maxKm} km`,
      no: (h) => `Está a ${U.km(h.distanciaKm)}, tu máximo es ${h.maxKm} km` },

    // every = para todo servicio pedido, el cuarto lo incluye
    { id: 'tiene_servicios', tipo: 'obligatoria',
      verdadera: (h) => h.requeridos.every((s) => h.incluye.has(s)),
      si: (h) => h.requeridos.length ? 'Incluye todos los servicios que pediste' : 'No pediste servicios obligatorios',
      no: (h) => `No incluye: ${h.requeridos.filter((s) => !h.incluye.has(s)).join(', ')}` },

    { id: 'es_del_tipo', tipo: 'obligatoria',
      verdadera: (h) => h.tipoBuscado === 'todos' || h.tipo === h.tipoBuscado,
      si: (h) => `Es ${h.tipo}`,
      no: (h) => `Es ${h.tipo} y buscas ${h.tipoBuscado}` },

    // ventajas
    { id: 'se_llega_caminando', tipo: 'ventaja',
      verdadera: (h) => h.minutos <= 10,
      si: (h) => `Llegas caminando en ${h.minutos} min`,
      no: (h) => `Son ${h.minutos} min caminando` },

    { id: 'sin_pagos_extra', tipo: 'ventaja',
      verdadera: (h) => h.extras === 0,
      si: () => 'No pagas servicios aparte',
      no: (h) => `Pagas ${U.dinero(h.extras)} de servicios aparte` },

    { id: 'buen_ahorro', tipo: 'ventaja',
      verdadera: (h) => h.presupuesto - h.costo >= 0.15 * h.presupuesto,
      si: (h) => `Te sobran ${U.dinero(h.presupuesto - h.costo)} al mes`,
      no: () => 'Usa casi todo tu presupuesto' },

    { id: 'internet_incluido', tipo: 'ventaja',
      verdadera: (h) => h.incluye.has('internet'),
      si: () => 'Internet incluido para tus tareas',
      no: () => 'El internet no viene incluido' }
  ]);

  // rango sirve para ordenar (0 va primero)
  const NIVELES = Object.freeze({
    muy_recomendable: { rango: 0, etiqueta: '★ Muy recomendable', clase: 'nivel--top' },
    cumple:           { rango: 1, etiqueta: '✔ Cumple',            clase: 'nivel--ok' },
    no_cumple:        { rango: 2, etiqueta: '✘ No cumple',         clase: 'nivel--no' }
  });
  const MIN_VENTAJAS = 2;

  // aplica todas las reglas y regresa el resultado de cada una con su texto
  const evaluar = (h) => REGLAS.map((r) => {
    const verdadera = r.verdadera(h);
    return Object.freeze({ id: r.id, tipo: r.tipo, verdadera, texto: verdadera ? r.si(h) : r.no(h) });
  });

  // cumple si todas las obligatorias son verdaderas; muy recomendable si además tiene 2+ ventajas
  const clasificar = (h) => {
    const razones = evaluar(h);
    const cumple = razones.filter((r) => r.tipo === 'obligatoria').every((r) => r.verdadera);
    const ventajas = razones.filter((r) => r.tipo === 'ventaja' && r.verdadera).length;
    const nivel = !cumple ? 'no_cumple' : ventajas >= MIN_VENTAJAS ? 'muy_recomendable' : 'cumple';
    return Object.freeze({ nivel, ventajas, razones, ...NIVELES[nivel] });
  };

  // satisface(['esta_cerca', ...]) regresa una función que se puede usar en filter()
  const porId = new Map(REGLAS.map((r) => [r.id, r]));
  const satisface = (ids) => (h) => ids.every((id) => porId.get(id).verdadera(h));

  return Object.freeze({ REGLAS, NIVELES, evaluar, clasificar, satisface });
})();
