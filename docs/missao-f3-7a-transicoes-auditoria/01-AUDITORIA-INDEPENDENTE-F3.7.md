# Auditoria Independente da M-F3.7 e Diagnóstico de Carregamento Inicial

**Objeto auditado:** `premium-react-engine` (`/vitaminas` e `/lab/vitaminas`) após `M-F3.7`  
**Método:** leitura direta do código-fonte, inspeção visual de capturas reais antes/depois e medição em build de produção (`next start`, `ANGLE Intel(R) UHD Graphics Direct3D11`).

---

## 1. Verificação Independente das Declarações da M-F3.7

| Eixo auditado | Declaração anterior (F3.7) | Verificação independente (F3.7A) | Situação |
|---|---|---|---|
| **Qualidade artística e vidro PBR** | Vidro legível sobre lavanda, cromo claro, gomas com brilho úmido | Confirmado em `siteLook.ts` (tenda de 9 `Lightformer` + `tuneSiteMaterials` preservando cor/transmissão sem dupla transmissão `ERR-0064`). | **CONFIRMADO** |
| **Água, gotas e partículas** | Onda polar e partículas sincronizadas no scroll | Confirmado em `src/engine/vfx/*` e capturas: respingo, anel e microbolhas acompanham o frasco continuamente. | **CONFIRMADO** |
| **Frutas e gomas** | Morangos inteiros/cortados, framboesas e gomas animadas individualmente | Confirmado visualmente em Sabor, Ingredientes, Gomas e Final; dispersão acompanha o scroll. Resíduo mínimo de proximidade relatado na F3.7 não gera penetração grosseira visível nas capturas. | **CONFIRMADO COM RESSALVA (P3)** |
| **Câmera e interatividade** | 9 seções com passagens contínuas + toque/mouse (`useProductTouch`) | Confirmado: `DESKTOP_KEYS` e `MOBILE_KEYS` com chaves crescentes e retorno estável por impulso amortecido. | **CONFIRMADO** |
| **Reversibilidade** | Ida e volta idênticas para cada `s` | Confirmado em `test:unit` (35/35 PASS) e nas capturas `retorno-topo` (`scrollY = 0` ao voltar). | **CONFIRMADO** |
| **Transições entre seções e rodapé** | "Sem bordas retangulares" | **REFUTADO na F3.7 original:** `MOBILE_VEIL` tinha corte seco na base, `Ritual` tinha paradas abruptas (55%/50%) e o rodapé `#241340` cortava o fundo `#e3d6f5` a seco. **Corrigido na F3.7A.** | **CORRIGIDO NA F3.7A** |
| **Indicador lateral (`ProgressRail`)** | "Discreto na lateral" | **PARCIAL na F3.7:** traços rígidos (`w-10`/`w-4`) lembravam régua técnica e permaneciam no rodapé. **Redesenhado na F3.7A.** | **CORRIGIDO NA F3.7A** |
| **Desempenho Desktop** | "Fluido" / `40,7 FPS` mediana reportada | **DIVERGENTE em GPU integrada:** medição real em produção (`1440×900`, Intel UHD) apresentou mediana de **`29,9–30,0 FPS`** (`33,3 ms`) tanto em scroll discreto quanto contínuo, devido ao custo de `transmission` + `ContactShadows` + resolução desktop. Mobile emulado manteve **`59,9 FPS`** (`16,7 ms`). | **DIVERGÊNCIA REGISTRADA (P1)** |
| **Conteúdo comercial e ADR-0025** | 100% `pt-BR`, marca `S. Tarif`, assinatura no rodapé | Confirmado por `verificar_estatico.py` (136 arquivos PASS) e `verificar_execucao.mjs` (10/10 PASS, contraste `15,38:1`). | **CONFIRMADO** |
| **Consumo de memória e descarte** | Sem vazamento em testes | Confirmado `0` erros em todas as sessões e `FrameGovernor` pausando ao ocultar aba (`visibilitychange`); sem vazamento visível nos loops auditados. | **CONFIRMADO** |
| **Acessibilidade** | Leitores de tela, contraste, movimento reduzido | `<html lang="pt-BR">`, `aria-label` em `RevealWords`, `prefers-reduced-motion` funcional (`capture-report.json`); contraste `15,38:1` na assinatura. | **CONFIRMADO** |

---

## 2. Diagnóstico do Carregamento Inicial (~7 a 8,5 s no Desktop)

Medições instrumentadas com `PerformanceResourceTiming` + `MutationObserver` + `__storyProbe.frames` sobre o build de produção em `http://127.0.0.1:3147/vitaminas`:

| Etapa do carregamento | Antes (`audit-antes.json`) | Depois (`audit-depois.json`) | Participação no tempo total |
|---|---:|---:|---|
| `DOMContentLoaded` (`dclMs`) | `299 ms` | `65 ms` | < 1% |
| Download de JS (`461,4 KB` total) | até `~410 ms` | até `~127 ms` | ~1–2% |
| Download HDRI `studio_small_09_1k.hdr` (`1.577,7 KB`) | `14,0 ms` (`start 614,7 ms`) | `13,5 ms` (`start 463,6 ms`) | < 1% |
| Download GLB `s-tarif-desktop.glb` (`1.247,9 KB`) | `98,9 ms` (`start 618,5 ms`) | `101,2 ms` (`start 467,4 ms`) | ~1,3% |
| **Total de rede até ter HTML + JS + HDRI + GLB** | **`~717 ms`** | **`~569 ms`** | **~7% do total** |
| **Processamento + WebGL + primeiros 4 quadros (`first4FramesMs - rede`)** | **`~5.837 ms`** | **`~5.461 ms`** | **~69% do total (GARGALO PRINCIPAL)** |
| **Saída animada da cortina (`SiteLoader` + GSAP `clipPath`)** | **`1.912 ms`** (`6.554 → 8.466 ms`) | **`1.922 ms`** (`6.030 → 7.952 ms`) | **~24% do total** |
| **Tempo total até cortina desmontada (`loaderGoneMs`)** | **`8.466 ms`** | **`7.952 ms`** | **100%** |

### Conclusão técnica do gargalo

1. **Não há espera artificial (`setTimeout`)** nem gargalo de rede (`569–717 ms` locais; no celular emulado `390×844` o `loaderGoneMs` foi de `2.886 ms` por menor viewport e `s-tarif-mobile.glb` menor).
2. **Cerca de 5,5 s acontecem no cliente após o download**, somando:
   - Parse do `s-tarif-desktop.glb` e decodificação de texturas WebP em thread principal (`VitaminasModel.tsx`);
   - Amostragem síncrona de geometria (`sampleEnvelope`) e montagem de partículas/VFX;
   - Geração do mapa de ambiente **PMREM** a partir do `studio_small_09_1k.hdr` e renderização inicial dos `9` painéis `<Lightformer>` (`SiteEnvironment.tsx`);
   - Compilação síncrona/assíncrona de programas WebGL pesados (`MeshPhysicalMaterial` com `transmission` + `ContactShadows` 512 px) na GPU integrada `Intel(R) UHD Graphics` antes de completar os `4` quadros (`FirstFrames`).
3. **Outros ~1,92 s** pertencem exclusivamente à coreografia de abertura da cortina no `SiteLoader`.

### Recomendações (não executadas nesta missão por limite de escopo)

1. Reduzir a duração da cortina pós-`ready` (`1,92 s -> ~0,8 s`) libera ~1,1 s imediatos sem risco gráfico.
2. Pré-gerar/cachear mapa de ambiente em KTX2/cube pré-filtrado em vez de rodar PMREM em tempo real sobre HDRI de `1,58 MB` a cada visita.
3. Reduzir `FirstFrames` de `4` para `2` quadros ou pré-compilar materiais com tela reduzida / HDRI `512px` quando o hardware integrado for detectado.

---

## 3. Lista de Problemas Classificados por Gravidade

| ID | Sev. | Descrição | Status / Observação |
|---|---|---|---|
| `AUD-01` | **P1** | Abertura inicial desktop em **`7,95–8,47 s`** (`~5,5 s` em GPU/PMREM/shaders + `~1,92 s` de cortina) | Diagnosticado com evidência; otimização adiada fora do escopo F3.7A |
| `AUD-02` | **P1** | Ausência de medição em **celular físico real** (`ERR-0042` aberto) | `390×844` e `360×800` testados apenas por emulação desktop |
| `AUD-03` | **P1** | Desempenho desktop `1440×900` em GPU integrada Intel UHD permanece em mediana **`29,9–30,0 FPS`** (`p99 66,7–83,4 ms`) | Típico de vidro transmissivo em IGP em resolução alta; registrar para revisão futura |
| `AUD-04` | **P1** | Vulnerabilidades de dependências npm (`ERR-0039`) | Mantidas abertas por regra até a fase F8 |
| `AUD-05` | **P2** | Em `360×800` na seção `#final`, a borda superior da tampa aproxima-se da zona inferior desfocada do título `"Torne seu dia mais saboroso."` | Sem corte reto nem ilegibilidade do texto, mas pode receber ajuste fino de distância/altura se Samuel desejar |
| `AUD-06` | **P2** | `app/layout.tsx` global (herdado do Fizzi) injeta `bg-yellow-300`, `Alpino-Variable.woff2` e `FizziShell` na rota `/vitaminas` | Obriga `VitaminasSitePage.tsx` a sobrescrever `body.style.background` e `overflowX = "clip"` na montagem |
| `AUD-07` | **P2** | Cabeçalho (`SiteHeader`) sobe ao rolar e permanece oculto quando o usuário está próximo ao rodapé | Comportamento intencional da navegação por seções, mas links de topo não ficam visíveis até subir |
| `AUD-08` | **P3** | `vitaminasConfig.ts` exibe `"2,63 MB"` (desktop) e `"2,18 MB"` (mobile), enquanto o GLB desktop otimizado transfere `1.247,9 KB` (`1,25 MB`) | Divergência apenas informativa de rótulo no laboratório |
| `AUD-09` | **P3** | Avisos de build: `caniuse-lite is outdated` e `[DEPRECATED] Default export` de `zustand` | Sem erro de execução; atualização adiada para manutenção geral/F8 |
| `AUD-10` | **P3** | Pequena proximidade residual das trajetórias (`0.15–0.24` documentada na F3.7) | Invisível nas capturas comerciais; preservar registro histórico |
