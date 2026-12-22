"""Medidas da 4GDR-500B-V-C. Eixo Z para cima, X = entrada (-) para saida (+), origem no eixo do CAD oficial. Milimetros."""
IN = 25.4
# Ficha Generant SA.SL.GDR001.K.6195 (desenho GDR-500) e codigo de pedido
DOC = {"diametroFlange": 3.1875 * IN, "larguraCorpo": 2.75 * IN, "eixoBocasAoFundo": 1.28125 * IN, "alturaMaxima": 5.8125 * IN,
       "eixoBocasAoRessalto": 2.0 * IN, "bocas": "1/2 NPT", "portasAuxiliares": "1/4 NPT", "vedacao": "V: fluoroelastomero GLT",
       "faixaSaidaPsig": [125, 225], "tampoesFornecidos": 2}
# Lidas do STEP oficial 4GDR-500B (planos e cilindros)
CAD = {"fundo": -48.41, "tampaTopo": -39.32, "tampaRaio": 18.99, "eixoBocas": -15.87, "flangeBaseZ": -3.58, "diafragmaBase": 3.56, "diafragmaTopo": 4.83,
       "flangeTopo": 12.75, "cabecaTopo": 17.58, "cabecaRaio": 3.97, "furoRaio": 2.41, "circuloParafusos": 35.7, "camaraTopo": 58.8,
       "bocalTopo": 62.1, "bocalRaio": 11.11, "porcaTopo": 67.87, "cuboBase": 75.46, "barraZ": 80.1, "barraRaio": 3.02, "topo": 91.34}
# Lidas do desenho em corte da ficha (3,15 px/mm): internos ILUSTRATIVOS
CORTE = {"molaRaio": 12.0, "molaFio": 2.4, "molaBase": 8.0, "molaTopo": 45.5, "molaVoltas": 3.6, "pratoSupRaio": 15.0, "pratoInfRaio": 19.5,
         "insertoRaio": 7.5, "pontaParafuso": 49.7, "buchaRaio": 5.4, "hasteRaio": 1.7, "hasteCabeca": 6.3, "camaraSaidaRaio": 8.3,
         "sedeRaio": 6.5, "sedeBase": -25.0, "sedeTopo": -22.5, "obturadorRaio": 9.3, "roscaTampaRaio": 17.0, "tuboSensorX": 12.7}
# Sem fonte: escolhidas para a peca funcionar e parecer real
EST = {"folga": 0.05, "cursoObturador": 1.6, "descidaParafuso": 5.0, "passoParafuso": 1.27, "furoRespiroRaio": 0.9, "tampaoRaio": 6.45}
