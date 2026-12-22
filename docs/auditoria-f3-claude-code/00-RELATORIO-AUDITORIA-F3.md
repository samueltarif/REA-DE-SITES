# Auditoria independente F3.1 a F3.4 — Claude Code

**Projeto:** REA SITES — Premium 3D Studio · **Responsável:** Samuel Tarif · **Auditor:** Claude Code
**Data:** 2026-12-18 · **Escopo:** somente auditoria (nada no motor, GLBs, Blender, dependências ou validador foi alterado)
**Registro na memória:** WRK-0016, checkpoints CKP-0053 em diante, erros ERR-0066 em diante, validação VAL-0009.
**Evidências:** `capturas/`, `medicoes/`, `validator/`, `logs/`, `scripts/` e `galeria.html` nesta pasta.

Ambiente de medição: notebook do Samuel, GPU física `ANGLE Intel UHD Graphics (0x8A56) D3D11`, Chromium headless via Playwright,
`next build` + `next start` na porta 3140. Os viewports 390×844 e 360×800 são **emulação** sobre essa mesma GPU de notebook:
nenhum número aqui vale para aparelho celular físico (ERR-0042 continua aberto).

---

## 1. Resumo executivo

A base técnica da F3.4 é sólida: build, typecheck, limite de linhas e testes passam; os três GLBs passam no asset-validator
com 0 FAIL (resultado reproduzido de forma independente); a animação de 8 etapas é uma função pura do progresso `t` e voltou
**exatamente** à pose original em 10 ciclos de ida e volta, inclusive com trocas de qualidade, iluminação e tamanho de janela.

Mas a demonstração, que é a entrega principal da F3.4, **não é vista pelo usuário** nos enquadramentos padrão:

1. **A câmera inicial olha para o chão (P0).** O `CameraRig` do laboratório encerra a transição no primeiro quadro, antes de
   mover o alvo da órbita para a altura do produto. O alvo fica em y≈0,19 em vez de 0,72. Resultado: tampa e topo do frasco
   cortados em 1920×1080, 1440×900, 1366×768 e 768×1024, em repouso. A própria captura `vp-1440x900.png` da F3.4 mostra a tampa
   cortada, embora o relatório declare "tampa livre".
2. **Durante a demonstração, abertura da tampa, saída das gomas e suspensão acontecem fora do quadro** em 100% dos quadros
   amostrados, no desktop e no celular emulado (o enquadramento não considera a altura que as gomas atingem, y até 2,23).
3. **As gomas atravessam a tampa (P1):** o ponto de saída do gargalo (y=1,56) fica dentro do volume da tampa erguida
   (1,505 a 1,854). As 14 gomas animadas ficam dentro da tampa entre 32% e 40% e entre 70% e 80% do ciclo.
4. **A inclinação do frasco inclina também o piso de água de 12,4 m (P1):** `Produto_S_Tarif_Root` contém `Grupo_Agua_3D`;
   a amplitude vertical do piso vai de 0,012 para 2,606 unidades. O comentário do código diz o contrário.

**Recomendação:** não aprovar a F3.4 como está; aprovar **com ressalvas após uma correção curta** (estimativa: meio dia de
trabalho do Antigravity) dos itens P0/P1 listados na seção 18. A F3.5 não deve começar antes disso, porque líquidos e
partículas dependem do mesmo enquadramento e da mesma hierarquia de animação.

## 2. Estado real do projeto

| Item | Estado verificado |
|---|---|
| Missões | M-F3.1, M-F3.1A, M-F3.2 aprovadas (com ressalvas) por Samuel; M-F3.3 aprovada com ressalvas (APR-0023) mas o registro ainda diz `AGUARDANDO_REVISAO_HUMANA`; M-F3.4 concluída tecnicamente, revisão humana pendente; F3.5 não iniciada (confirmado). |
| Autorizações | APR-0018, APR-0022 e APR-0024 existem com evidência PRM rastreável. Não encontrei aprovação inventada. |
| Código | `premium-react-engine/src/app/lab/vitaminas` e `src/components/lab-vitaminas` (12 arquivos, todos ≤ 166 linhas). |
| Git | Último commit `34a0f04` (F1). **Todo o trabalho F3.3/F3.4 está sem commit** (rota, 11 componentes, 3 GLBs, 10 texturas, 3 HDRIs) e não está em nenhum backup. |
| Memória | `validate`: 0 FAIL, 26 WARN. Backup 17/12 17:02 íntegro (`verify` ok, `restore-test` com hash igual). |

## 3. Resultados confirmados (reexecutados por mim)

- `check:lines` PASS (71 arquivos de lógica ≤ 200), `typecheck` PASS, `test:unit` 7/7, `next build` PASS (`/lab/vitaminas` 376 kB First Load JS).
- asset-validator, 6 execuções (`validator/`): Master/DEVELOPMENT, Desktop/COMMERCIAL_WEB e DESKTOP_PREMIUM, Mobile/COMMERCIAL_WEB
  e MOBILE_BALANCED → todas `APROVADO_COM_RESSALVAS`, exit 0, 0 FAIL. Com `--strict`, exit 1 (avisos P2/P3), como esperado.
  Os GLBs servidos são byte a byte iguais aos de `experimentos-3d/f3-4-organicos/glb` (SHA-256 em `logs/`).
- Hierarquia e pivôs preservados: `Produto_S_Tarif_Root › Pivot_Frasco_Vidro › {Pivot_Tampa_Rosca (y 1,044), Pivot_Rotulo (y 0,545), Grupo_Gomas_Internas}`, idêntica ao mestre Blender.
- Demonstração: 10 ciclos ida (Reiniciar) e volta (Inverter) em 1440×900 e 390×844 → desvio máximo 0 em posição e rotação
  nos 106 nós (73 no Mobile). Não há acúmulo de erro de transformação.
- pt-BR e assinatura: `lang="pt-BR"`, rodapé "Design e desenvolvimento por S. Tarif" visível em todas as 6 resoluções; nenhum
  fundo fotográfico retangular; 0 erros de console em todas as execuções.
- Licenças: HDRIs Poly Haven CC0, Metal032 AmbientCG CC0, texturas orgânicas geradas por script próprio. Coerente com o manifesto.

## 4. Declarado pelo Antigravity e não comprovado (ou contrariado)

| Declaração | O que encontrei |
|---|---|
| "Aproximação das câmeras mantendo tampa livre" (F3.4, ponto 07) | Contrariado pela própria captura `missao-f3-4-organicos/capturas/vp-1440x900.png` e pelas minhas medições (tampa em NDC 1,35 > 1). |
| "Gomas só saem pelo gargalo depois da tampa aberta" | A ordem está certa, mas a trajetória passa por dentro da tampa erguida (14/14 gomas). |
| "Inclinação… enquanto a água fica no chão" (comentário no código) | Falso: a água é filha do nó inclinado. |
| "8 etapas GSAP" (rótulo na interface) | GSAP não é usado no laboratório; a animação é manual em `useFrame`. |
| Desempenho "48/37/58/54/60 FPS" | Leituras únicas do HUD; 1920×1080 aparecia mais rápido que 1440×900. Medição contínua abaixo (seção 7). |
| "Sem interpenetrações" das gomas (F3.2) | Estimativa geométrica conservadora indica 139 pares de gomas sobrepostas (até 7,8 cm) e 3 a 5 gomas atravessando a parede do vidro. É estimativa (esfera interna), não prova visual. |
| "10 pontos dos testes humanos corrigidos" (VAL-0008, ERR-0065 CORRIGIDO) | Corrigidos parcialmente; o ponto 07 (enquadramento) não, e ERR-0062 a 0065 estão sem teste preventivo. |
| Mobile com "46 gomas" (config) | O GLB Mobile tem 43 gomas. |

## 5. Problemas visuais (os 10 pontos de Samuel)

| # | Ponto | Veredito | Causa raiz | Evidência |
|---|---|---|---|---|
| 01 | Tampa cortada na animação | **Confirmado, P0** | Alvo da câmera não chega à altura do produto (`VitaminasCameraRig.tsx:33-46`, encerra pela distância da posição apenas) + presets não reservam a altura da tampa erguida (y 1,85) e das gomas (y 2,23) | `capturas/demo-1440x900-*.png`, `medicoes/demo-*.json` |
| 02 | Frasco cortado em certos enquadramentos | **Confirmado, P0** | Mesma causa; depende do histórico: após Frontal→Completa o alvo converge para 0,72 e a tampa aparece (`capturas/camera-apos-frontal-completa-1440.png`) | `medicoes/camera-repouso.json`, `reset-camera-rede.json` |
| 03 | Vidro quase invisível | Confirmado, P1 | Vidro branco, transmissão 0,96, rugosidade 0,015, sem tingimento nem borda de Fresnel, sobre fundo lavanda claro | `capturas/prancha-iluminacoes-1440.png` |
| 04 | Reflexos excessivos nas gomas | Confirmado, P2 | Borda de Fresnel somada **depois** do tone mapping (`vitaminasOrganicTextures.ts:46-52`, em `dithering_fragment`) + clearcoat 0,22 a 0,38 | mesma prancha |
| 05 | Produto parece flutuar | Confirmado, P1 | `ContactShadows` desligado durante a demo (`VitaminasScene.tsx:63`) e assado uma vez (`frames={1}`), não acompanha giro/explosão; sombra direcional fraca no fundo claro | `capturas/demo-1440x900-050.png` |
| 06 | Água invisível no fundo claro | Confirmado, P1 | A "água" é um disco de 12,4 m no chão com transmissão 0,94 e cor quase branca; só aparece no Violeta. Objetos transmissivos não se veem um através do outro no Three.js (água atrás do vidro some) | `prancha-iluminacoes-1440.png` |
| 07 | Sombras inconsistentes | Confirmado, P2 | Três fontes misturadas (shadowMaterial, ContactShadows estático, luz direcional) + ponto especular isolado no piso; no Econômico as sombras somem | capturas `vis-*` |
| 08 | Legibilidade do rótulo | Parcial, P3 | Legível de frente em todas as resoluções; em 390×844 o rótulo fica pequeno (≈ 90 px) e o título da página sobrepõe a tampa | `vis-390x844-padrao.png` |
| 09 | Componentes sobrepostos | Confirmado, P2 | Gomas dentro da tampa (demo); estimativa de gomas sobrepostas entre si e na parede (seção 9); no celular o título "Vitaminas em Gomas" cobre a tampa | `medicoes/interpenetracoes-gomas.json` |
| 10 | Controles no celular | Confirmado, P1 | Painel aberto ocupa 608 de 844 px e cobre o produto inteiro; 26 de 31 botões com menos de 44 px (mínimo 16 px); últimos botões ficam atrás do rodapé e exigem rolagem | `vis-390x844-painel-aberto.png`, `visual.json` |

Outros achados visuais: frutas cortadas nas laterais em 390/360 e 768×1024 (NDC lateral 1,11 a 1,5); faixa de horizonte
visível entre névoa e fundo no Porcelana; no preset Celular a câmera (4,65) fica além do início da névoa (4,2), lavando o produto.

## 6. Problemas nas animações

| Achado | Severidade | Evidência |
|---|---|---|
| Etapas 01, 03, 04 e 06 fora do quadro (100% dos 322 quadros amostrados com corte superior em 1440×900; 434 em 390×844) | P0 | `demo-1440x900.json` (`framesCutTop`) |
| Gomas atravessam a tampa: `neckTarget` y=1,56 dentro da tampa erguida | P1 | `vitaminasDemoTimeline.ts:124`, estágios 32/40/70/80% |
| Inclinação aplicada ao nó raiz move o piso de água (0,012 → 2,606 de amplitude) e as frutas | P1 | `vitaminasDemoTimeline.ts:105-110` |
| Controle manual durante demo pausada deixa o frasco inclinado (−0,14 rad), frutas deslocadas (0,41) e rotações residuais; só "Redefinir" (painel fechado) ou "Reiniciar" recuperam. O "Redefinir" dentro do painel só reposiciona a câmera | P1 | `capturas/interferencia-*.png`, `reset-camera-rede.json` |
| "Reproduzir" depois do fim não faz nada (fica em 100%) | P2 | `demo-*.json` `replayAfterEnd` |
| Indicador para em 1% ou 99% (relata só variações > 1,5%) | P3 | ciclos `labelEndFwd/Rev` |
| Rótulos das etapas não batem com as janelas reais (ex.: "03 gomas saem" em 28–42%, movimento começa em 20%) | P3 | `vitaminasDemoTimeline.ts:71-82` vs 112-116 |
| Trocar o modelo durante a demo reinicia ou mantém o progresso de forma inconsistente (desktop 75%, celular 0%) | P3 | `switchModelMidDemo` |
| Movimento: curvas `smoothstep` lineares no espaço (gomas vão em linha reta da posição até o gargalo); sem colisão, sem atraso entre gomas, giro de 3,2 voltas da tampa em 16% do ciclo | P2 (artístico) | código |

**Prontidão para GSAP ScrollTrigger:** boa na essência. `applyCinematicDemoFrame(refs, t)` é absoluta a partir da pose base,
então ligar `t` ao progresso do ScrollTrigger em ambos os sentidos é direto, e os 10 ciclos provam que não há deriva.
Falta: um único "compositor de pose" (hoje a demo e os controles manuais escrevem nos mesmos nós), separar o "respirar"
dependente de tempo e tirar do código os nomes de nós e coordenadas do produto (ver seção 11).

## 7. Desempenho real (GPU física Intel UHD, headless, ritmo de 60 Hz)

Média de FPS / p95 do tempo de quadro / pior quadro, janelas de 7,5 a 8 s. Execução "a frio" = navegador e perfil novos.

| Viewport | Carga a frio / a quente | Ocioso a quente | Demonstração a quente | 1º 4 s a frio (pior quadro) | Voltar para Lavanda (pior quadro) | Trocar p/ Master (pior quadro) |
|---|---|---|---|---|---|---|
| 1920×1080 | 1,9 s / 0,8 s | 29,6 FPS · p95 33,9 ms | 30,6 · 50 ms | 50 ms | **984 ms** | 250 ms |
| 1440×900 | 1,4 s / 0,9 s | 45,3 · 33,5 ms | 39,5 · 33,7 ms | **3.454 ms** | **1.218 ms** | 217 ms |
| 1366×768 | 2,2 s / 0,8 s | 47,8 · 33,8 ms | 46,6 · 33,5 ms | 200 ms | **934 ms** | 250 ms |
| 768×1024 | 1,6 s / 1,8 s | 49,5 · 33,8 ms | 49,3 · 33,5 ms | 217 ms | **1.219 ms** | 234 ms |
| 390×844 (emulação) | 2,4 s / 0,7 s | 59,9 · 16,8 ms | 59,9 · 16,8 ms | 84 ms | 617 ms | 200 ms |
| 360×800 (emulação) | 1,4 s / 0,7 s | 59,9 · 16,8 ms | 59,9 · 16,8 ms | 17 ms | 534 ms | 300 ms |
| 1440×900 SwiftShader | — | 0,3 FPS (≈ 3,3 s por quadro) | 0,3 FPS | — | — | — |

Contagens (Desktop): 101 malhas, 193 chamadas de desenho, 152.924 triângulos, 41 geometrias, 16 texturas, 24 programas na
carga; os programas sobem para 60 a 74 depois de trocar iluminação/qualidade (materiais recriados a cada troca). Heap JS ≈ 55 MB.

Leitura: em 1920×1080 o notebook não passa de 30 FPS; em 1440×900, cerca de 40–45. A demonstração custa pouco a mais que o
estado ocioso. Os travamentos relevantes são pontuais: um quadro de 3,4 s na primeira exibição a frio em 1440×900 (compilação
de shaders, reincidência do ERR-0054) e congelamentos de 0,5 a 1,2 s **a cada troca de iluminação**, porque
`applyMaterialUpgrades` recria e recompila todos os materiais quando `isDarkEnv` muda e o HDRI é reprocessado.
A qualidade Econômico mantém MSAA (o `antialias` do contexto não muda depois de criado) e, em DPR 1, Alto e Ultra são
iguais exceto pelo mapa de sombra: reincidência do ERR-0004.

Rede no celular emulado: **12,5 MB** antes de qualquer interação — HDRI 2K de 6,2 MB, GLB Desktop de 2,5 MB baixado à toa
pelo `useGLTF.preload` global e depois o GLB Mobile de 2,1 MB.

## 8. Possíveis vazamentos de memória

Ver `medicoes/vazamentos.json` (6 rodadas de troca de modelo, iluminação, qualidade e demonstração; 5 saídas e entradas da rota).
- **Dentro da rota, sem vazamento.** Depois da primeira rodada os recursos estabilizam: 101 geometrias e 50 texturas
  (os 3 GLBs ficam em cache do `useGLTF`, o que é custo de memória esperado, não vazamento), programas oscilando entre 36 e 69
  conforme a qualidade, heap JS entre 13,4 e 15,4 MB após coleta forçada, 1 canvas.
- **Saída e entrada da rota: inconclusivo.** O heap sobe de 14,9 para 20,2 MB em 5 idas e voltas (≈ 1,2 MB por volta), mas o
  meu próprio gancho de inspeção guarda referência a todas as cenas e renderers observados, então esse crescimento não pode ser
  atribuído ao laboratório. Os recursos de GPU do renderer novo voltam a 41 geometrias e 17 texturas e só existe 1 canvas.
  Para fechar a questão é preciso repetir sem o gancho (por exemplo, com snapshot de heap do DevTools). P3 até prova em contrário.

## 9. Qualidade dos modelos

- Mestre Blender F3.4 (inspeção só leitura, hash igual antes e depois): 106 objetos, 99 malhas, sem escala negativa,
  pivôs na origem com transformações limpas, Cycles/AgX.
- Sem UV: vidro, rosca, tampa, rosca interna e toda a água (9 malhas). Limita normais de detalhe, rótulos no vidro e KTX2 futuros. P2.
- 5 famílias de materiais duplicados (`.001` a `.006`) que viram materiais e programas extras no WebGL. P3.
- Texturas com caminho absoluto `D:\REA SITES\...` no `.blend` (não portátil). P3.
- Gomas: 76 malhas que compartilham 4 geometrias, mas são desenhadas uma a uma (sem `InstancedMesh`); isso explica boa parte das 193 chamadas. P2 de desempenho.
- Interpenetração estimada (`medicoes/interpenetracoes-gomas.json`, esfera interna = menor meia-extensão): Desktop 139 pares,
  até 7,8 cm; Mobile 56 pares, até 10,2 cm; 3 a 5 gomas atravessando a parede interna do vidro (até 3,5 cm). Precisa de
  confirmação visual com a câmera "Gomas Internas" antes de virar defeito.
- Validador: avisos P2/P3 persistentes (`NORMAL_MAP_LOSSY`, `TEXTURE_NPOT`, `UV_DEGENERATE`, `DEGENERATE_TRIANGLES`,
  `NON_MANIFOLD`, `GEOMETRY_UNCOMPRESSED`); `ANIMATIONS` e `ASSEMBLY` ficam `SKIPPED` — o validador não verifica os pivôs.
  Não flexibilizei nenhum critério.

## 10. Qualidade dos materiais

- Tampa cromada e rótulo: bons; o rótulo "S. Tarif / VITAMINAS EM GOMAS" é o ponto mais forte do produto.
- Vidro: fisicamente plausível, mas sem leitura de forma no fundo claro (seção 5, item 03).
- Gomas: cor rubi correta; brilho artificial pela borda pós-tone-mapping; sem translucidez (transmissão 0 por causa do ERR-0064). Uma falsa translucidez (cor de subsuperfície por espessura ou `sheen` mais forte) é o caminho.
- Morango cortado: polpa com textura UV própria (ERR-0065 de fato resolvido nesse ponto); framboesas e folhas aceitáveis.
- Água: ilegível no Lavanda e no Porcelana (seção 5, item 06).

## 11. Estado da arquitetura

Pontos bons: rota isolada; uso do `qualityController`, da telemetria e do `WebGLErrorBoundary` do motor; clonagem segura
do GLTF e descarte só dos materiais criados; pausa em aba oculta; timeline absoluta e reversível.

Pontos fracos, por impacto:
1. `VitaminasCameraRig` duplica o `engine/CameraRig` (CameraControls, herdado do Suburbia) e introduziu o defeito P0. O motor já tinha a peça certa.
2. Duas fontes de verdade sobre os mesmos nós (demo × controles manuais).
3. A timeline e os materiais conhecem nomes do produto (`Goma_`, `Pivot_Tampa_Rosca`, `neckTarget (0, 1.56, 0)`, prefixos `Vidro_`, `Tampa_`…). Para o próximo site isso precisa virar um arquivo de configuração por produto.
4. Materiais recriados a cada troca de iluminação/filtro/wireframe (recompilação e travamento).
5. Iluminação e sombras declaradas inline na cena do produto, sem um "kit de estúdio" reutilizável.
6. O laboratório não usa o padrão Fizzi de `ViewCanvas` persistente + GSAP ScrollTrigger; isso é esperado na F3.6, mas convém nascer já como componente do motor.

Não há evidência que justifique reconstruir a arquitetura. O acoplamento é local e corrigível.

## 12. Capacidade de reutilização

Reutilizável hoje: GLB com pivôs nomeados, pipeline Blender→GLB→validador, `qualityController`, telemetria, verificador
de requisitos. Não reutilizável sem refatoração: câmera do laboratório, timeline da demo e o mapeamento de materiais.
Atalho seguro: criar no motor um `ProductStage` (câmera com enquadramento por caixa envolvente, kit de luz e sombra, chão
contínuo) e um `ProductPose` (pose = f(t, controles), configurado por JSON com nomes de pivôs e alvos). Com isso o segundo
site troca apenas GLB + JSON + materiais.

## 13. Integridade da memória permanente

- `validate` 0 FAIL / 26 WARN; backup de 17/12 17:02 verificado e restaurado em teste com hash igual.
- Antigravity usou a memória com disciplina: missões, aprovações com evidência PRM, WRK, checkpoints e erros novos registrados.
- Inconsistências encontradas (P2): (a) `nextAction` e o resumo de fases ainda dizem "somente F3.1 autorizada, aguardando
  briefing", e o dashboard repete isso; (b) M-F3.3 continua `AGUARDANDO_REVISAO_HUMANA` apesar do APR-0023; (c) M-F3.4 tem a nota
  "NÃO autorizada" com autorização APR-0024 registrada; (d) ERR-0062 a 0065 marcados como corrigidos sem teste preventivo;
  (e) TST-0113 afirma checkpoint Git recuperável, mas a F3.3/F3.4 não está no Git; (f) títulos de M-F3.3/M-F3.4 não descrevem o que foi feito (conversão WebGL e demonstração).
- Não corrigi esses registros: são do Antigravity e dependem de decisão de Samuel.

## 14. Integridade Git

`premium-react-engine`: HEAD `34a0f04`; `LabNavHeader.tsx` modificado; não rastreados: `src/app/lab/vitaminas/`,
`src/components/lab-vitaminas/`, `public/models/`, 3 HDRIs. Esse código não está no Git, nem no backup da memória, nem nos
ZIPs portáteis (que levam só GLBs e imagens). **Uma perda do disco apaga a F3.3/F3.4.** Recomendo um commit local de
checkpoint autorizado por Samuel antes da correção (não executei, conforme a missão).

## 15. Erros novos identificados

Registrados na memória: ERR-0066 câmera sem alvo; ERR-0067 demo fora do quadro; ERR-0068 gomas atravessam a tampa;
ERR-0069 inclinação move a água; ERR-0070 interferência demo × controles; ERR-0071 painel cobre o produto no celular;
ERR-0072 travamento ao trocar iluminação; ERR-0073 carga de 12,5 MB no celular; ERR-0074 F3.3/F3.4 sem checkpoint Git;
ERR-0075 vidro e água ilegíveis no fundo claro; ERR-0076 produto flutua sem sombra de contato na demo.

## 16. Erros reincidentes

ERR-0054 (compilação síncrona de shader na primeira exibição: 3,4 s a frio em 1440×900), ERR-0004 (Alto = Ultra; Econômico
com MSAA), ERR-0042 (sem teste em celular físico), ERR-0039 (vulnerabilidades seguem abertas, fora do escopo).

## 17. Classificação

| Sev. | Itens |
|---|---|
| **P0** | ERR-0066 câmera sem alvo (tampa/frasco cortados em repouso); ERR-0067 demonstração fora do quadro |
| **P1** | ERR-0068 gomas na tampa; ERR-0069 água inclinada; ERR-0070 interferência; ERR-0071 painel no celular; ERR-0072 travamento de 0,5–1,2 s; ERR-0073 12,5 MB no celular; ERR-0074 sem Git; ERR-0075 vidro/água ilegíveis; ERR-0076 produto flutuando |
| **P2** | Reflexos das gomas; sombras inconsistentes; materiais recriados; sem instancing; sem UV no vidro/tampa; Reproduzir após o fim; ERR-0004 reincidente; inconsistências da memória; interpenetração estimada das gomas |
| **P3** | Indicador 1%/99%; rótulos de etapa; "GSAP" no rótulo; 43 × 46 gomas; materiais duplicados e caminhos absolutos no `.blend`; NPOT/WebP do rótulo |

## 18. Correções obrigatórias antes de avançar

1. Câmera: usar o `engine/CameraRig` (CameraControls) ou encerrar a transição só quando posição **e** alvo convergirem; enquadrar pela caixa envolvente do produto + margem para a tampa erguida, por proporção de tela.
2. Enquadramento da demo: câmera da demo (ou recuo automático) que mantenha tampa e gomas visíveis em todas as 6 resoluções; teste automático que falhe se a tampa sair do quadro (o `scripts/measure.mjs` desta auditoria serve de base).
3. Trajetória: gargalo de saída acima da tampa erguida (ou tampa deslocada para o lado), com teste "0 gomas dentro da tampa".
4. Inclinar `Pivot_Frasco_Vidro`, não `Produto_S_Tarif_Root`.
5. Um único compositor de pose; qualquer controle manual primeiro leva a demo a `t=0`.
6. Sombra de contato ativa e atualizada durante a demo.
7. Painel do celular como gaveta inferior de no máximo ~45% da altura, com botões ≥ 44 px.
8. Não recriar materiais ao trocar iluminação (ajustar `envMapIntensity` nos existentes) e pré-compilar os dois ambientes.
9. Commit local de checkpoint da F3.3/F3.4 (autorizado por Samuel).

## 19. Melhorias que podem esperar

Vidro com tingimento e borda de Fresnel; água com cor/espessura legível ou trocada por superfície refletiva; falsa
translucidez das gomas; `InstancedMesh` nas gomas; HDRI 1K comprimido no celular e sem pré-carregar o GLB Desktop;
UVs no vidro/tampa; KTX2; limpeza de materiais duplicados; curvas e atrasos artísticos da animação; atualização dos registros da memória.

## 20. Prontidão para a F3.5

**Não pronta.** Líquidos, partículas e VFX vão morar no mesmo enquadramento e na mesma hierarquia que hoje cortam a tampa e
inclinam a água. Depois das correções 1 a 6 (e com o checkpoint Git), a base fica adequada para a F3.5.

## 21. Recomendação sobre a F3.4

**Reprovar como entrega final e aprovar com ressalvas condicionada às correções 1 a 6** (correção curta, sem refazer modelos).
Materiais orgânicos, rótulo, pipeline de GLB e reversibilidade da animação estão aprovados tecnicamente pela auditoria.
A decisão é exclusivamente de Samuel.

## 22. Como acelerar o primeiro site completo

1. Pular o laboratório como produto: levar a mesma cena direto para a página comercial no `ViewCanvas` do Fizzi, com o ScrollTrigger dirigindo `t` (a timeline já está pronta para isso).
2. Criar `ProductStage` e `ProductPose` no motor uma vez (seção 12); os sites 2 a 4 passam a ser GLB + JSON + textos.
3. Transformar os scripts desta auditoria (enquadramento, colisão tampa × gomas, retorno à pose, FPS contínuo) em teste de regressão obrigatório antes de pedir revisão a Samuel. Isso evita repetir o ciclo "Samuel testa e acha corte".
4. Uma direção de câmera por seção da página, decidida no storyboard, em vez de 8 câmeras de laboratório.
5. Manter o perfeccionismo artístico (gomas, água, vidro) no backlog da F3.7, como Samuel pediu.

---

### Reprodução

```powershell
cd "D:\REA SITES\premium-react-engine"; npx next start -H 127.0.0.1 -p 3140
cd "D:\REA SITES\docs\auditoria-f3-claude-code\scripts"
node demo.mjs 1440 900; node visual.mjs; node perf.mjs gpu; node leak.mjs; node reset.mjs; node geom.mjs
```
Scripts usam o Playwright já instalado em `premium-web-lab` e o gancho oficial `__THREE_DEVTOOLS__` do Three.js; não alteram o motor.
