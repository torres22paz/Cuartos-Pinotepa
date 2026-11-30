:- encoding(utf8).
% =====================================================================
% hechos.pl — GENERADO por herramientas/generar_hechos.js. No editar a mano.
% 24 cuartos · 5 escuelas
% =====================================================================

% escuela(Id, Siglas, Nombre).
escuela(itp, 'TecNM ITP', 'Instituto Tecnológico de Pinotepa').
escuela(reu, 'REU', 'Instituto de Estudios Superiores REU').
escuela(uncos, 'UNCOS', 'Universidad de la Costa').
escuela(cobao, 'COBAO', 'Colegio de Bachilleres de Oaxaca (plantel Pinotepa)').
escuela(cbta, 'CBTa', 'Centro de Bachillerato Tecnológico Agropecuario').

% cuarto(Id, Titulo, Tipo, Renta).
cuarto(c01, 'Cuarto amueblado a 5 min del Tec', individual, 1200).
cuarto(c02, 'Habitación compartida económica', compartido, 750).
cuarto(c03, 'Cuarto con baño propio, todo incluido', individual, 1900).
cuarto(c04, 'Cuarto sencillo cerca del COBAO', individual, 900).
cuarto(c05, 'Departamento pequeño con cocina', individual, 2400).
cuarto(c06, 'Cuarto compartido económico en Barrio Chico', compartido, 650).
cuarto(c07, 'Cuarto amplio con ventilador y escritorio', individual, 1100).
cuarto(c08, 'Cuarto económico a las afueras', individual, 600).
cuarto(c09, 'Casa de asistencia con comida', compartido, 2800).
cuarto(c10, 'Cuarto con baño propio cerca del Tec', individual, 1500).
cuarto(c11, 'Cuarto a una cuadra de la REU', individual, 1300).
cuarto(c12, 'Habitación compartida para universitarias', compartido, 800).
cuarto(c13, 'Cuarto con escritorio frente al Tec', individual, 1000).
cuarto(c14, 'Cuarto económico compartido cerca del Tec', compartido, 600).
cuarto(c15, 'Cuarto con baño y lavadero en Barrio Chico', individual, 1400).
cuarto(c16, 'Cuarto amueblado junto al COBAO', individual, 950).
cuarto(c17, 'Departamento compartido para 3 estudiantes', compartido, 1100).
cuarto(c18, 'Cuarto grande con cocineta', individual, 1700).
cuarto(c19, 'Cuarto sencillo cerca del mercado', individual, 850).
cuarto(c20, 'Cuarto todo incluido para estudiantes de la REU', individual, 2000).
cuarto(c21, 'Cuarto amueblado cerca de la UNCOS', individual, 1100).
cuarto(c22, 'Habitación compartida para estudiantes de la UNCOS', compartido, 700).
cuarto(c23, 'Cuarto con baño propio a pasos del CBTa', individual, 1250).
cuarto(c24, 'Cuarto económico para bachilleres del CBTa', compartido, 650).

% incluye(Cuarto, Servicio).  Servicios que vienen en la renta
incluye(c01, agua).
incluye(c01, internet).
incluye(c01, amueblado).
incluye(c01, lavadero).
incluye(c02, agua).
incluye(c02, luz).
incluye(c02, cocina).
incluye(c03, agua).
incluye(c03, luz).
incluye(c03, internet).
incluye(c03, gas).
incluye(c03, bano).
incluye(c03, amueblado).
incluye(c03, lavadero).
incluye(c04, agua).
incluye(c05, agua).
incluye(c05, internet).
incluye(c05, bano).
incluye(c05, cocina).
incluye(c05, amueblado).
incluye(c06, agua).
incluye(c06, luz).
incluye(c06, lavadero).
incluye(c07, agua).
incluye(c07, internet).
incluye(c07, amueblado).
incluye(c08, agua).
incluye(c09, agua).
incluye(c09, luz).
incluye(c09, internet).
incluye(c09, gas).
incluye(c09, amueblado).
incluye(c09, cocina).
incluye(c09, lavadero).
incluye(c10, agua).
incluye(c10, internet).
incluye(c10, bano).
incluye(c10, amueblado).
incluye(c11, agua).
incluye(c11, luz).
incluye(c11, internet).
incluye(c11, amueblado).
incluye(c12, agua).
incluye(c12, luz).
incluye(c12, cocina).
incluye(c12, lavadero).
incluye(c13, agua).
incluye(c13, internet).
incluye(c13, amueblado).
incluye(c14, agua).
incluye(c14, luz).
incluye(c15, agua).
incluye(c15, internet).
incluye(c15, bano).
incluye(c15, lavadero).
incluye(c16, agua).
incluye(c16, luz).
incluye(c16, amueblado).
incluye(c17, agua).
incluye(c17, internet).
incluye(c17, cocina).
incluye(c17, lavadero).
incluye(c17, amueblado).
incluye(c18, agua).
incluye(c18, internet).
incluye(c18, cocina).
incluye(c18, bano).
incluye(c18, amueblado).
incluye(c19, agua).
incluye(c20, agua).
incluye(c20, luz).
incluye(c20, internet).
incluye(c20, gas).
incluye(c20, bano).
incluye(c20, amueblado).
incluye(c20, cocina).
incluye(c20, lavadero).
incluye(c21, agua).
incluye(c21, internet).
incluye(c21, amueblado).
incluye(c21, lavadero).
incluye(c22, agua).
incluye(c22, luz).
incluye(c22, cocina).
incluye(c23, agua).
incluye(c23, internet).
incluye(c23, bano).
incluye(c23, amueblado).
incluye(c24, agua).
incluye(c24, luz).

% extras(Cuarto, Monto).  Suma de servicios que se pagan aparte
extras(c01, 150).
extras(c02, 100).
extras(c03, 0).
extras(c04, 240).
extras(c05, 350).
extras(c06, 80).
extras(c07, 150).
extras(c08, 100).
extras(c09, 0).
extras(c10, 150).
extras(c11, 0).
extras(c12, 100).
extras(c13, 130).
extras(c14, 80).
extras(c15, 150).
extras(c16, 100).
extras(c17, 200).
extras(c18, 180).
extras(c19, 220).
extras(c20, 0).
extras(c21, 130).
extras(c22, 100).
extras(c23, 140).
extras(c24, 80).

% distancia(Cuarto, Escuela, Km).  Aproximada por calle
distancia(c01, itp, 0.44).
distancia(c01, reu, 2.02).
distancia(c01, uncos, 3.17).
distancia(c01, cobao, 1.88).
distancia(c01, cbta, 2.56).
distancia(c02, itp, 1.26).
distancia(c02, reu, 1.23).
distancia(c02, uncos, 2.83).
distancia(c02, cobao, 1.25).
distancia(c02, cbta, 2.41).
distancia(c03, itp, 1.9).
distancia(c03, reu, 0.57).
distancia(c03, uncos, 2.9).
distancia(c03, cobao, 1.16).
distancia(c03, cbta, 2.3).
distancia(c04, itp, 2.07).
distancia(c04, reu, 1.52).
distancia(c04, uncos, 1.71).
distancia(c04, cobao, 0.25).
distancia(c04, cbta, 3.47).
distancia(c05, itp, 2.84).
distancia(c05, reu, 0.49).
distancia(c05, uncos, 3.51).
distancia(c05, cobao, 1.83).
distancia(c05, cbta, 2.2).
distancia(c06, itp, 2.19).
distancia(c06, reu, 0.92).
distancia(c06, uncos, 3.82).
distancia(c06, cobao, 2.07).
distancia(c06, cbta, 1.42).
distancia(c07, itp, 2.83).
distancia(c07, reu, 1.27).
distancia(c07, uncos, 1.94).
distancia(c07, cobao, 0.65).
distancia(c07, cbta, 3.56).
distancia(c08, itp, 3.99).
distancia(c08, reu, 3.56).
distancia(c08, uncos, 0.59).
distancia(c08, cobao, 2.26).
distancia(c08, cbta, 5.71).
distancia(c09, itp, 1.82).
distancia(c09, reu, 0.78).
distancia(c09, uncos, 2.6).
distancia(c09, cobao, 0.87).
distancia(c09, cbta, 2.58).
distancia(c10, itp, 0.27).
distancia(c10, reu, 2.73).
distancia(c10, uncos, 3.53).
distancia(c10, cobao, 2.49).
distancia(c10, cbta, 2.94).
distancia(c11, itp, 2.43).
distancia(c11, reu, 0.18).
distancia(c11, uncos, 2.92).
distancia(c11, cobao, 1.2).
distancia(c11, cbta, 2.48).
distancia(c12, itp, 2.17).
distancia(c12, reu, 0.3).
distancia(c12, uncos, 2.94).
distancia(c12, cobao, 1.19).
distancia(c12, cbta, 2.33).
distancia(c13, itp, 0.2).
distancia(c13, reu, 2.26).
distancia(c13, uncos, 3.32).
distancia(c13, cobao, 2.1).
distancia(c13, cbta, 2.63).
distancia(c14, itp, 0.36).
distancia(c14, reu, 2.46).
distancia(c14, uncos, 3.71).
distancia(c14, cobao, 2.46).
distancia(c14, cbta, 2.48).
distancia(c15, itp, 2.37).
distancia(c15, reu, 0.76).
distancia(c15, uncos, 3.77).
distancia(c15, cobao, 2.02).
distancia(c15, cbta, 1.56).
distancia(c16, itp, 2.38).
distancia(c16, reu, 1.34).
distancia(c16, uncos, 1.76).
distancia(c16, cobao, 0.14).
distancia(c16, cbta, 3.47).
distancia(c17, itp, 1.65).
distancia(c17, reu, 0.82).
distancia(c17, uncos, 2.86).
distancia(c17, cobao, 1.15).
distancia(c17, cbta, 2.31).
distancia(c18, itp, 0.8).
distancia(c18, reu, 1.65).
distancia(c18, uncos, 3.11).
distancia(c18, cobao, 1.66).
distancia(c18, cbta, 2.35).
distancia(c19, itp, 1.19).
distancia(c19, reu, 1.48).
distancia(c19, uncos, 2.53).
distancia(c19, cobao, 1.09).
distancia(c19, cbta, 2.77).
distancia(c20, itp, 2.78).
distancia(c20, reu, 0.33).
distancia(c20, uncos, 3.14).
distancia(c20, cobao, 1.49).
distancia(c20, cbta, 2.51).
distancia(c21, itp, 3.19).
distancia(c21, reu, 2.83).
distancia(c21, uncos, 0.27).
distancia(c21, cobao, 1.48).
distancia(c21, cbta, 4.91).
distancia(c22, itp, 3.6).
distancia(c22, reu, 3.33).
distancia(c22, uncos, 0.24).
distancia(c22, cobao, 1.99).
distancia(c22, cbta, 5.42).
distancia(c23, itp, 2.56).
distancia(c23, reu, 2.1).
distancia(c23, uncos, 4.93).
distancia(c23, cobao, 3.2).
distancia(c23, cbta, 0.25).
distancia(c24, itp, 3).
distancia(c24, reu, 2.54).
distancia(c24, uncos, 5.42).
distancia(c24, cobao, 3.69).
distancia(c24, cbta, 0.25).

% minutos(Cuarto, Escuela, Min).  Caminando
minutos(c01, itp, 6).
minutos(c01, reu, 27).
minutos(c01, uncos, 42).
minutos(c01, cobao, 25).
minutos(c01, cbta, 34).
minutos(c02, itp, 17).
minutos(c02, reu, 16).
minutos(c02, uncos, 38).
minutos(c02, cobao, 17).
minutos(c02, cbta, 32).
minutos(c03, itp, 25).
minutos(c03, reu, 8).
minutos(c03, uncos, 39).
minutos(c03, cobao, 15).
minutos(c03, cbta, 31).
minutos(c04, itp, 28).
minutos(c04, reu, 20).
minutos(c04, uncos, 23).
minutos(c04, cobao, 3).
minutos(c04, cbta, 46).
minutos(c05, itp, 38).
minutos(c05, reu, 6).
minutos(c05, uncos, 47).
minutos(c05, cobao, 24).
minutos(c05, cbta, 29).
minutos(c06, itp, 29).
minutos(c06, reu, 12).
minutos(c06, uncos, 51).
minutos(c06, cobao, 28).
minutos(c06, cbta, 19).
minutos(c07, itp, 38).
minutos(c07, reu, 17).
minutos(c07, uncos, 26).
minutos(c07, cobao, 9).
minutos(c07, cbta, 47).
minutos(c08, itp, 53).
minutos(c08, reu, 47).
minutos(c08, uncos, 8).
minutos(c08, cobao, 30).
minutos(c08, cbta, 76).
minutos(c09, itp, 24).
minutos(c09, reu, 10).
minutos(c09, uncos, 35).
minutos(c09, cobao, 12).
minutos(c09, cbta, 34).
minutos(c10, itp, 4).
minutos(c10, reu, 36).
minutos(c10, uncos, 47).
minutos(c10, cobao, 33).
minutos(c10, cbta, 39).
minutos(c11, itp, 32).
minutos(c11, reu, 2).
minutos(c11, uncos, 39).
minutos(c11, cobao, 16).
minutos(c11, cbta, 33).
minutos(c12, itp, 29).
minutos(c12, reu, 4).
minutos(c12, uncos, 39).
minutos(c12, cobao, 16).
minutos(c12, cbta, 31).
minutos(c13, itp, 3).
minutos(c13, reu, 30).
minutos(c13, uncos, 44).
minutos(c13, cobao, 28).
minutos(c13, cbta, 35).
minutos(c14, itp, 5).
minutos(c14, reu, 33).
minutos(c14, uncos, 49).
minutos(c14, cobao, 33).
minutos(c14, cbta, 33).
minutos(c15, itp, 32).
minutos(c15, reu, 10).
minutos(c15, uncos, 50).
minutos(c15, cobao, 27).
minutos(c15, cbta, 21).
minutos(c16, itp, 32).
minutos(c16, reu, 18).
minutos(c16, uncos, 24).
minutos(c16, cobao, 2).
minutos(c16, cbta, 46).
minutos(c17, itp, 22).
minutos(c17, reu, 11).
minutos(c17, uncos, 38).
minutos(c17, cobao, 15).
minutos(c17, cbta, 31).
minutos(c18, itp, 11).
minutos(c18, reu, 22).
minutos(c18, uncos, 41).
minutos(c18, cobao, 22).
minutos(c18, cbta, 31).
minutos(c19, itp, 16).
minutos(c19, reu, 20).
minutos(c19, uncos, 34).
minutos(c19, cobao, 15).
minutos(c19, cbta, 37).
minutos(c20, itp, 37).
minutos(c20, reu, 4).
minutos(c20, uncos, 42).
minutos(c20, cobao, 20).
minutos(c20, cbta, 33).
minutos(c21, itp, 43).
minutos(c21, reu, 38).
minutos(c21, uncos, 4).
minutos(c21, cobao, 20).
minutos(c21, cbta, 65).
minutos(c22, itp, 48).
minutos(c22, reu, 44).
minutos(c22, uncos, 3).
minutos(c22, cobao, 27).
minutos(c22, cbta, 72).
minutos(c23, itp, 34).
minutos(c23, reu, 28).
minutos(c23, uncos, 66).
minutos(c23, cobao, 43).
minutos(c23, cbta, 3).
minutos(c24, itp, 40).
minutos(c24, reu, 34).
minutos(c24, uncos, 72).
minutos(c24, cobao, 49).
minutos(c24, cbta, 3).

% costo_real(Cuarto, Escuela, Pesos).  Renta + extras + transporte
costo_real(c01, itp, 1350).
costo_real(c01, reu, 1950).
costo_real(c01, uncos, 1950).
costo_real(c01, cobao, 1950).
costo_real(c01, cbta, 1950).
costo_real(c02, itp, 850).
costo_real(c02, reu, 850).
costo_real(c02, uncos, 1450).
costo_real(c02, cobao, 850).
costo_real(c02, cbta, 1450).
costo_real(c03, itp, 2500).
costo_real(c03, reu, 1900).
costo_real(c03, uncos, 2500).
costo_real(c03, cobao, 1900).
costo_real(c03, cbta, 2500).
costo_real(c04, itp, 1740).
costo_real(c04, reu, 1740).
costo_real(c04, uncos, 1740).
costo_real(c04, cobao, 1140).
costo_real(c04, cbta, 1740).
costo_real(c05, itp, 3350).
costo_real(c05, reu, 2750).
costo_real(c05, uncos, 3350).
costo_real(c05, cobao, 3350).
costo_real(c05, cbta, 3350).
costo_real(c06, itp, 1330).
costo_real(c06, reu, 730).
costo_real(c06, uncos, 1330).
costo_real(c06, cobao, 1330).
costo_real(c06, cbta, 730).
costo_real(c07, itp, 1850).
costo_real(c07, reu, 1250).
costo_real(c07, uncos, 1850).
costo_real(c07, cobao, 1250).
costo_real(c07, cbta, 1850).
costo_real(c08, itp, 1300).
costo_real(c08, reu, 1300).
costo_real(c08, uncos, 700).
costo_real(c08, cobao, 1300).
costo_real(c08, cbta, 1300).
costo_real(c09, itp, 3400).
costo_real(c09, reu, 2800).
costo_real(c09, uncos, 3400).
costo_real(c09, cobao, 2800).
costo_real(c09, cbta, 3400).
costo_real(c10, itp, 1650).
costo_real(c10, reu, 2250).
costo_real(c10, uncos, 2250).
costo_real(c10, cobao, 2250).
costo_real(c10, cbta, 2250).
costo_real(c11, itp, 1900).
costo_real(c11, reu, 1300).
costo_real(c11, uncos, 1900).
costo_real(c11, cobao, 1300).
costo_real(c11, cbta, 1900).
costo_real(c12, itp, 1500).
costo_real(c12, reu, 900).
costo_real(c12, uncos, 1500).
costo_real(c12, cobao, 900).
costo_real(c12, cbta, 1500).
costo_real(c13, itp, 1130).
costo_real(c13, reu, 1730).
costo_real(c13, uncos, 1730).
costo_real(c13, cobao, 1730).
costo_real(c13, cbta, 1730).
costo_real(c14, itp, 680).
costo_real(c14, reu, 1280).
costo_real(c14, uncos, 1280).
costo_real(c14, cobao, 1280).
costo_real(c14, cbta, 1280).
costo_real(c15, itp, 2150).
costo_real(c15, reu, 1550).
costo_real(c15, uncos, 2150).
costo_real(c15, cobao, 2150).
costo_real(c15, cbta, 2150).
costo_real(c16, itp, 1650).
costo_real(c16, reu, 1050).
costo_real(c16, uncos, 1650).
costo_real(c16, cobao, 1050).
costo_real(c16, cbta, 1650).
costo_real(c17, itp, 1900).
costo_real(c17, reu, 1300).
costo_real(c17, uncos, 1900).
costo_real(c17, cobao, 1300).
costo_real(c17, cbta, 1900).
costo_real(c18, itp, 1880).
costo_real(c18, reu, 2480).
costo_real(c18, uncos, 2480).
costo_real(c18, cobao, 2480).
costo_real(c18, cbta, 2480).
costo_real(c19, itp, 1070).
costo_real(c19, reu, 1070).
costo_real(c19, uncos, 1670).
costo_real(c19, cobao, 1070).
costo_real(c19, cbta, 1670).
costo_real(c20, itp, 2600).
costo_real(c20, reu, 2000).
costo_real(c20, uncos, 2600).
costo_real(c20, cobao, 2000).
costo_real(c20, cbta, 2600).
costo_real(c21, itp, 1830).
costo_real(c21, reu, 1830).
costo_real(c21, uncos, 1230).
costo_real(c21, cobao, 1230).
costo_real(c21, cbta, 1830).
costo_real(c22, itp, 1400).
costo_real(c22, reu, 1400).
costo_real(c22, uncos, 800).
costo_real(c22, cobao, 1400).
costo_real(c22, cbta, 1400).
costo_real(c23, itp, 1990).
costo_real(c23, reu, 1990).
costo_real(c23, uncos, 1990).
costo_real(c23, cobao, 1990).
costo_real(c23, cbta, 1390).
costo_real(c24, itp, 1330).
costo_real(c24, reu, 1330).
costo_real(c24, uncos, 1330).
costo_real(c24, cobao, 1330).
costo_real(c24, cbta, 730).
