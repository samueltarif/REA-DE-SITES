# M-F3.4A — Correções da auditoria F3.1–F3.4, regressão e auditoria pós-implementação

Executor: Claude Code · Data: 18/12/2026 · Autorização: PRM-0021 (Samuel Tarif, 08:40) · APR-0025 (início)
Estado: **aguardando revisão humana de Samuel**. Esta missão não se autoaprova. A F3.4 segue aguardando aprovação.
A F3.5 continua **não autorizada**. Sem commit, sem push, sem deploy.

> Aviso de independência: a seção 8 é uma **autoauditoria técnica** do próprio executor das correções. Ela reexecuta as
> mesmas medições da auditoria de origem (`docs/auditoria-f3-claude-code/`), mas **não substitui** uma auditoria
> independente feita por outro executor.

## 1. Resumo executivo

Os dois P0 e os P1 de câmera, tampa, água, controles e celular foram corrigidos e passaram em testes automáticos nas seis
resoluções. A demonstração não corta o produto em nenhum quadro, as gomas não tocam a tampa em nenhum instante, a água
não se move com a inclinação, e 10 ciclos completos de ida e volta voltam exatamente à pose original. No celular, a
gaveta ocupa 45% da tela e todos os botões têm pelo menos 44 px.

Três itens ficaram **parciais** e um segue **aberto**:
- **ERR-0072 (parcial).** As trocas de iluminação caíram de 0,4–1,2 s para quadros isolados de 100–184 ms, sem recompilar
  shaders. A meta de nenhum quadro acima de 100 ms ainda não foi atingida em todas as medições.
- **ERR-0073 (parcial).** A carga no celular caiu de 12,5 MB para 7,9 MB. O HDRI 2K de 6,3 MB fica para a F3.7.
- **ERR-0075 (parcial).** O vidro ganhou contorno lilás nas bordas. A legibilidade final depende do julgamento visual de Samuel.
- **ERR-0074 (aberto).** Existe backup verificado, mas não há checkpoint Git, porque nenhum commit foi autorizado.

## 2. Correções implementadas

| Grupo | O que mudou | Onde |
|---|---|---|
| Câmera (ERR-0066) | Câmera única (`StageCamera`): a transição só termina quando **posição e alvo** convergem juntos. No primeiro quadro a câmera já nasce enquadrada. O zoom manual desliga o automático até o próximo comando. | `src/engine/product/StageCamera.tsx` |
| Enquadramento (ERR-0067) | `fitBoxToView`: busca binária da distância com ajuste lateral, considerando proporção da tela, FOV, margens e áreas da interface medidas no DOM (título, painel, gaveta). O **deslocamento óptico** (`setViewOffset`) centraliza a projeção na área livre, então a câmera não desce abaixo do piso no celular. Presets macro (Tampa, Gomas, Rótulo) continuam fixos. | `framing.ts`, `useSafeInsets.ts` |
| Envoltória da demo | Caixas da pose amostradas em 49 instantes de t, com janela de antecipação [t−0,03; t+0,16]. A câmera afasta antes de a tampa subir e aproxima depois, sem encolher o produto. | `productPose.ts`, `VitaminasModel.tsx` |
| Gomas × tampa (ERR-0068) | Trajetória por Bézier: a goma recua para dentro do raio do gargalo (0,257 − meia goma), sobe pelo gargalo e faz arco num setor oposto ao da tampa estacionada. A tampa abre antes (0–20%) e fecha depois (86–100%). Cada goma tem atraso, giro e fase próprios. O caminho é reversível. | `vitaminasPosePaths.ts`, `vitaminasDemoTimeline.ts`, `vitaminasProductSpec.ts` |
| Hierarquia e água (ERR-0069) | A inclinação vale só para o pivô do frasco. Raiz, piso de água e ambiente ficam parados. Nenhuma simulação de líquido nova. | `vitaminasDemoTimeline.ts` |
| Controles (ERR-0070) | Uma única fonte de transformações: restaura a pose base e aplica **ou** a demo(t) **ou** os pesos manuais. O `ProgressDriver` vive na página, sobrevive à troca de modelo e aceita `setProgress(0–1)` para ScrollTrigger. "Reproduzir" depois de 100% recomeça. O indicador mostra 0% e 100% exatos. Os rótulos das 8 etapas seguem as janelas reais. Há "Redefinir câmera" (só a câmera) e "Redefinir tudo" (pose, câmera e filtros). | `progressDriver.ts`, `page.tsx`, `VitaminasDemoCard.tsx`, `VitaminasInspectorControls.tsx` |
| Celular (ERR-0071) | Gaveta inferior com no máximo 45dvh, rolagem interna, botões com no mínimo 44 px e botão "Recolher". Não cobre o rodapé nem o título. Funciona em retrato e paisagem, e o enquadramento é recalculado quando a gaveta abre ou fecha. | `VitaminasControls.tsx`, `page.tsx` |
| Iluminação (ERR-0072) | Materiais criados **uma vez**. Trocar iluminação só altera `envMapIntensity`. Os HDRIs secundários são pré-aquecidos (PMREM) no computador. A sombra de contato fica sempre montada, com cor e resolução fixas: antes, cada troca de iluminação ou de qualidade criava render targets novos, um vazamento. Durante a carga de um HDRI novo, o anterior continua aplicado, o que evita recompilar 20 shaders. | `vitaminasMaterials.ts`, `EnvWarmup.tsx`, `ProductStage.tsx` |
| Carga no celular (ERR-0073) | Sem `useGLTF.preload` global: o celular baixa só o GLB Mobile. HDRIs secundários só sob demanda no celular e no tablet. | `page.tsx`, `VitaminasScene.tsx` |
| Vidro e sombra (ERR-0075/0076) | Contorno de borda lilás no vidro (via `onBeforeCompile`, sem material novo) e atenuação lilás. A água continua visível. A sombra de contato é atualizada a cada quadro enquanto algo se move e por 0,7 s depois de mudanças de cena. | `vitaminasMaterials.ts`, `ProductStage.tsx` |

Arquitetura (seção 7 da missão): `src/engine/product/` é genérico, com palco, câmera, enquadramento, pose e progresso.
Nada ali conhece o frasco. O que é específico do produto ficou em `vitaminasProductSpec.ts` e `vitaminasPosePaths.ts`.
O motor não foi reconstruído.

## 3. ERR-0066 a ERR-0076: estado real

| Erro | Antes (auditoria) | Depois (medido) | Estado proposto |
|---|---|---|---|
| ERR-0066 câmera sem alvo | Alvo não convergia; resultado dependia da ordem dos presets | Ordem, recarga e redimensionamento dão a mesma câmera (6 resoluções) | CORRIGIDO |
| ERR-0067 demo fora do quadro | 322/322 quadros cortados (1440); 434 (390); tampa em NDC 1,35 | **0 quadros cortados** em 6 resoluções; topo máximo NDC 0,85 | CORRIGIDO |
| ERR-0068 gomas × tampa | 14 gomas dentro da tampa | **0** (esfera e AABB) em todo o intervalo; 0 penetrações novas no vidro | CORRIGIDO |
| ERR-0069 água move | Amplitude 0,012 → 2,606 | **0,0124 constante**; inclinação da raiz 0 | CORRIGIDO |
| ERR-0070 demo × controles | Resíduos (−0,14 rad; 0,41); reset só da câmera | 10 ciclos com resíduo **0**; reset, troca de modelo e alternância rápida PASS | CORRIGIDO |
| ERR-0071 painel no celular | 608 de 844 px; 26/31 botões < 44 px | Gaveta **380 de 844 px (45%)**; **0** botões < 44 px | CORRIGIDO |
| ERR-0072 travamento | 0,4–1,2 s por troca; programas 24 → 60–74 | Programas **27–28 estáveis**; pior quadro de troca 33–184 ms; 1ª troca sob demanda no celular 167–334 ms | PARCIAL |
| ERR-0073 carga celular | 12,5 MB | **7,9 MB** (GLB Mobile 1,06 MB + HDRI 6,3 MB) | PARCIAL (HDRI → F3.7) |
| ERR-0074 sem checkpoint Git | — | Backup ZIP verificado; commit não autorizado | ABERTO |
| ERR-0075 vidro/água ilegíveis | Vidro some no fundo claro | Contorno lilás de borda; água visível | PARCIAL (julgamento visual de Samuel) |
| ERR-0076 sem sombra na demo | Produto flutuava | Sombra de contato ao vivo durante o movimento | CORRIGIDO |

## 4. Visual antes e depois

`capturas/comparativo/` reúne pares lado a lado de capturas da auditoria e da regressão nova:
- demo em 1440×900;
- demo em 390×844;
- painel × gaveta no celular.

`galeria.html` mostra todas as capturas.

## 5. Desempenho (GPU física Intel UHD, headless, D3D11)

FPS médio / pior quadro (ms). Janelas de 2,5 s nas trocas e de 7,6–8 s no ocioso e na demo.
390 e 360 são **emulação de viewport** sobre a GPU do notebook, não aparelho físico.

| Viewport | Ocioso antes → depois | Demo antes → depois | Trocar iluminação, pior quadro antes → depois | Rede antes → depois |
|---|---|---|---|---|
| 1920×1080 | 29,6 → 38,2 | 30,6 / 50 → 34,2 / 100 | 984 → 67 ms | — / 14,5 MB* |
| 1440×900 | 45,3 → 51,9 | 39,5 / 84 → 49,1 / 100 | 1.218 → 48–184 ms | — / 14,5 MB* |
| 1366×768 | 47,8 → 59,8 | 46,6 / 201 → 55,5 / 146 | 934 → 17–122 ms | — / 14,5 MB* |
| 768×1024 | 49,5 → 51,7 | 49,3 / 102 → 55,3 / 67 | 1.219 → 334 ms (1ª, sob demanda) · 17–83 ms | — / 8,1 MB |
| 390×844 | 59,9 → 58,7 | 59,9 / 17 → 58,4 / 134 | 617 → 167 ms (1ª, sob demanda) · 17–83 ms | 12,5 → 7,9 MB |
| 360×800 | 59,9 → 59,2 | 59,9 / 17 → 59,9 / 17 | 534 → 184 ms (1ª, sob demanda) · 17 ms | 12,5 → 7,9 MB |
| 1440×900 SwiftShader | 0,3 FPS | 0,4 FPS | — | — |

\* No computador, 14,5 MB incluem o pré-aquecimento proposital do 2º HDRI (6,7 MB), que elimina o travamento na troca.

Outros números:
- Chamadas de desenho: Desktop 193, Mobile 127, Master 193.
- Triângulos: Desktop 152.924, Mobile 107.424, Master 237.156.
- Texturas estáveis em 20 depois de 6 trocas; antes cresciam 2 por troca, por causa da sombra de contato.
- Heap JS 60–88 MB, sem coleta forçada.
- Carga a frio: 1,0–1,9 s no computador e no celular; 4,2 s em 768×1024.
- O primeiro quadro a frio ainda chega a 250–300 ms no computador (antes, 3,4 s em 1440). É a compilação inicial de shaders: reincidência menor do ERR-0054.
- Trocar para o modelo Master baixa um GLB novo: 167–500 ms.
- SwiftShader (CPU) continua inviável, como na auditoria.

As medições de desempenho foram feitas antes da última correção da sombra, que só muda a resolução no nível Econômico (256 → 512) e não afeta o nível padrão medido.
Fonte: `medicoes/desempenho-gpu-*.json`, `medicoes/desempenho-swiftshader-1440x900.json`.

## 6. Testes automatizados

| Teste | Resultado |
|---|---|
| `npx tsc --noEmit` | PASS |
| `npm run test:unit` | 14/14 PASS (8 testes novos em `tests/unit/product.test.mjs`, incluindo 600 passos sem goma na tampa e câmera acima do piso) |
| `check:lines` | PASS. Todos os arquivos de lógica ≤ 200 linhas; o maior é `framing.ts`, com 195 |
| `next build` | PASS (/lab/vitaminas 15,8 kB, First Load 381 kB) |
| Verificador estático pt-BR e assinatura | PASS (`lang="pt-BR"`, assinatura no rodapé, sem textos em inglês) |
| `memoria site-reqs` | PASS |
| Validador de assets | Não aplicável: nenhum GLB ou HDRI foi alterado (hashes iguais ao backup) |

## 7. Regressão (`npm run test:regressao`, servidor de produção em 127.0.0.1:3140)

Rodada final depois da última alteração de código (a correção do vazamento da sombra, seção 8), com o build de produção. O log está em `logs/regressao-final.log` e o resumo em `medicoes/regressao-resumo.json`.

| Etapa | Resultado | Principais números |
|---|---|---|
| Enquadramento, 6 resoluções | PASS (419 s) | Repouso e demo com 0 quadros cortados. Gomas na tampa 0. Penetração nova no vidro 0. Água 0,0124. Ordem dos presets, recarga e redimensionamento idênticos. Tampa sobre o título 0 px. Produto sob o painel 0 px. 0 erros de console |
| Gaveta mobile (390×844, 360×800, 768×1024, 844×390) | PASS (71 s) | Altura 45%. 0 controles abaixo de 44 px. Não cobre o rodapé. Produto fora da gaveta e do título nos 4 estados |
| Ciclos 1440×900 | PASS (274 s) | 10 ciclos com 100% → 0% e resíduo 0 (com perturbações de qualidade, luz, redimensionamento, pausa e inversão dupla). Reproduzir depois do fim volta a andar. Troca de modelo preserva o %. Controle manual leva a demo a 0%. Redefinir câmera preserva a pose. Redefinir tudo volta à pose |
| Ciclos 390×844 | PASS (259 s) | Iguais aos de 1440. Volta ao modelo Mobile, que era o original no celular |
| Requisitos pt-BR e assinatura em execução | PASS (17 s) | `lang="pt-BR"`; assinatura no rodapé, visível em computador e celular, fonte 12 px |

Correção feita no próprio teste durante a missão, sem afrouxar nenhum critério: em 390×844 o `ciclos.mjs` voltava sempre ao
modelo Desktop e comparava com a pose do Mobile. Agora ele volta ao modelo que estava ativo no início.

## 8. Autoauditoria pós-implementação

**Autoauditoria. Não é uma auditoria independente.** Reexecutei os scripts originais da auditoria
(`docs/auditoria-f3-claude-code/scripts/demo.mjs` e `leak.mjs`) contra o build corrigido. As cópias estão em `autoauditoria/scripts/`.
Mudei só duas coisas nessas cópias, e as duas estão anotadas no próprio código:
- a pasta de saída, para não sobrescrever a evidência original;
- o rótulo do botão "Redefinir", que agora se chama "Redefinir tudo".

As medições usam o método da auditoria, não o meu (`measure.mjs` original).

| Medida da auditoria original | Antes | Depois (mesmo script) |
|---|---|---|
| Quadros com corte superior na demo, 1440×900 | 322 de 322 | **0 de 331** (topo máximo NDC 0,85; tampa 0,83) |
| Quadros com corte superior na demo, 390×844 | 434 | **0 de 453** (topo 0,80) |
| Gomas dentro da tampa | 14 | **0** |
| Gomas atravessando a parede do vidro (método da auditoria) | — | **0** |
| Amplitude do piso de água | 0,012 → 2,606 | **0,012** |
| 10 ciclos: resíduo de posição e rotação | 0 (mas com 1%/99%) | **0**, sempre 100% → 0% |
| Controle manual depois de pausar a demo | −0,14 rad; 0,41 | **0** |
| "Redefinir" depois da interferência | Só a câmera | **Pose idêntica** (0) |
| "Reproduzir" depois do fim | Ficava em 100% | Anda (21–22% depois de 1,5 s) |
| Troca de modelo no meio da demo | Inconsistente (75% / 0%) | Mantém o %, sem cortes |
| Erros de console | 0 | 0 |

**Vazamentos (`leak.mjs`, 6 rodadas de modelo, iluminação, qualidade e demo).** Na primeira execução, a autoauditoria
encontrou um defeito **introduzido por mim**: a resolução da sombra de contato mudava com o nível de qualidade e criava
render targets novos (+2 geometrias e +4 texturas por rodada). Corrigi: a sombra fica sempre montada, com resolução fixa
de 512. Na reexecução, os recursos ficam **estáveis em 95 geometrias e 37 texturas** da 1ª à 6ª rodada
(antes da missão: 101 e 50). Os programas alternam entre 30 e 64 conforme a qualidade e não crescem. O heap fica entre
13,6 e 15,8 MB. Saída e entrada da rota: recursos de GPU voltam a 41 geometrias e 19 texturas, com 1 canvas. O heap sobe
cerca de 1 MB por volta, como na auditoria, e continua inconclusivo pelo mesmo motivo: o gancho de inspeção guarda as cenas.
Evidência: `autoauditoria/medicoes/vazamentos-rodada1-antes-da-correcao.json` e `vazamentos.json`.

**O que fiz para separar os ambientes.**
- GPU física: Intel UHD via ANGLE D3D11, em modo headless.
- SwiftShader: renderização por CPU, só para referência. Continua inviável (0,4 FPS).
- 390×844 e 360×800 são emulação de viewport e toque sobre a GPU do notebook. **Não houve teste em aparelho físico** (ERR-0042 segue aberto).

**Inspeção visual.** Conferi as pranchas de `capturas/comparativo/`, os quadros dos vídeos e as capturas da gaveta.
Produto inteiro no quadro, tampa estacionada à direita, gomas em arco à esquerda, gaveta sem cobrir o produto.
Não julgo a qualidade estética, que é aprovação de Samuel.

**Limites desta autoauditoria.** Fui eu que escrevi as correções e os testes novos. Os critérios novos (por exemplo,
penetração no vidro só "nova" em relação ao repouso) foram escolhidos por mim. Os scripts originais da auditoria, que
não dependem dessa escolha, chegaram aos mesmos zeros. Uma auditoria independente de outro executor continua recomendada.

## 9. Evidência nas seis resoluções

`capturas/repouso-<res>.png` e `capturas/demo-<res>-{010,022,034,048,056,070,086,094}.png` para
1920×1080, 1440×900, 1366×768, 768×1024, 390×844 e 360×800. Os números estão em
`medicoes/enquadramento-*.json`: topo, base e laterais em NDC, quadros cortados, gomas na tampa e água.

## 10. Vídeo completo da demonstração corrigida

- `video/demonstracao-corrigida-1440x900.webm` (11,9 MB)
- `video/demonstracao-corrigida-390x844.webm` (3,1 MB)

Cada vídeo mostra o ciclo completo de ida e a volta pelo botão Inverter. As pranchas de quadros estão em `capturas/video-quadros/`.

## 11. Tampa abre e fecha

Capturas 010 (tampa desenroscando), 022 (tampa estacionada à direita), 086 (voltando) e 094 (fechando).
`ciclos-*.json`: "Redefinir tudo fecha a tampa" PASS, e a pose final fica idêntica à base (diferença 0).

## 12. Trajetórias sem colisão

`enquadramento-*.json`:
- `maxGummiesInsideLid` 0;
- `maxGummyLidAabb` 0;
- `maxWallCross` 0, contando só a penetração nova no vidro, porque o modelo já tem gomas encostadas no vidro em repouso, um defeito do GLB anotado na auditoria.

Teste unitário: 600 passos ao longo de t, com caixa da tampa × gomas.

## 13. Estabilidade da água

`maxWaterYRange` 0,0124 em todos os quadros das 6 resoluções, igual ao repouso. `maxRootTilt` 0. `maxJarTilt` 0,09 rad, só no frasco.

## 14. Componentes reutilizáveis

| Componente | Estado |
|---|---|
| `ProductStage` | Palco genérico: ambiente HDRI sem recompilação, névoa estável, luzes, sombra de contato sem vazamento, pré-aquecimento |
| `StageCamera` + `framing.ts` | Enquadramento por caixa, com áreas seguras da interface e deslocamento óptico. Testado |
| `productPose.ts` | Pose base, envoltória amostrada, rótulos de etapas, percentual exato |
| `ProgressDriver` | Progresso 0–1 com reproduzir, pausar, reiniciar, inverter, parar e `setProgress` (pronto para ScrollTrigger) |
| `useSafeInsets` | Mede título, painel e gaveta no DOM |
| `EnvWarmup` | Pré-aquece HDRIs (PMREM) no ocioso |

O que é específico do produto ficou isolado em `vitaminasProductSpec.ts` e `vitaminasPosePaths.ts`.

## 15. Arquivos modificados (em relação ao backup pré-missão)

- **Novos.**
  - `src/engine/product/`: EnvWarmup.tsx, ProductStage.tsx, StageCamera.tsx, framing.ts, productPose.ts, progressDriver.ts, useSafeInsets.ts.
  - `src/components/lab-vitaminas/`: vitaminasPosePaths.ts, vitaminasProductSpec.ts.
  - `tests/regressao-f3/`: lib, measure, framing, mobile, ciclos, desempenho, video, run-all.
  - `tests/unit/product.test.mjs`.
- **Alterados.**
  - `package.json`: scripts `test:unit` e `test:regressao`.
  - `src/app/lab/vitaminas/page.tsx`.
  - `src/components/lab-vitaminas/`: VitaminasCameraRig, VitaminasControls, VitaminasDemoCard, VitaminasInspectorControls, VitaminasModel, VitaminasScene, vitaminasConfig, vitaminasDemoTimeline, vitaminasMaterials.
  - `tsconfig.tsbuildinfo` (gerado).
- **Não tocados.**
  - GLBs, HDRIs e texturas.
  - `src/components/lab/LabNavHeader.tsx`, que mantém a alteração não commitada que já existia na F3.
  - O ERP legado e os outros projetos.

## 16. Proteção do código-fonte

- `backups-codigo/premium-react-engine-pre-F3.4A-20261218-0842.zip`:
  - SHA256 `6F803F9E…8479`;
  - 143 arquivos;
  - inclui o `git bundle` de 34a0f04 (verify OK) e o patch não commitado;
  - a restauração foi testada, com 0 diferenças.
- `backups-codigo/experimentos-3d-f3-pre-F3.4A-20261218-0842.zip`: 91 arquivos, restauração conferida.
- Backup pós-missão: `backups-codigo/premium-react-engine-pos-F3.4A-20261218.zip`. SHA256 `1B2186EA…FBF8`, 159 arquivos, 159/159 conferidos byte a byte contra a fonte. Exclui node_modules, .next, .git e .env*.
- Git: HEAD 34a0f04, nenhum commit feito.
- O backup da PROJECT-MEMORY é separado e não substitui estes.

## 17. Problemas restantes

1. ERR-0072: quadros isolados de 100–184 ms em trocas de iluminação já aquecidas e de 100–146 ms durante a demo (1 quadro por janela, no máximo), na GPU Intel em modo headless. O primeiro quadro a frio fica em 250–300 ms (ERR-0054).
2. ERR-0073: HDRI 2K de 6,3 MB no celular. Fica para a F3.7 (HDRI 1K ou KTX2).
3. ERR-0074: sem checkpoint Git. Depende de autorização de commit.
4. ERR-0075: legibilidade do vidro depende de aprovação visual.
5. Trocar para o modelo Master trava 167–500 ms, porque o GLB é baixado e decodificado na hora.
6. O cabeçalho de navegação do laboratório (`LabNavHeader`, compartilhado) ocupa cerca de 180 px no topo do celular e reduz a área do produto. Fica fora do escopo e tem alteração pendente da F3.
7. O GLB já tem 15 gomas que se interpenetram com o vidro em repouso (defeito de modelagem anterior).
8. ERR-0004 (Alto = Ultra; Econômico com MSAA) e ERR-0042 (sem teste em aparelho físico) seguem abertos.

## 18. Recomendações para a F3.5 (quando e se autorizada)

1. Ligar `ProgressDriver.setProgress` ao ScrollTrigger. A pose é absoluta em t, então não há deriva (10 ciclos provam).
2. Rodar `npm run test:regressao` como portão antes de cada entrega.
3. Resolver na F3.7 o HDRI do celular e a troca de modelo, com pré-carga ociosa ou KTX2.
4. Testar num celular físico antes de aprovar a experiência móvel.

## 19. URL local para teste

`http://127.0.0.1:3140/lab/vitaminas`. É o build de produção (`next start`) e está rodando agora no notebook.
Se não estiver no ar: `cd "D:\REA SITES\premium-react-engine"; npx next build; npx next start -H 127.0.0.1 -p 3140`.

## 20. Galeria e ZIP

- `galeria.html`
- `M-F3.4A-evidencias.zip` (SHA256 em `M-F3.4A-evidencias.zip.sha256`, conteúdo conferido depois da extração)
