:- encoding(utf8).
% reglas.pl - las mismas reglas de js/reglas.js pero en Prolog
% Para correrlo: abrir una terminal en logica/ y escribir  swipl reglas.pl

:- ensure_loaded('hechos.pl').

% ----- reglas obligatorias -----

te_alcanza(C, E, Presupuesto) :-
    costo_real(C, E, Costo),
    Costo =< Presupuesto.

esta_cerca(C, E, MaxKm) :-
    distancia(C, E, D),
    D =< MaxKm.

% recursiva: caso base lista vacía, si no revisa el primero y luego el resto
tiene_servicios(_, []).
tiene_servicios(C, [S | Resto]) :-
    incluye(C, S),
    tiene_servicios(C, Resto).

es_del_tipo(_, todos).
es_del_tipo(C, Tipo) :-
    cuarto(C, _, Tipo, _).

% cumple si se cumplen las cuatro
cumple(C, E, Presupuesto, MaxKm, Servicios, Tipo) :-
    te_alcanza(C, E, Presupuesto),
    esta_cerca(C, E, MaxKm),
    tiene_servicios(C, Servicios),
    es_del_tipo(C, Tipo).

% ----- ventajas -----
% findall junta todas las ventajas que se cumplen (backtracking)
ventaja(C, E, _, se_llega_caminando) :- minutos(C, E, M), M =< 10.
ventaja(C, _, _, sin_pagos_extra)    :- extras(C, 0).
ventaja(C, E, P, buen_ahorro)        :- costo_real(C, E, Costo), P - Costo >= 0.15 * P.
ventaja(C, _, _, internet_incluido)  :- incluye(C, internet).

ventajas(C, E, P, Lista) :-
    findall(V, ventaja(C, E, P, V), Lista).

% ----- clasificación -----
% el corte (!) hace que cada cuarto tenga un solo nivel
clasificar(C, E, P, MaxKm, Servicios, Tipo, muy_recomendable, Vs) :-
    cumple(C, E, P, MaxKm, Servicios, Tipo),
    ventajas(C, E, P, Vs),
    length(Vs, N), N >= 2, !.
clasificar(C, E, P, MaxKm, Servicios, Tipo, cumple, Vs) :-
    cumple(C, E, P, MaxKm, Servicios, Tipo), !,
    ventajas(C, E, P, Vs).
clasificar(_, _, _, _, _, _, no_cumple, []).

% ----- consultas -----

cuartos_que_me_alcanzan(E, Presupuesto, MaxKm, Lista) :-
    findall(C, (cuarto(C, _, _, _), te_alcanza(C, E, Presupuesto), esta_cerca(C, E, MaxKm)), Lista).

recomendados(E, P, MaxKm, Servicios, Tipo, Lista) :-
    findall(C-Vs,
            (cuarto(C, _, _, _), clasificar(C, E, P, MaxKm, Servicios, Tipo, muy_recomendable, Vs)),
            Lista).

mas_barato(E, P, MaxKm, C, Costo) :-
    findall(Costo0-C0, (costo_real(C0, E, Costo0), Costo0 =< P, esta_cerca(C0, E, MaxKm)), Pares),
    msort(Pares, [Costo-C | _]).

% ejemplos:
% ?- cuartos_que_me_alcanzan(itp, 1500, 2, L).
% ?- clasificar(c01, itp, 1500, 2, [], todos, Nivel, Ventajas).
% ?- recomendados(reu, 2000, 2, [internet], todos, L).
% ?- mas_barato(cobao, 1500, 2, Cuarto, Costo).
% ?- te_alcanza(C, uncos, 1000).   (con ; salen más resultados)
