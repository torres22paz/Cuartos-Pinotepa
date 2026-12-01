# Cuartos Pinotepa: cómo está hecho

Explicación completa del proyecto: qué hace, cómo se construyó, qué hace cada archivo y en qué partes está la **programación lógica** y la **programación funcional**.

---

## 1. Qué hace la página

Un estudiante elige su escuela (TecNM ITP, REU, UNCOS, COBAO o CBTa), escribe cuánto puede pagar al mes y la página le muestra:

- Los cuartos que le alcanzan, con fotos, precio y **costo real al mes**.
- La distancia y los minutos caminando de cada cuarto a su escuela.
- Un **mapa** con todas las escuelas y una línea de cada cuarto a la escuela elegida.
- Una **clasificación lógica** de cada cuarto, «Muy recomendable», «Cumple» o «No cumple», con la explicación de por qué.

Todo funciona en el navegador, sin servidor ni base de datos.

---

## 2. Tecnologías

| Tecnología | Para qué |
|---|---|
| HTML | Estructura de la página (`index.html`) |
| CSS | Diseño: verde fosforescente, morado y amarillo (`css/estilos.css`) |
| JavaScript (sin frameworks) | Cálculos, reglas, búsqueda y dibujado |
| Leaflet + OpenStreetMap | Mapas |
| Prolog (SWI-Prolog) | Las reglas lógicas en su lenguaje original (`logica/`) |
| Node.js (opcional) | Convertir los datos en hechos de Prolog |

---

## 3. Qué hace cada archivo

```
cuartos-pinotepa/
├── index.html                 Estructura: buscador, resultados, mapa, escuelas, ficha
├── css/estilos.css            Colores y diseño (variables en :root)
├── js/
│   ├── datos.js               [LÓGICA]     Base de HECHOS: escuelas, cuartos, servicios
│   ├── utilidades.js          [FUNCIONAL]  pipe, distancia, costo real, formato
│   ├── reglas.js              [LÓGICA]     Base de REGLAS y motor que deduce el nivel
│   ├── mapa.js                [EFECTO]     Dibuja los mapas con Leaflet
│   └── app.js                 Une todo: estado, búsqueda, vistas y eventos
├── logica/
│   ├── reglas.pl              [LÓGICA]     Las mismas reglas en Prolog
│   └── hechos.pl              [LÓGICA]     Hechos generados a partir de datos.js
├── herramientas/
│   └── generar_hechos.js      Convierte datos.js → hechos.pl
├── img/                       Logotipo y fotos de los cuartos
├── vendor/leaflet/            Librería de mapas (copia local)
└── docs/EXPLICACION.md        Este documento
```

El orden en que se cargan los scripts en `index.html` importa: primero los datos, luego las utilidades, luego las reglas, el mapa y al final `app.js`, que usa todo lo anterior.

---

## 4. Cómo lo hice, paso a paso

1. **Datos (`datos.js`).** Primero se definió qué se sabe de cada cosa: una escuela tiene siglas, nombre, nivel y coordenadas; un cuarto tiene renta, depósito, coordenadas, servicios incluidos, servicios que se pagan aparte, fotos, reglas de la casa y contacto. Todo se congela con `Object.freeze` para que nadie lo pueda modificar.

2. **Cálculos (`utilidades.js`).** Funciones puras para:
   - **Distancia**: fórmula de Haversine (línea recta entre dos coordenadas) × 1.3 para aproximar la distancia por calle.
   - **Minutos caminando**: distancia ÷ 4.5 km/h × 60.
   - **Costo real**: renta + servicios aparte + $600 de transporte si el cuarto queda a más de 1.5 km.

3. **Reglas (`reglas.js`).** Se declararon las condiciones para que un cuarto convenga (sección 7).

4. **Búsqueda (`app.js → buscar`).** Une los cálculos y las reglas: arma los hechos de cada cuarto, los clasifica, filtra y ordena.

5. **Vistas (`app.js`).** Funciones que reciben datos y regresan texto HTML: tarjeta, ficha, indicadores, escuelas.

6. **Eventos (`app.js`).** Cuando el usuario cambia un filtro, se crea un estado nuevo, se vuelve a buscar y se vuelve a dibujar.

7. **Mapa (`mapa.js`).** Leaflet dibuja las escuelas, los cuartos y las líneas con su distancia.

8. **Prolog (`logica/`).** Las mismas reglas escritas en Prolog para demostrar el paradigma lógico en su lenguaje original. Se comprobó que dan los mismos resultados que la página.

9. **Optimización.** Caché por escuela, carga diferida del mapa, un solo dibujado por cambio, imágenes diferidas (sección 9).

---

## 5. Flujo de una búsqueda

```
El estudiante mueve el presupuesto
        │
        ▼
actualizar({ presupuesto: 1500 })      ← crea un objeto de filtros NUEVO
        │
        ▼
buscar(filtros)                        ← función PURA
   ├─ calcularParaEscuela()            distancia, minutos y costo (con caché)
   ├─ enriquecer()                     arma los HECHOS de cada cuarto
   │     └─ R.clasificar(hechos)       las REGLAS deducen el nivel y las razones
   ├─ filtrar(cumpleFiltros)           consulta a las reglas: cerca, tipo, servicios
   ├─ filtrar(teAlcanza)               consulta a las reglas: presupuesto
   └─ ordenarPor(...)                  por nivel lógico, precio o distancia
        │
        ▼
vistas: tarjeta(), vistaFicha()...     ← funciones PURAS: datos → HTML
        │
        ▼
dibujar()                              ← EFECTO: escribe en la página y el mapa
```

---

## 6. Programación funcional: dónde está

La idea central: **el programa se arma con funciones pequeñas que reciben datos y regresan datos nuevos, sin modificar nada.**

| Concepto | Qué significa | Dónde está en el código |
|---|---|---|
| **Funciones puras** | Mismo dato de entrada → mismo resultado, sin cambiar nada fuera | `haversineKm`, `costoReal`, `puntaje` (utilidades.js); `buscar`, `tarjeta`, `vistaFicha` (app.js) |
| **Inmutabilidad** | Nunca se modifica un dato; se crea uno nuevo | `Object.freeze` en datos.js; `filtros = { ...filtros, ...cambios }` en `actualizar` |
| **Funciones de orden superior** | Funciones que reciben o regresan funciones | `pipe`, `debounce`, `ordenarPor`, `filtrar`, `mapear` (utilidades.js) |
| **Composición** | Encadenar funciones en una «tubería» | `pipe(mapear(enriquecer(f)), filtrar(...))` en `buscar` |
| **Currificación** | Una función que recibe un argumento y regresa otra función | `enriquecer(f)(cuarto)`, `ordenarPor(comparador)(lista)` |
| **map / filter / reduce** | Transformar, seleccionar y acumular listas sin ciclos `for` | `CUARTOS.map(...)` en `calcularParaEscuela`; `reduce` para sumar extras y cuartos libres |
| **Cierres (closures)** | Una función recuerda variables de donde se creó | `debounce` guarda el temporizador `t` |
| **Funciones como datos** | Guardar funciones en objetos | `ORDEN.precio`, `ORDEN.distancia`: elegir el orden es elegir una función |
| **Memoización** | Guardar resultados para no recalcular | `cache` (Map) en `calcularParaEscuela` |

### Ejemplo: `pipe`

```js
const pipe = (...fns) => (valor) => fns.reduce((acc, fn) => fn(acc), valor);

const candidatos = pipe(
  mapear(enriquecer(f)),                    // 1. a cada cuarto le agrega hechos y clasificación
  filtrar((r) => cumpleFiltros(r.hechos))   // 2. deja solo los que cumplen
)(base);
```

En lugar de un ciclo con muchas condiciones adentro, la búsqueda es una lista de pasos. Cada paso recibe lo que entrega el anterior.

### Ejemplo: ordenar sin modificar

```js
const ordenarPor = (comparador) => (lista) => [...lista].sort(comparador);
```

`sort` normal modifica el arreglo original. Aquí primero se copia (`[...lista]`), así la función es pura.

---

## 7. Programación lógica: dónde está

La idea central: **no se programa CÓMO encontrar la respuesta; se declaran HECHOS y REGLAS, y el motor DEDUCE la conclusión.**

| Elemento lógico | Qué es | En JavaScript | En Prolog |
|---|---|---|---|
| **Hechos** | Lo que se sabe | `datos.js` y `hechosDe()` en app.js | `logica/hechos.pl` |
| **Reglas** | Condiciones «cabeza SI cuerpo» | Lista `REGLAS` en reglas.js | `logica/reglas.pl` |
| **Motor de inferencia** | Aplica las reglas a los hechos | `evaluar()` y `clasificar()` | El propio Prolog |
| **Consulta** | La pregunta | `R.satisface([...])`, `R.clasificar(h)` | `?- clasificar(c01, itp, ...)` |
| **Explicación** | Por qué se llegó a la conclusión | `razones` → sección «¿Por qué es…?» de la ficha | Lista de ventajas `Vs` |

### Las reglas

**Obligatorias.** Si una falla, el cuarto «No cumple»:

| Regla | Se cumple si… |
|---|---|
| `te_alcanza` | costo real ≤ presupuesto |
| `esta_cerca` | distancia ≤ distancia máxima elegida |
| `tiene_servicios` | incluye TODOS los servicios que pediste |
| `es_del_tipo` | es individual o compartido, según lo que buscas |

**Ventajas:**

| Regla | Se cumple si… |
|---|---|
| `se_llega_caminando` | 10 minutos o menos |
| `sin_pagos_extra` | no hay servicios que se paguen aparte |
| `buen_ahorro` | te sobra al menos 15 % del presupuesto |
| `internet_incluido` | el internet viene en la renta |

**Conclusión:**

- **Muy recomendable**: cumple todas las obligatorias y tiene 2 ventajas o más.
- **Cumple**: cumple todas las obligatorias.
- **No cumple**: falla alguna obligatoria.

### La misma regla en los dos lenguajes

Prolog (`logica/reglas.pl`):

```prolog
te_alcanza(C, E, Presupuesto) :-
    costo_real(C, E, Costo),
    Costo =< Presupuesto.
```

JavaScript (`js/reglas.js`):

```js
{ id: 'te_alcanza', tipo: 'obligatoria',
  verdadera: (h) => h.costo <= h.presupuesto, ... }
```

En los dos casos la regla solo **declara** la condición. No dice en qué orden revisar los cuartos ni cómo recorrerlos.

### Conceptos de Prolog que se usan en `reglas.pl`

| Concepto | Dónde |
|---|---|
| **Cláusulas de Horn** (`cabeza :- cuerpo.`) | Todas las reglas |
| **Conjunción** (la coma = Y) | `cumple/6` une las 4 reglas obligatorias |
| **Disyunción** (varias cláusulas con la misma cabeza = O) | Las 4 cláusulas de `ventaja/4` |
| **Recursión sobre listas** | `tiene_servicios(C, [S \| Resto])` |
| **Backtracking** | `?- te_alcanza(C, uncos, 1000).` prueba cuarto por cuarto; con `;` ves el siguiente |
| **findall** | Junta todas las soluciones: `cuartos_que_me_alcanzan`, `ventajas` |
| **Corte (!)** | `clasificar/8` asigna un solo nivel por cuarto |
| **Unificación** | `escuela(itp, Siglas, _)` llena `Siglas` con lo que encuentre |

### Cómo correr la parte de Prolog

1. Instala SWI-Prolog: https://www.swi-prolog.org
2. Abre una terminal en la carpeta `logica/` y escribe `swipl reglas.pl`.
3. Prueba estas consultas. Los resultados son los que dan los datos actuales:

```prolog
?- cuartos_que_me_alcanzan(itp, 1500, 2, L).
L = [c01, c02, c13, c14, c19].

?- clasificar(c01, itp, 1500, 2, [], todos, Nivel, Ventajas).
Nivel = muy_recomendable,
Ventajas = [se_llega_caminando, internet_incluido].

?- mas_barato(cobao, 1500, 2, Cuarto, Costo).
Cuarto = c02, Costo = 850.

?- te_alcanza(C, uncos, 1000).
C = c08 ;
C = c22.
```

La página da los mismos resultados: con TecNM ITP y $1,500 muestra exactamente c01, c02, c13, c14 y c19, y marca c01 como «Muy recomendable».

Si cambias cuartos en `js/datos.js`, actualiza los hechos con `node herramientas/generar_hechos.js`.

---

## 8. Efectos: la parte que no es pura

Una página web tiene que cambiar la pantalla, y eso no puede ser puro. Por eso el código separa los **efectos** (en app.js van en la parte de dibujar, formulario y ficha):

- Escribir en la página (`dibujar`, `abrirFicha`).
- Guardar los filtros en el navegador (`almacen` en utilidades.js).
- Dibujar los mapas (`mapa.js`).
- Escuchar clics y teclas (`addEventListener`).

Regla del proyecto: **las funciones puras calculan y las de efecto solo dibujan.** `buscar()` nunca toca la página y `dibujar()` nunca calcula por su cuenta, solo llama a `buscar()` y escribe lo que recibe.

---

## 9. Optimización

| Técnica | Dónde | Beneficio |
|---|---|---|
| Caché por escuela (memoización) | `calcularParaEscuela` | Mover el presupuesto no recalcula distancias |
| `debounce` | Presupuesto y guardado | No recalcula en cada píxel de la barra |
| `requestAnimationFrame` | `programarDibujo` | Varios cambios seguidos = un solo repintado |
| Un solo `innerHTML` por sección | `dibujar` | Menos trabajo para el navegador |
| Delegación de eventos | Formulario, lista, mapa | Pocos escuchadores en vez de uno por botón |
| Carga diferida del mapa | `IntersectionObserver` + `cargarLeaflet` | Leaflet (~150 KB) se descarga hasta que se necesita |
| Imágenes `loading="lazy"` | Tarjetas | Solo se descargan las que se ven |
| `content-visibility: auto` | CSS de tarjetas | No dibuja las tarjetas fuera de pantalla |
| `Set` para servicios | `incluye` | Saber si un servicio está incluido es instantáneo |
| Fuentes del sistema | CSS | Cero descargas de fuentes |

---

## 10. Cómo agregar un cuarto o una escuela

- **Cuarto:** copia uno de la lista `cuartos` en `js/datos.js`, cambia el `id` (por ejemplo `c25`) y los datos. Pon sus fotos en `img/cuartos/`.
- **Escuela:** agrégala a la lista `escuelas` con sus coordenadas. Para obtenerlas, en Google Maps da clic derecho sobre la escuela y copia las coordenadas.
- **Prolog:** después corre `node herramientas/generar_hechos.js` para actualizar `logica/hechos.pl`.

No hace falta tocar `app.js`, `reglas.js` ni `mapa.js`.
