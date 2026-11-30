:- encoding(utf8).
/* =====================================================================
   reglas.pl — Cuartos Pinotepa en PROGRAMACIÓN LÓGICA (Prolog)
   ---------------------------------------------------------------------
   Son las MISMAS reglas que usa la página en js/reglas.js, escritas en
   Prolog. Aquí no se dice CÓMO buscar: se declaran HECHOS (hechos.pl) y
   REGLAS, y Prolog encuentra las respuestas por sí solo (unificación y
   backtracking).

   Cómo correrlo en SWI-Prolog (https://www.swi-prolog.org):
     1. Abre una terminal en la carpeta logica/
     2. swipl reglas.pl
     3. Escribe las consultas de ejemplo que están al final.
   ===================================================================== */

:- ensure_loaded('hechos.pl').        % HECHOS: cuartos, escuelas, distancias, costos

/* ---------------------------------------------------------------------
   REGLAS OBLIGATORIAS
   Se leen así:  cabeza :- cuerpo.   →   «la cabeza es verdad SI el cuerpo es verdad»
   La coma (,) significa Y.
   --------------------------------------------------------------------- */

% Un cuarto te alcanza SI su costo real para esa escuela es menor o igual a tu presupuesto.
te_alcanza(C, E, Presupuesto) :-
    costo_real(C, E, Costo),
    Costo =< Presupuesto.

% Un cuarto está cerca SI su distancia a la escuela no pasa de la máxima que elegiste.
esta_cerca(C, E, MaxKm) :-
    distancia(C, E, D),
    D =< MaxKm.

% Tiene los servicios que pides. Regla RECURSIVA sobre una lista:
%   - caso base: si no pides nada, se cumple;
%   - caso recursivo: incluye el primero Y tiene el resto.
tiene_servicios(_, []).
tiene_servicios(C, [S | Resto]) :-
    incluye(C, S),
    tiene_servicios(C, Resto).

% Es del tipo que buscas («todos» acepta cualquiera).
es_del_tipo(_, todos).
es_del_tipo(C, Tipo) :-
    cuarto(C, _, Tipo, _).

% Un cuarto CUMPLE si se cumplen las cuatro reglas obligatorias.
cumple(C, E, Presupuesto, MaxKm, Servicios, Tipo) :-
    te_alcanza(C, E, Presupuesto),
    esta_cerca(C, E, MaxKm),
    tiene_servicios(C, Servicios),
    es_del_tipo(C, Tipo).

/* ---------------------------------------------------------------------
   VENTAJAS
   Varias cláusulas con la misma cabeza = «O». Prolog las prueba todas
   con backtracking y findall junta las que resultan verdaderas.
   --------------------------------------------------------------------- */
ventaja(C, E, _, se_llega_caminando) :- minutos(C, E, M), M =< 10.
ventaja(C, _, _, sin_pagos_extra)    :- extras(C, 0).
ventaja(C, E, P, buen_ahorro)        :- costo_real(C, E, Costo), P - Costo >= 0.15 * P.
ventaja(C, _, _, internet_incluido)  :- incluye(C, internet).

ventajas(C, E, P, Lista) :-
    findall(V, ventaja(C, E, P, V), Lista).

/* ---------------------------------------------------------------------
   CLASIFICACIÓN (la conclusión)
   El corte (!) detiene la búsqueda en cuanto una cláusula se cumple,
   así cada cuarto recibe un solo nivel, en este orden de prioridad.
   --------------------------------------------------------------------- */
clasificar(C, E, P, MaxKm, Servicios, Tipo, muy_recomendable, Vs) :-
    cumple(C, E, P, MaxKm, Servicios, Tipo),
    ventajas(C, E, P, Vs),
    length(Vs, N), N >= 2, !.
clasificar(C, E, P, MaxKm, Servicios, Tipo, cumple, Vs) :-
    cumple(C, E, P, MaxKm, Servicios, Tipo), !,
    ventajas(C, E, P, Vs).
clasificar(_, _, _, _, _, _, no_cumple, []).

/* ---------------------------------------------------------------------
   CONSULTAS ÚTILES
   --------------------------------------------------------------------- */

% Todos los cuartos que te alcanzan cerca de una escuela.
% findall + backtracking: Prolog prueba cada cuarto por sí solo.
cuartos_que_me_alcanzan(E, Presupuesto, MaxKm, Lista) :-
    findall(C, (cuarto(C, _, _, _), te_alcanza(C, E, Presupuesto), esta_cerca(C, E, MaxKm)), Lista).

% Los cuartos muy recomendables para tu búsqueda, con sus ventajas.
recomendados(E, P, MaxKm, Servicios, Tipo, Lista) :-
    findall(C-Vs,
            (cuarto(C, _, _, _), clasificar(C, E, P, MaxKm, Servicios, Tipo, muy_recomendable, Vs)),
            Lista).

% El cuarto más barato que te alcanza cerca de una escuela.
mas_barato(E, P, MaxKm, C, Costo) :-
    findall(Costo0-C0, (costo_real(C0, E, Costo0), Costo0 =< P, esta_cerca(C0, E, MaxKm)), Pares),
    msort(Pares, [Costo-C | _]).

/* ---------------------------------------------------------------------
   CONSULTAS DE EJEMPLO (escríbelas en swipl):

   ?- cuartos_que_me_alcanzan(itp, 1500, 2, L).
   ?- clasificar(c01, itp, 1500, 2, [], todos, Nivel, Ventajas).
   ?- recomendados(reu, 2000, 2, [internet], todos, L).
   ?- mas_barato(cobao, 1500, 2, Cuarto, Costo).
   ?- te_alcanza(C, uncos, 1000).          % backtracking: pulsa ; para ver más
   --------------------------------------------------------------------- */
