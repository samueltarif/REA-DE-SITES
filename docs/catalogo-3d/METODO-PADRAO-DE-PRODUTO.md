# Método padrão de produto do catálogo 3D

Padrão mínimo definido por Samuel Tarif em 2026-12-22 (PRM-0033, ADR-0038). Referência: Generant 4GDR-500B-V-C (M-CAT-09).
Cada produto novo deve alcançar ou superar esse nível. Este documento não autoriza iniciar nenhum produto.

## 1. Pesquisa

- Procurar o CAD oficial antes de modelar: `biblioteca-3d/modelos/fabricantes`, experimentos anteriores, `localizar_cad.py` e só então o site do fabricante.
- Conferir CAD, ficha e código de pedido, sufixo por sufixo. Contar parafusos, portas e acessórios na foto e no CAD.
- Quando divergem, o CAD manda na geometria, a foto orienta só o acabamento, e a divergência vai para a entrega e para a memória.
- Separar as medidas em `medidas.py`: documentadas, lidas do CAD, lidas do desenho em corte e estimadas.
- Sem CAD oficial, medir a foto com câmera calibrada (método da HEROSE 01331) e dizer que a forma veio de imagem.

## 2. Geometria (FreeCAD)

- Recortar o STEP oficial em peças reais, em vez de redesenhar o exterior.
- Interior por revolução a partir do desenho em corte, marcado como ilustrativo peça por peça.
- Conferir cada vedação do corte contra o desenho: em que peça fica o canal e em que parede ela encosta (erro corrigido na M-CAT-09.2).
- Conferir no B-Rep: sólidos válidos, cotas contra a ficha, interferência montado e nos extremos do curso.
- Furo com raio igual ao do CAD abre a malha: usar folga de 0,03 mm.
- Refazer trechos em que o CAD deixa anéis de centésimos de milímetro, que quebram o sombreado.
- Peça que flexiona precisa de anéis concêntricos na malha, sem `removeSplitter`.

## 3. Malha e materiais (Python e Blender)

- Malha por face do B-Rep, com normais analíticas. Foi o que eliminou o facetado das tentativas anteriores.
- Material por face: forjado e usinado separados pela regra geométrica de `malha.py`.
- UV em milímetros: usinado com u no arco e v no avanço da ferramenta; forjado desenrolado ou em caixa por triângulo.
- Latão: cor clara e pouco saturada, variação de cor discreta. Manchas fortes parecem ferrugem; luz uniforme demais parece plástico.
- Oclusão por vértice em COLOR_0, texturas procedurais próprias e plaqueta em nó independente.
- Exportar três GLBs: computador, celular e corte com hachura. Unidade em metro.

## 4. Apresentação (`experimentos-3d/laboratorio-catalogo`)

- Mesmo motor para todos; produto novo entra com `produto.json` e `arquivos.json`.
- Obrigatório: giro livre, zoom, quatro vistas, separação reversível, corte, simulação, inspeção por peça, luz clara e escura, plaqueta, comparação com CAD, foto e desenho.
- Estúdio HDR sem dominante azul e com tenda branca suave na luz clara; tone mapping neutro.
- Simulação dirigida por curvas: mola, membrana e gás seguem o mesmo movimento. Dizer que é ilustrativa.
- Nada de controles sobre o produto. Enquadramento pelos cantos de cada peça, para ocupar a tela.
- Desenho sob demanda e resolução adaptativa: a placa Intel UHD caiu a 28 FPS em alta densidade antes disso.

## 5. Validação antes de entregar

- `conferir_glb.py`: cotas, pivôs, malha fechada, colisões no curso e desvio contra o CAD oficial.
- Validador COMMERCIAL_WEB com `--strict`, com a licença real declarada no manifesto.
- Cliques reais em todos os controles, em 1440x860 e 390x844, sem erros no console.
- FPS em janela real, além do modo sem janela, que esconde a queda.
- Pranchas no mesmo ângulo da referência, olhadas uma a uma. Teste aprovado não comprova qualidade visual.
- Entrega começa pelo link. A aprovação é só de Samuel.

## Números da referência

Medidos em 2026-12-22: altura 139,75 mm; flange 80,95 mm contra 80,96 da ficha; desvio mediano de 0,002 mm e p99 de 0,17 mm; 0 cruzamentos em 9 posições; 55 a 60 FPS em janela real; abertura em 1 a 3,5 s; 7,1 MB no computador e 3,8 MB no celular.

## Ressalvas que continuam valendo no Generant

- Geometria derivada de CAD SOMENTE_ESTUDO: não publicar sem autorização da Generant (ERR-0100).
- Foto da pasta 09 não corresponde à variante; confirmar a manopla com o fornecedor (ERR-0099).
- Interior ilustrativo e tampões estimados: não servem para fabricação, instalação ou segurança.
- Altura do CAD é uma posição de regulagem; a ficha dá só o máximo de 147,64 mm.
- A porca de trava encosta 9 mm³ na rosca do parafuso no fim do curso da simulação. É só visual.
- Avisos do validador em aberto: geometria sem compressão, tangentes geradas na hora e UV degenerada em quatro peças.
- Escala em metro no Generant e 0,0045 na HEROSE 01331 (ERR-0096).

## Versões congeladas do Generant

- `generant-4gdr-500b-congelado.sha256`: primeira versão aprovada (APR-0056).
- `generant-4gdr-500b-refinado-congelado.sha256`: versão refinada aprovada (APR-0058). O laboratório usa essa versão com a guia do obturador corrigida (M-CAT-09.2), que aguarda avaliação; a lista de hashes só muda depois da aprovação.

Conferir com `sha256sum -c` dentro da pasta de cada modelo. Em 22/12/2026 (M-PORT-01), quatro scripts da primeira versão
(`conferir_glb`, `gerar_cad`, `montar_glbs`, `pecas`) trocaram só a linha do caminho fixo, e a lista foi refeita. GLBs, STEP,
FCStd e .blend continuam com os hashes originais.
