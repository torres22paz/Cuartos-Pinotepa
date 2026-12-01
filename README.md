# Cuartos Pinotepa

Página web para que estudiantes encuentren cuartos cerca de bachilleratos y universidades de Santiago Pinotepa Nacional, Oaxaca. Muestra fotos de cada cuarto, un mapa con la línea y la distancia entre el cuarto y la escuela, los minutos caminando, el precio y el **costo real al mes**, y filtra según el presupuesto del estudiante.

## Estructura de carpetas

```
cuartos-pinotepa/
├── .vscode/
│   ├── extensions.json      Extensiones recomendadas (Live Server)
│   └── settings.json        Ajustes del proyecto en VS Code
├── css/
│   └── estilos.css          Todos los estilos; colores en :root
├── img/
│   ├── favicon.svg          Logotipo
│   └── cuartos/             Fotos de los cuartos (recamara-N, bano-N, cocina-N)
├── js/
│   ├── datos.js             [LÓGICA] Hechos: escuelas, cuartos y parámetros ← aquí se editan los datos
│   ├── utilidades.js        [FUNCIONAL] pipe, distancia, costo real, formato
│   ├── reglas.js            [LÓGICA] Reglas: Muy recomendable / Cumple / No cumple y por qué
│   ├── mapa.js              [EFECTO] Mapas con Leaflet: cuarto ↔ escuela con su distancia
│   └── app.js               Une todo: estado, búsqueda, vistas y eventos
├── logica/
│   ├── reglas.pl            Las mismas reglas en Prolog (SWI-Prolog)
│   └── hechos.pl            Hechos generados desde datos.js
├── herramientas/
│   └── generar_hechos.js    node herramientas/generar_hechos.js → actualiza hechos.pl
├── docs/
│   └── EXPLICACION.md       Cómo está hecho y dónde está cada paradigma
├── vendor/
│   └── leaflet/             Leaflet 1.9.4 (copia local de la librería de mapas)
├── index.html               Estructura de la página
└── README.md
```

## Cómo abrirla en Visual Studio Code

1. Descomprime la carpeta y en VS Code elige **Archivo → Abrir carpeta…** → `cuartos-pinotepa`.
2. Instala la extensión **Live Server** (VS Code la sugiere sola).
3. Clic derecho en `index.html` → **Open with Live Server**. Se abre en `http://127.0.0.1:5500`.

También funciona con doble clic en `index.html`, o copiando la carpeta a `C:\xampp1\htdocs\` y abriendo `http://localhost/cuartos-pinotepa/`.

## Escuelas incluidas

| Nivel | Escuela |
|---|---|
| Universidad | TecNM · Instituto Tecnológico de Pinotepa |
| Universidad | REU · Instituto de Estudios Superiores REU |
| Universidad | UNCOS · Universidad de la Costa |
| Bachillerato | COBAO · Colegio de Bachilleres de Oaxaca |
| Bachillerato | CBTa · Centro de Bachillerato Tecnológico Agropecuario |

Las coordenadas son aproximadas: corrígelas en `js/datos.js → escuelas`.

## Mapa

- **Mapa de distancias** (sección «Mapa»): aparecen **todas** las escuelas. La elegida va resaltada en morado y las demás en amarillo; al tocar otra escuela (en el mapa o en los botones de arriba) el mapa cambia a sus cuartos. Se ven los cuartos que salen en la búsqueda con su precio y una línea punteada de cada cuarto a la escuela elegida. El círculo morado marca la distancia máxima elegida. Las líneas verdes son cuartos que te alcanzan y las amarillas, cuartos que se pasan de tu presupuesto.
- **Mapa en la ficha del cuarto:** solo ese cuarto y la escuela, con la distancia y los minutos caminando escritos sobre la línea.
- El botón **📍 Mapa** de cada tarjeta centra el mapa en ese cuarto.
- La línea es la distancia en línea recta; el texto muestra la distancia estimada por calle. Para la ruta exacta, usa «Ver ruta en el mapa» (Google Maps).
- El mapa de calles necesita internet. Ábrelo con **Live Server** o XAMPP: abierto con doble clic (`file://`), OpenStreetMap puede negarse a mostrar las calles.

## Programación lógica y funcional

- **Funcional:** funciones puras, inmutabilidad (`Object.freeze`), `pipe`, `map`/`filter`/`reduce`, funciones currificadas y de orden superior. Está en `utilidades.js` y en `buscar()` y las vistas de `app.js`.
- **Lógica:** hechos (`datos.js`) + reglas declarativas (`reglas.js`) que deducen si un cuarto es «Muy recomendable», «Cumple» o «No cumple» y explican por qué. Las mismas reglas están en Prolog en `logica/reglas.pl` (`swipl reglas.pl`).
- El código tiene solo comentarios clave. La explicación completa de dónde está la programación lógica y la funcional está en `docs/EXPLICACION.md`.

## Cómo calcula

| Dato | Fórmula |
|---|---|
| Distancia por calle | Línea recta (Haversine) × 1.3 |
| Minutos caminando | distancia ÷ 4.5 km/h × 60 |
| Costo real al mes | renta + servicios que se pagan aparte + transporte ($600) si el cuarto queda a más de 1.5 km |
| «Te alcanza» | costo real ≤ presupuesto |
| Recomendado | Primero el nivel lógico (Muy recomendable → Cumple → No cumple); dentro del mismo nivel, 50 % lo que te sobra del presupuesto + 35 % cercanía + 15 % servicios incluidos |

Los parámetros se cambian en `js/datos.js → configuracion`.

## Agregar un cuarto

1. Pon sus fotos en `img/cuartos/` (de preferencia **.webp** de 1280 × 840 px o menos).
2. En `js/datos.js` copia un cuarto de la lista `cuartos`, cambia el `id` (por ejemplo `c11`) y llena los datos.
3. Las coordenadas se sacan de Google Maps: clic derecho sobre la casa → copiar las coordenadas.

## Optimizaciones aplicadas

- Sin fuentes externas, y la única librería (Leaflet) va incluida en `vendor/`.
- Carga diferida del mapa: Leaflet (~150 KB) se descarga hasta que la sección del mapa está por verse o se abre un cuarto (`IntersectionObserver`). Al abrir la página solo se cargan unos 60 KB.
- Los marcadores del mapa son HTML + CSS (sin imágenes) y se redibujan en un solo grupo de capas; el mapa de la ficha se libera de memoria al cerrarla.
- Scripts con `defer`: no bloquean el dibujado.
- La distancia y el costo de cada cuarto se calculan una vez por escuela y se guardan en caché (`Map`).
- Un solo escuchador de eventos para todo el formulario y otro para la lista (delegación de eventos).
- Cada cambio se dibuja con un solo `innerHTML` dentro de `requestAnimationFrame`; el presupuesto usa *debounce*.
- Imágenes con `loading="lazy"`, `decoding="async"` y tamaño fijo, para que la página no brinque al cargar.
- `content-visibility: auto` en las tarjetas: no se dibujan las que están fuera de pantalla.
- La ventana del cuarto usa `<dialog>` nativo (Esc, foco y fondo oscuro sin código extra).
- Los filtros se guardan en `localStorage` para la siguiente visita.
- Todo texto se escapa antes de insertarse en el HTML (protección contra XSS).

> Los cuartos, teléfonos y coordenadas incluidos son de ejemplo. Sustitúyelos por datos reales verificados.
