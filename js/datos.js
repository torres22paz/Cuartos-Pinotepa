/* =====================================================================
   datos.js — Información de escuelas y cuartos
   ---------------------------------------------------------------------
   Aquí se agregan, editan o quitan cuartos y escuelas. No hace falta
   tocar app.js. Se usa un archivo .js (y no .json) para que la página
   funcione también abriendo index.html con doble clic, sin servidor.

   [LÓGICA] Este archivo es la BASE DE HECHOS: solo describe QUÉ existe
   (escuelas, cuartos, servicios), no dice CÓMO procesarlo. Las reglas de
   reglas.js razonan sobre estos hechos. En Prolog se escribirían así:
       cuarto(c01, 'Cuarto amueblado…', individual, 1200).
       incluye(c01, internet).
   (herramientas/generar_hechos.js los convierte a logica/hechos.pl)

   [FUNCIONAL] Todo está congelado con Object.freeze: los datos son
   inmutables y ninguna función puede cambiarlos por accidente.

   ⚠ Los cuartos, teléfonos y coordenadas son DE EJEMPLO. Sustitúyelos
     por datos reales verificados en campo.
   ===================================================================== */
'use strict';

window.CP_DATOS = Object.freeze({

  /* ---------- Parámetros de cálculo ---------- */
  configuracion: Object.freeze({
    factorRuta: 1.3,            // La calle no es línea recta: distancia real ≈ línea recta × 1.3
    velocidadPieKmH: 4.5,       // Velocidad promedio caminando
    umbralTransporteKm: 1.5,    // A partir de esta distancia se suma transporte al costo
    transporteMensual: 600,     // Mototaxi/colectivo aprox. al mes (ajustar)
    presupuestoInicial: 1500,
    distanciaInicialKm: 2
  }),

  /* ---------- Catálogo de servicios (clave → nombre e icono) ---------- */
  servicios: Object.freeze({
    internet:  { nombre: 'Internet',     icono: '📶' },
    agua:      { nombre: 'Agua',         icono: '💧' },
    luz:       { nombre: 'Luz',          icono: '💡' },
    gas:       { nombre: 'Gas',          icono: '🔥' },
    bano:      { nombre: 'Baño propio',  icono: '🚿' },
    amueblado: { nombre: 'Amueblado',    icono: '🛏️' },
    cocina:    { nombre: 'Cocina',       icono: '🍳' },
    lavadero:  { nombre: 'Lavadero',     icono: '🧺' }
  }),

  /* ---------- Escuelas (coordenadas APROXIMADAS) ---------- */
  escuelas: Object.freeze([
    // Universidades
    { id: 'itp',   siglas: 'TecNM ITP', nombre: 'Instituto Tecnológico de Pinotepa',                    nivel: 'Universidad',  lat: 16.3330, lng: -98.0640 },
    { id: 'reu',   siglas: 'REU',       nombre: 'Instituto de Estudios Superiores REU',                 nivel: 'Universidad',  lat: 16.3440, lng: -98.0505 },
    { id: 'uncos', siglas: 'UNCOS',     nombre: 'Universidad de la Costa',                              nivel: 'Universidad',  lat: 16.3560, lng: -98.0690 },
    // Bachilleratos
    { id: 'cobao', siglas: 'COBAO',     nombre: 'Colegio de Bachilleres de Oaxaca (plantel Pinotepa)',  nivel: 'Bachillerato', lat: 16.3480, lng: -98.0595 },
    { id: 'cbta',  siglas: 'CBTa',      nombre: 'Centro de Bachillerato Tecnológico Agropecuario',      nivel: 'Bachillerato', lat: 16.3290, lng: -98.0445 }
  ]),

  /* ---------- Cuartos ----------
     incluye: servicios que YA vienen en la renta
     aparte:  servicios que se pagan aparte cada mes { servicio: monto }
     libres:  cuántos cuartos quedan disponibles en esa casa              */
  cuartos: Object.freeze([
    {
      id: 'c01', titulo: 'Cuarto amueblado a 5 min del Tec', colonia: 'Col. Las Palmas', direccion: 'Calle Palma Real s/n',
      lat: 16.3352, lng: -98.0618, renta: 1200, deposito: 600, tipo: 'individual', genero: 'Mixto', libres: 2,
      incluye: ['agua', 'internet', 'amueblado', 'lavadero'], aparte: { luz: 150 },
      fotos: ['recamara-1.svg', 'bano-1.svg'],
      descripcion: 'Cuarto con cama individual, escritorio y ventilador de techo. Ventana con buena ventilación. Zona tranquila.',
      reglas: ['No se permiten fiestas', 'Visitas hasta las 21:00', 'Mantener limpia el área común'],
      contacto: { nombre: 'Sra. Martha', whatsapp: '529540000001' }
    },
    {
      id: 'c02', titulo: 'Habitación compartida económica', colonia: 'Barrio Grande', direccion: 'Av. Principal #12',
      lat: 16.3395, lng: -98.0580, renta: 750, deposito: 400, tipo: 'compartido', genero: 'Hombres', libres: 1,
      incluye: ['agua', 'luz', 'cocina'], aparte: { internet: 100 },
      fotos: ['recamara-2.svg', 'cocina-1.svg'],
      descripcion: 'Habitación para 2 estudiantes, cada uno con su cama y closet. Acceso a cocina compartida.',
      reglas: ['Respetar horario de silencio desde las 22:00', 'Cada quien lava sus trastes'],
      contacto: { nombre: 'Don Felipe', whatsapp: '529540000002' }
    },
    {
      id: 'c03', titulo: 'Cuarto con baño propio, todo incluido', colonia: 'Centro', direccion: 'Calle Hidalgo #45',
      lat: 16.3420, lng: -98.0540, renta: 1900, deposito: 1000, tipo: 'individual', genero: 'Mujeres', libres: 1,
      incluye: ['agua', 'luz', 'internet', 'gas', 'bano', 'amueblado', 'lavadero'], aparte: {},
      fotos: ['recamara-3.svg', 'bano-2.svg', 'cocina-2.svg'],
      descripcion: 'Cuarto amplio en el centro, con baño propio y escritorio. Todo incluido: no pagas nada extra.',
      reglas: ['Solo mujeres', 'No mascotas', 'Visitas en área común'],
      contacto: { nombre: 'Sra. Rosa', whatsapp: '529540000003' }
    },
    {
      id: 'c04', titulo: 'Cuarto sencillo cerca del COBAO', colonia: 'Col. Libertad', direccion: 'Calle Juárez #8',
      lat: 16.3470, lng: -98.0610, renta: 900, deposito: 450, tipo: 'individual', genero: 'Mixto', libres: 3,
      incluye: ['agua'], aparte: { luz: 120, internet: 120 },
      fotos: ['recamara-4.svg'],
      descripcion: 'Cuarto con cama y closet. Ideal para bachillerato, a pocos pasos del plantel.',
      reglas: ['Pago puntual los días 1', 'No fumar dentro'],
      contacto: { nombre: 'Sr. Javier', whatsapp: '529540000004' }
    },
    {
      id: 'c05', titulo: 'Departamento pequeño con cocina', colonia: 'Col. Del Valle', direccion: 'Privada Los Pinos #3',
      lat: 16.3440, lng: -98.0470, renta: 2400, deposito: 1200, tipo: 'individual', genero: 'Mixto', libres: 1,
      incluye: ['agua', 'internet', 'bano', 'cocina', 'amueblado'], aparte: { luz: 200, gas: 150 },
      fotos: ['recamara-5.svg', 'cocina-2.svg', 'bano-3.svg'],
      descripcion: 'Minidepartamento independiente: recámara, cocineta y baño. Muy cerca de la REU.',
      reglas: ['Contrato mínimo por semestre', 'Se permite una mascota pequeña'],
      contacto: { nombre: 'Lic. Andrea', whatsapp: '529540000005' }
    },
    {
      id: 'c06', titulo: 'Cuarto compartido económico en Barrio Chico', colonia: 'Barrio Chico', direccion: 'Calle Morelos #21',
      lat: 16.3378, lng: -98.0490, renta: 650, deposito: 300, tipo: 'compartido', genero: 'Mujeres', libres: 2,
      incluye: ['agua', 'luz', 'lavadero'], aparte: { internet: 80 },
      fotos: ['recamara-6.svg', 'bano-1.svg'],
      descripcion: 'Cuarto para 2 estudiantes con literas. Zona tranquila, a unos minutos de la REU.',
      reglas: ['Solo mujeres', 'Entrada hasta las 22:00'],
      contacto: { nombre: 'Sra. Lupita', whatsapp: '529540000006' }
    },
    {
      id: 'c07', titulo: 'Cuarto amplio con ventilador y escritorio', colonia: 'Col. Lázaro Cárdenas', direccion: 'Calle 5 de Mayo #30',
      lat: 16.3510, lng: -98.0560, renta: 1100, deposito: 550, tipo: 'individual', genero: 'Hombres', libres: 1,
      incluye: ['agua', 'internet', 'amueblado'], aparte: { luz: 150 },
      fotos: ['recamara-7.svg', 'cocina-1.svg'],
      descripcion: 'Cuarto en segundo piso, buena luz natural. A unas calles del COBAO.',
      reglas: ['No visitas después de las 20:00', 'No bebidas alcohólicas'],
      contacto: { nombre: 'Sr. Ramiro', whatsapp: '529540000007' }
    },
    {
      id: 'c08', titulo: 'Cuarto económico a las afueras', colonia: 'Col. El Mirador', direccion: 'Camino al Mirador km 1',
      lat: 16.3600, lng: -98.0700, renta: 600, deposito: 300, tipo: 'individual', genero: 'Mixto', libres: 4,
      incluye: ['agua'], aparte: { luz: 100 },
      fotos: ['recamara-8.svg'],
      descripcion: 'El más barato, pero queda lejos de las escuelas: considera el pago de transporte.',
      reglas: ['Pago por adelantado'],
      contacto: { nombre: 'Sra. Elena', whatsapp: '529540000008' }
    },
    {
      id: 'c09', titulo: 'Casa de asistencia con comida', colonia: 'Centro', direccion: 'Calle Guerrero #17',
      lat: 16.3430, lng: -98.0560, renta: 2800, deposito: 1000, tipo: 'compartido', genero: 'Mixto', libres: 2,
      incluye: ['agua', 'luz', 'internet', 'gas', 'amueblado', 'cocina', 'lavadero'], aparte: {},
      fotos: ['recamara-1.svg', 'cocina-2.svg'],
      descripcion: 'Incluye desayuno y comida de lunes a viernes. Habitación compartida para 2.',
      reglas: ['Horario de comida 14:00 a 16:00', 'Avisar si no comerás'],
      contacto: { nombre: 'Familia López', whatsapp: '529540000009' }
    },
    {
      id: 'c10', titulo: 'Cuarto con baño propio cerca del Tec', colonia: 'Col. Las Palmas', direccion: 'Calle Coco #6',
      lat: 16.3318, lng: -98.0655, renta: 1500, deposito: 750, tipo: 'individual', genero: 'Mixto', libres: 1,
      incluye: ['agua', 'internet', 'bano', 'amueblado'], aparte: { luz: 150 },
      fotos: ['recamara-3.svg', 'bano-3.svg'],
      descripcion: 'A 2 minutos caminando del Tecnológico. Cuarto con baño, cama matrimonial y escritorio.',
      reglas: ['No fiestas', 'Mantener el baño limpio'],
      contacto: { nombre: 'Sr. Tomás', whatsapp: '529540000010' }
    },
    {
      id: 'c11', titulo: 'Cuarto a una cuadra de la REU', colonia: 'Col. Del Valle', direccion: 'Calle Libertad #14',
      lat: 16.3448, lng: -98.0515, renta: 1300, deposito: 650, tipo: 'individual', genero: 'Mixto', libres: 2,
      incluye: ['agua', 'luz', 'internet', 'amueblado'], aparte: {},
      fotos: ['recamara-9.svg', 'bano-2.svg'],
      descripcion: 'Cuarto amueblado con closet y ventilador. Llegas caminando a la REU en 2 minutos.',
      reglas: ['No fiestas', 'Visitas hasta las 21:00'],
      contacto: { nombre: 'Sra. Carmen', whatsapp: '529540000011' }
    },
    {
      id: 'c12', titulo: 'Habitación compartida para universitarias', colonia: 'Centro', direccion: 'Calle Allende #9',
      lat: 16.3432, lng: -98.0525, renta: 800, deposito: 400, tipo: 'compartido', genero: 'Mujeres', libres: 1,
      incluye: ['agua', 'luz', 'cocina', 'lavadero'], aparte: { internet: 100 },
      fotos: ['recamara-10.svg', 'cocina-1.svg'],
      descripcion: 'Cuarto para 2 estudiantes con escritorio cada una. Cocina y lavadero compartidos.',
      reglas: ['Solo mujeres', 'Entrada hasta las 22:00', 'Limpieza por turnos'],
      contacto: { nombre: 'Sra. Irma', whatsapp: '529540000012' }
    },
    {
      id: 'c13', titulo: 'Cuarto con escritorio frente al Tec', colonia: 'Col. La Soledad', direccion: 'Av. Tecnológico #210',
      lat: 16.3338, lng: -98.0628, renta: 1000, deposito: 500, tipo: 'individual', genero: 'Hombres', libres: 2,
      incluye: ['agua', 'internet', 'amueblado'], aparte: { luz: 130 },
      fotos: ['recamara-11.svg', 'bano-1.svg'],
      descripcion: 'Cuarto con cama, escritorio y closet. Cruzas la calle y estás en el Tecnológico.',
      reglas: ['No bebidas alcohólicas', 'Silencio desde las 22:00'],
      contacto: { nombre: 'Sr. Arturo', whatsapp: '529540000013' }
    },
    {
      id: 'c14', titulo: 'Cuarto económico compartido cerca del Tec', colonia: 'Col. La Soledad', direccion: 'Calle Mango #4',
      lat: 16.3312, lng: -98.0622, renta: 600, deposito: 300, tipo: 'compartido', genero: 'Hombres', libres: 2,
      incluye: ['agua', 'luz'], aparte: { internet: 80 },
      fotos: ['recamara-2.svg'],
      descripcion: 'Opción económica para 2 estudiantes. Cada uno con cama individual.',
      reglas: ['Pago puntual', 'No visitas en la noche'],
      contacto: { nombre: 'Don Pedro', whatsapp: '529540000014' }
    },
    {
      id: 'c15', titulo: 'Cuarto con baño y lavadero en Barrio Chico', colonia: 'Barrio Chico', direccion: 'Calle Victoria #33',
      lat: 16.3392, lng: -98.0482, renta: 1400, deposito: 700, tipo: 'individual', genero: 'Mixto', libres: 1,
      incluye: ['agua', 'internet', 'bano', 'lavadero'], aparte: { luz: 150 },
      fotos: ['recamara-12.svg', 'bano-3.svg'],
      descripcion: 'Cuarto con baño propio y acceso a lavadero. Cerca de tiendas y de la REU.',
      reglas: ['No mascotas', 'Mantener limpio el baño'],
      contacto: { nombre: 'Sra. Silvia', whatsapp: '529540000015' }
    },
    {
      id: 'c16', titulo: 'Cuarto amueblado junto al COBAO', colonia: 'Col. Libertad', direccion: 'Calle Zaragoza #19',
      lat: 16.3487, lng: -98.0588, renta: 950, deposito: 450, tipo: 'individual', genero: 'Mujeres', libres: 2,
      incluye: ['agua', 'luz', 'amueblado'], aparte: { internet: 100 },
      fotos: ['recamara-5.svg', 'cocina-2.svg'],
      descripcion: 'Cuarto amueblado para estudiantes de bachillerato. Casa familiar y tranquila.',
      reglas: ['Solo mujeres', 'Entrada hasta las 21:00'],
      contacto: { nombre: 'Sra. Norma', whatsapp: '529540000016' }
    },
    {
      id: 'c17', titulo: 'Departamento compartido para 3 estudiantes', colonia: 'Centro', direccion: 'Calle Independencia #51',
      lat: 16.3410, lng: -98.0555, renta: 1100, deposito: 600, tipo: 'compartido', genero: 'Mixto', libres: 3,
      incluye: ['agua', 'internet', 'cocina', 'lavadero', 'amueblado'], aparte: { luz: 120, gas: 80 },
      fotos: ['recamara-4.svg', 'cocina-1.svg', 'bano-2.svg'],
      descripcion: 'Departamento con 3 recámaras, sala y cocina. Se renta cada recámara por separado.',
      reglas: ['Gastos de gas y luz se dividen', 'Respetar horario de estudio'],
      contacto: { nombre: 'Ing. Daniel', whatsapp: '529540000017' }
    },
    {
      id: 'c18', titulo: 'Cuarto grande con cocineta', colonia: 'Col. Las Palmas', direccion: 'Calle Tamarindo #27',
      lat: 16.3365, lng: -98.0595, renta: 1700, deposito: 850, tipo: 'individual', genero: 'Mixto', libres: 1,
      incluye: ['agua', 'internet', 'cocina', 'bano', 'amueblado'], aparte: { luz: 180 },
      fotos: ['recamara-6.svg', 'cocina-2.svg', 'bano-1.svg'],
      descripcion: 'Cuarto amplio con cocineta propia, baño y escritorio. Entre el Tec y el centro.',
      reglas: ['Contrato por semestre', 'No fiestas'],
      contacto: { nombre: 'Sra. Beatriz', whatsapp: '529540000018' }
    },
    {
      id: 'c19', titulo: 'Cuarto sencillo cerca del mercado', colonia: 'Barrio Grande', direccion: 'Calle Mina #15',
      lat: 16.3405, lng: -98.0605, renta: 850, deposito: 400, tipo: 'individual', genero: 'Mixto', libres: 2,
      incluye: ['agua'], aparte: { luz: 120, internet: 100 },
      fotos: ['recamara-7.svg'],
      descripcion: 'Cuarto con cama y closet. Cerca del mercado y de las rutas de transporte.',
      reglas: ['Pago los días 1', 'No fumar'],
      contacto: { nombre: 'Sr. Mario', whatsapp: '529540000019' }
    },
    {
      id: 'c20', titulo: 'Cuarto todo incluido para estudiantes de la REU', colonia: 'Col. Del Valle', direccion: 'Privada Las Flores #2',
      lat: 16.3458, lng: -98.0490, renta: 2000, deposito: 1000, tipo: 'individual', genero: 'Mujeres', libres: 1,
      incluye: ['agua', 'luz', 'internet', 'gas', 'bano', 'amueblado', 'cocina', 'lavadero'], aparte: {},
      fotos: ['recamara-9.svg', 'bano-3.svg', 'cocina-1.svg'],
      descripcion: 'Incluye todos los servicios. Cuarto con baño propio, escritorio y acceso a cocina.',
      reglas: ['Solo mujeres', 'No mascotas', 'Visitas en área común'],
      contacto: { nombre: 'Lic. Patricia', whatsapp: '529540000020' }
    },
    {
      id: 'c21', titulo: 'Cuarto amueblado cerca de la UNCOS', colonia: 'Col. Universitaria', direccion: 'Calle Enfermería #7',
      lat: 16.3548, lng: -98.0675, renta: 1100, deposito: 550, tipo: 'individual', genero: 'Mujeres', libres: 2,
      incluye: ['agua', 'internet', 'amueblado', 'lavadero'], aparte: { luz: 130 },
      fotos: ['recamara-10.svg', 'bano-2.svg'],
      descripcion: 'Cuarto con escritorio y closet, a 3 minutos caminando de la Universidad de la Costa.',
      reglas: ['Solo mujeres', 'Entrada hasta las 22:00'],
      contacto: { nombre: 'Sra. Josefina', whatsapp: '529540000021' }
    },
    {
      id: 'c22', titulo: 'Habitación compartida para estudiantes de la UNCOS', colonia: 'Col. Universitaria', direccion: 'Calle Veterinaria #12',
      lat: 16.3572, lng: -98.0702, renta: 700, deposito: 350, tipo: 'compartido', genero: 'Hombres', libres: 2,
      incluye: ['agua', 'luz', 'cocina'], aparte: { internet: 100 },
      fotos: ['recamara-11.svg', 'cocina-2.svg'],
      descripcion: 'Cuarto para 2 estudiantes con cocina compartida. Económico y junto a la universidad.',
      reglas: ['Limpieza por turnos', 'No fiestas'],
      contacto: { nombre: 'Don Rogelio', whatsapp: '529540000022' }
    },
    {
      id: 'c23', titulo: 'Cuarto con baño propio a pasos del CBTa', colonia: 'Col. Agrícola', direccion: 'Camino al CBTa #5',
      lat: 16.3302, lng: -98.0458, renta: 1250, deposito: 600, tipo: 'individual', genero: 'Mixto', libres: 1,
      incluye: ['agua', 'internet', 'bano', 'amueblado'], aparte: { luz: 140 },
      fotos: ['recamara-12.svg', 'bano-1.svg'],
      descripcion: 'Cuarto con baño propio y ventilador. A 2 minutos del CBTa.',
      reglas: ['No mascotas', 'Visitas hasta las 20:00'],
      contacto: { nombre: 'Sra. Leticia', whatsapp: '529540000023' }
    },
    {
      id: 'c24', titulo: 'Cuarto económico para bachilleres del CBTa', colonia: 'Col. Agrícola', direccion: 'Calle Maíz #18',
      lat: 16.3280, lng: -98.0430, renta: 650, deposito: 300, tipo: 'compartido', genero: 'Mixto', libres: 3,
      incluye: ['agua', 'luz'], aparte: { internet: 80 },
      fotos: ['recamara-8.svg'],
      descripcion: 'Cuarto compartido para 2, con cama y closet cada uno. Casa familiar.',
      reglas: ['Pago puntual', 'Silencio desde las 22:00'],
      contacto: { nombre: 'Familia Ramírez', whatsapp: '529540000024' }
    }
  ])
});
