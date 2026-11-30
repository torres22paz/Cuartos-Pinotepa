/* =====================================================================
   reglas.js — Base de conocimiento (PROGRAMACIÓN LÓGICA)
   ---------------------------------------------------------------------
   [LÓGICA] En lugar de escribir PASO A PASO cómo decidir si un cuarto
   conviene (programación imperativa), aquí se DECLARAN reglas:
   «un cuarto cumple SI te alcanza Y está cerca Y tiene los servicios
   que pides». El motor (evaluar / clasificar) las aplica a los hechos
   de cada cuarto y DEDUCE una conclusión con su explicación.

   Es la misma idea que Prolog:
     • HECHOS  → lo que se sabe de un cuarto (costo, distancia, servicios…)
     • REGLAS  → condiciones lógicas (cláusulas de Horn: cabeza :- cuerpo)
     • CONSULTA → «¿este cuarto es muy recomendable para mí?»

   Encima de cada regla está cómo se escribe en Prolog. Las mismas reglas
   completas, listas para correr en SWI-Prolog, están en logica/reglas.pl.
   ===================================================================== */
'use strict';

window.CP_REGLAS = (() => {
  const U = window.CP_UTIL;

  /* -------------------------------------------------------------------
     REGLAS
     Cada regla es un DATO (no una instrucción):
       id        → nombre del predicado
       tipo      → 'obligatoria' (si falla, el cuarto no cumple)
                   'ventaja'     (suma puntos a favor)
       verdadera → la condición lógica; recibe los hechos (h) y regresa
                   verdadero o falso. Es un predicado puro.
       si / no   → la explicación que se muestra al estudiante.

     Los "hechos" (h) de cada cuarto los arma app.js:
       { costo, presupuesto, distanciaKm, maxKm, minutos, extras,
         incluye (Set), requeridos (lista), tipo, tipoBuscado }
     ------------------------------------------------------------------- */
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

    // tiene_servicios(C, []).
    // tiene_servicios(C, [S|Resto]) :- incluye(C, S), tiene_servicios(C, Resto).
    // (en JS: "every" = PARA TODO servicio pedido, el cuarto lo incluye)
    { id: 'tiene_servicios', tipo: 'obligatoria',
      verdadera: (h) => h.requeridos.every((s) => h.incluye.has(s)),
      si: (h) => h.requeridos.length ? 'Incluye todos los servicios que pediste' : 'No pediste servicios obligatorios',
      no: (h) => `No incluye: ${h.requeridos.filter((s) => !h.incluye.has(s)).join(', ')}` },

    // es_del_tipo(_, todos).
    // es_del_tipo(C, Tipo) :- tipo(C, Tipo).
    { id: 'es_del_tipo', tipo: 'obligatoria',
      verdadera: (h) => h.tipoBuscado === 'todos' || h.tipo === h.tipoBuscado,
      si: (h) => `Es ${h.tipo}`,
      no: (h) => `Es ${h.tipo} y buscas ${h.tipoBuscado}` },

    // ventaja(C, se_llega_caminando) :- minutos(C, M), M =< 10.
    { id: 'se_llega_caminando', tipo: 'ventaja',
      verdadera: (h) => h.minutos <= 10,
      si: (h) => `Llegas caminando en ${h.minutos} min`,
      no: (h) => `Son ${h.minutos} min caminando` },

    // ventaja(C, sin_pagos_extra) :- extras(C, 0).
    { id: 'sin_pagos_extra', tipo: 'ventaja',
      verdadera: (h) => h.extras === 0,
      si: () => 'No pagas servicios aparte',
      no: (h) => `Pagas ${U.dinero(h.extras)} de servicios aparte` },

    // ventaja(C, buen_ahorro) :- costo_real(C, Costo), presupuesto(P), P - Costo >= 0.15 * P.
    { id: 'buen_ahorro', tipo: 'ventaja',
      verdadera: (h) => h.presupuesto - h.costo >= 0.15 * h.presupuesto,
      si: (h) => `Te sobran ${U.dinero(h.presupuesto - h.costo)} al mes`,
      no: () => 'Usa casi todo tu presupuesto' },

    // ventaja(C, internet_incluido) :- incluye(C, internet).
    { id: 'internet_incluido', tipo: 'ventaja',
      verdadera: (h) => h.incluye.has('internet'),
      si: () => 'Internet incluido para tus tareas',
      no: () => 'El internet no viene incluido' }
  ]);

  /* -------------------------------------------------------------------
     NIVELES (las conclusiones posibles)
     clasificar(C, muy_recomendable) :- cumple(C), ventajas(C, N), N >= 2, !.
     clasificar(C, cumple)           :- cumple(C), !.
     clasificar(C, no_cumple).
     "rango" sirve para ordenar: 0 va primero.
     ------------------------------------------------------------------- */
  const NIVELES = Object.freeze({
    muy_recomendable: { rango: 0, etiqueta: '★ Muy recomendable', clase: 'nivel--top' },
    cumple:           { rango: 1, etiqueta: '✔ Cumple',            clase: 'nivel--ok' },
    no_cumple:        { rango: 2, etiqueta: '✘ No cumple',         clase: 'nivel--no' }
  });
  const MIN_VENTAJAS = 2;

  /* [LÓGICA] Motor de evaluación: aplica TODAS las reglas a los hechos.
     Es puro: no cambia nada, solo regresa la lista de conclusiones. */
  const evaluar = (h) => REGLAS.map((r) => {
    const verdadera = r.verdadera(h);
    return Object.freeze({ id: r.id, tipo: r.tipo, verdadera, texto: verdadera ? r.si(h) : r.no(h) });
  });

  /* [LÓGICA] Deducción del nivel (equivale a la consulta clasificar/2).
       cumple   ⇔ TODAS las reglas obligatorias son verdaderas  (∀)
       ventajas = cuántas reglas de ventaja son verdaderas
     Regresa también las "razones": por qué se llegó a esa conclusión. */
  const clasificar = (h) => {
    const razones = evaluar(h);
    const cumple = razones.filter((r) => r.tipo === 'obligatoria').every((r) => r.verdadera);
    const ventajas = razones.filter((r) => r.tipo === 'ventaja' && r.verdadera).length;
    const nivel = !cumple ? 'no_cumple' : ventajas >= MIN_VENTAJAS ? 'muy_recomendable' : 'cumple';
    return Object.freeze({ nivel, ventajas, razones, ...NIVELES[nivel] });
  };

  /* [LÓGICA] Consulta parcial: ¿los hechos satisfacen ESTAS reglas?
     Se usa para filtrar: satisface(['esta_cerca', 'tiene_servicios'])
     Regresa un predicado (función que da verdadero/falso), así que
     también es [FUNCIONAL]: encaja directo en filter(). */
  const porId = new Map(REGLAS.map((r) => [r.id, r]));
  const satisface = (ids) => (h) => ids.every((id) => porId.get(id).verdadera(h));

  return Object.freeze({ REGLAS, NIVELES, evaluar, clasificar, satisface });
})();
