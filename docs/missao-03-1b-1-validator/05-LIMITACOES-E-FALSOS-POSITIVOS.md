# 05 — Limitações e falsos positivos

## Falsos positivos evitados (com evidência)

| Situação | Risco | Decisão | Evidência |
|---|---|---|---|
| Costuras UV e arestas duras duplicam vértices | acusar duplicação/abertura em cubos e peças usinadas | solda posicional antes da topologia; duplicação só conta vértices idênticos em posição+normal+UV | testes 16 e 16b; exp2 0,01%, mcp-validation-test 0% |
| Arestas de 90° em peças mecânicas | confundir com shading fragmentado | só divisões < 20° contam como fragmentação; ≥ 20° = `HARD_EDGES` PASS | teste 16b; 65 PASS nos reais |
| Tiras abertas em peças de fabricante (CRV-4/500B) | FAIL de fragmentação por uma ilha aberta | fragmentação exige ≥ 50 ilhas minúsculas e ≥ 20%; abertura isolada é `GEOMETRY_OPEN` WARN | rodada real |
| Camera_01 (Mesh.016: 3 de 15 ilhas pequenas) | FAIL indevido | mesma regra acima | rodada real |
| Triângulos degenerados em primitivas CAD minúsculas | dezenas de FAIL ruidosos | FAIL só com ≥ 500 triângulos; WARNs repetidos agregados | rodada real |
| Normal maps em JPEG (exp3) com vetores curtos por compressão/filtragem | ~5% "inválidos" | faixa de comprimento [0,5; 1,5]; exp3 passa; preto continua 100% inválido | teste 06b |
| Imagens uniformes 1×1 usadas em cor e dados | conflito de papel | imagens uniformes isentas | código `crossImageRules` |
| ORM (oclusão + MR na mesma imagem) | conflito de papel | oclusão e MR são ambos dados | código |
| Metal 0 / roughness constante / cor sólida | "textura suspeita" | uniforme válido = PASS (`ESCOLHA_VALIDA`) | testes 08 e 09 |
| Material chamado "Aco_Inox" com valores de plástico | julgar pelo nome | sem manifesto ⇒ `MATERIAL_INTENT` NOT_VERIFIED | teste extra |
| Alfa todo opaco | reprovar | só WARN P2 | teste extra |

## Limitações conhecidas

1. **Aprovação visual não é feita.** O validador não renderiza; reflexos, iluminação e aparência final continuam
   exigindo capturas e aprovação humana.
2. **Métricas de runtime não medidas.** FPS, tempo de carga, decodificação e VRAM real são `NOT_VERIFIED`.
   Os números de memória são cálculo (RGBA8 + mipmaps), não medição.
3. **Convenção do normal map** (OpenGL × DirectX) não é determinável pelos pixels.
4. **KTX2/Basis e dados Meshopt/Draco** não são decodificados: pixels e geometria comprimidos ficam `NOT_VERIFIED`.
   Os GLBs atuais não usam compressão, então nada foi perdido nesta rodada.
5. **JPEG/WebP dependem do sharp** já instalado; sem ele, só PNG é analisado.
6. **PNG entrelaçado (Adam7)** não é suportado pelo decodificador interno (com sharp disponível, é decodificado).
7. **Intenção física depende do manifesto.** Os manifestos de valve-demo, flange-demo, exp2 e exp3 vêm das
   especificações JSON da biblioteca e da inspeção do .blend; os GLBs de fabricante não têm manifesto de materiais.
8. **Licença INTERNO** de valve-demo/flange-demo/exp3 é declaração do manifesto do validador (não catalogada) e
   precisa ser confirmada pelo responsável. Nada aqui é parecer jurídico.
9. **Colisões e funcionamento mecânico** nunca são declarados ausentes; ficam `NOT_VERIFIED`.
10. **Fragmentação vista no Blender** (ilhas não soldadas) pode não existir no GLB após exportação; o validador
    analisa o GLB, que é o que chega ao navegador.
11. **Limiares** são escolhas de engenharia documentadas (`rules/*.json`). Mudar um limiar altera vereditos;
    qualquer mudança deve vir com teste de falso positivo e de falso negativo.

## Divergências em relação à auditoria 03.1B.0

| Afirmação anterior | Achado atual | Evidência |
|---|---|---|
| Generant com 21 163 ilhas / 118 152 bordas abertas | No GLB: 1 ilha, 0 bordas abertas após solda; o problema visível é shading fragmentado (48,42%) | `SHADING_FRAGMENTATION`, métricas por primitiva no JSON |
| Problemas de tangentes no Generant | 1 tangente nula (pontual); o caso grave é a valve-demo-blender-ref (113, 5,8%) | `TANGENTS_LENGTH`, `TANGENTS_INVALID`, Khronos |
| 8 GLBs no inventário (7 únicos) | 16 arquivos / 13 únicos | `inventario-assets.json` |
