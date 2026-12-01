// generar_hechos.js - convierte js/datos.js en logica/hechos.pl
// Uso: node herramientas/generar_hechos.js  (correrlo cada vez que cambien los cuartos)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');

// carga datos.js y utilidades.js simulando "window"
const contexto = { window: {}, Intl };
vm.createContext(contexto);
['js/datos.js', 'js/utilidades.js'].forEach((f) =>
  vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), contexto, { filename: f }));
const { configuracion: CFG, escuelas, cuartos } = contexto.window.CP_DATOS;
const U = contexto.window.CP_UTIL;

const atomo = (txt) => `'${String(txt).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const r2 = (n) => Math.round(n * 100) / 100;

// todas las combinaciones cuarto-escuela
const pares = cuartos.flatMap((c) => escuelas.map((e) => {
  const d = U.haversineKm(c.lat, c.lng, e.lat, e.lng) * CFG.factorRuta;
  return { c, e, d, min: Math.max(1, Math.round(d / CFG.velocidadPieKmH * 60)), costo: U.costoReal(c, d, CFG).total };
}));

const extras = (c) => Object.values(c.aparte).reduce((s, m) => s + m, 0);

const bloques = [
  ['% escuela(Id, Siglas, Nombre).', escuelas.map((e) => `escuela(${e.id}, ${atomo(e.siglas)}, ${atomo(e.nombre)}).`)],
  ['% cuarto(Id, Titulo, Tipo, Renta).', cuartos.map((c) => `cuarto(${c.id}, ${atomo(c.titulo)}, ${c.tipo}, ${c.renta}).`)],
  ['% incluye(Cuarto, Servicio).  Servicios que vienen en la renta', cuartos.flatMap((c) => c.incluye.map((s) => `incluye(${c.id}, ${s}).`))],
  ['% extras(Cuarto, Monto).  Suma de servicios que se pagan aparte', cuartos.map((c) => `extras(${c.id}, ${extras(c)}).`)],
  ['% distancia(Cuarto, Escuela, Km).  Aproximada por calle', pares.map((p) => `distancia(${p.c.id}, ${p.e.id}, ${r2(p.d)}).`)],
  ['% minutos(Cuarto, Escuela, Min).  Caminando', pares.map((p) => `minutos(${p.c.id}, ${p.e.id}, ${p.min}).`)],
  ['% costo_real(Cuarto, Escuela, Pesos).  Renta + extras + transporte', pares.map((p) => `costo_real(${p.c.id}, ${p.e.id}, ${p.costo}).`)]
];

const salida = [
  ':- encoding(utf8).',
  '% =====================================================================',
  '% hechos.pl — GENERADO por herramientas/generar_hechos.js. No editar a mano.',
  `% ${cuartos.length} cuartos · ${escuelas.length} escuelas`,
  '% =====================================================================',
  '',
  ...bloques.flatMap(([titulo, lineas]) => [titulo, ...lineas, ''])
].join('\n');

fs.writeFileSync(path.join(raiz, 'logica', 'hechos.pl'), salida, 'utf8');
console.log(`logica/hechos.pl generado: ${cuartos.length} cuartos, ${escuelas.length} escuelas.`);
