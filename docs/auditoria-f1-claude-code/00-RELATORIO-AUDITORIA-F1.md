# Auditoria independente da M-F1 (F1 — Estabilização local do motor Fizzi)

> Auditor: Claude Code · 2026-12-17 · pedido: PRM-0014 (Samuel Tarif) · executor auditado: Antigravity.
> Base de comparação: commit local `8c5fe5d` do `premium-react-engine`.
> Esta auditoria é validação técnica de IA. **Não é aprovação de Samuel.** Nenhum código gráfico foi alterado,
> nenhum commit, push, deploy, atualização de dependência ou promoção de GLB foi feito.

## 1. Resultado em uma frase

As correções declaradas pela F1 conferem e não quebraram nada verificável; ficam três problemas reais
(travamento único na primeira rolagem, inglês em SVG e rótulos não detectado pelos verificadores, licença dos
HDRIs só presumida), nenhum deles impede a F3 se as regras do plano da F3 forem seguidas.
**Recomendação: aprovar a F1 com ressalvas** (decisão exclusiva de Samuel).

## 2. O que foi verificado e como

| Item | Resultado | Evidência |
|---|---|---|
| Diff contra `8c5fe5d` | 21 arquivos alterados (+116/−101 linhas sem contar fim de linha) e 1 novo (`public/textures/cloud.png`). Mudanças: textos pt-BR, `lang`, `og:locale`, assinatura, `data-testid` do carrossel, correção de cor do fundo, textura local das nuvens. `CircleText.tsx` teve o fim de linha do arquivo inteiro trocado (diff aparente maior que o real). | `git diff -w --ignore-cr-at-eol 8c5fe5d` |
| Arquitetura | Sem arquivos novos de lógica, sem mudança de estrutura, rotas ou dependências (`package.json` intacto). | diff |
| Materiais | **Nenhuma alteração de material.** `materialRegistry.ts` só trocou nomes e descrições dos sabores. | diff |
| GSAP / ScrollTrigger | `Hero`: `overwrite:"auto"` trocado por `immediateRender:false` + `onLeaveBack`/`onScrubComplete` que forçam `#FDE047`. `SkyDive`: tween de cor saiu da timeline com scrub e virou callbacks `onEnter`/`onEnterBack`/`onLeaveBack`. Funciona, mas acopla as duas seções: o `onLeaveBack` do SkyDive decide a cor da Hero por `scrollY < 0,4 × innerHeight` (frágil a mudança de layout). Aceitável para a base; na F3, centralizar a cor de fundo num único controlador. | diff |
| Reversibilidade | 24 passagens completas de descida e subida (2 execuções × 2 telas × 6 passes): o fundo voltou a `rgb(253, 224, 71)` no topo em **todas** e terminou em `rgb(192, 240, 245)` no fim. ERR-0040 confirmado como corrigido. | `metricas/rolagem-execucao-1.json`, `-2.json` |
| Dependências externas | Nuvem local (`/textures/cloud.png`, CC0 do `pmndrs/drei-assets`) e `texture=` apontando para ela no código. Não contei requisições de rede por conta própria; o Antigravity registrou 0 externas. ERR-0053 confirmado pelo código. | diff, relatório do Antigravity |
| Responsividade | Não remedida por mim além de 1440×900 e 390×844. Sem rolagem horizontal segundo o Antigravity (6 telas). Abertura mobile sem produto: ver ERR-0055. | `metricas/f1-validacao-pos-correcoes.json` (Antigravity) |
| Assinatura | Texto exato no `Footer.tsx`, dentro do rodapé. Verificador estático PASS (reexecutado). | `verificar_estatico.py` |
| Tradução | Interface HTML traduzida. **Falha** em SVG vetorizado e nos 5 rótulos das latas (ERR-0057). | `CircleText.tsx`, `public/labels/*.png` |
| Testes | Reexecutados por mim: `check:lines` PASS (59 arquivos ≤ 200), `typecheck` PASS, `test:unit` 7/7, verificador estático PASS. **Não** reexecutei `build` nem `test:e2e` (sobrescreveriam `.next` e as evidências do Antigravity); usei o build existente (BUILD_ID 10:16:40, posterior à última edição de código, 10:15:22). | saídas no terminal |
| Licenças | Inventário do Antigravity correto para código, Draco, nuvem e fonte (achado útil: Alpino é ITF/Fontshare, não Apache). HDRIs: ver ERR-0058. GSAP: ver ERR-0060. | `02-INVENTARIO-LICENCAS-FIZZI.md` |
| Projetos anteriores | Nenhum arquivo modificado depois do início da F1 (09:33) em `premium-web-lab/app`, `premium-web-lab/public`, `shared-engine`, `projetos`, `templates`, `ferramentas`, `legado`. `git fsck` do motor OK; `8c5fe5d` intacto. | `find -newermt` |

## 3. Achados do ChatGPT (A a F)

### A. Rolagem — o problema permanece, reduzido a um travamento único (ERR-0054)

Medi em servidor isolado (`next start` em 127.0.0.1:3120, build atual), Chromium com janela na GPU física
Intel UHD (ANGLE D3D11), rolagem contínua de 40 px a cada 16 ms, duas execuções completas:

| Cenário | 1440×900 pior quadro | 390×844 pior quadro | Quadros > 50 ms | p95 |
|---|---|---|---|---|
| Primeira navegação, primeira descida | 217 ms / 100 ms | 217 ms / 217 ms | 1 a 3 | 16,8 ms |
| Mesma página, segunda descida | 17 ms / 17 ms | 50 ms / 17 ms | 0 a 1 | 16,8 ms |
| Recarga com caches aquecidos | 19 ms / 100 ms | 18 ms / 63 ms | 0 a 2 | 16,8 ms |
| Todas as subidas | ≤ 34 ms | ≤ 33 ms | 0 | 16,8 ms |

- Fora do travamento, 95% dos quadros ficam em 16,8 ms (60 FPS). O "FPS mínimo 3,7" da baseline era um único
  quadro de 267 ms; hoje o pior é 100–217 ms, sempre em `scrollY` 2280–2360.
- **Causa com evidência:** o profiler do Chrome (CDP) atribui 229 ms de tempo próprio a `getProgramInfoLog`,
  chamado por `WebGLProgram.getUniforms` dentro de `renderBufferDirect` — é o three.js esperando o resultado
  da compilação/link de um shader na primeira vez que um material novo é desenhado. Tarefa longa de 202 ms no
  mesmo ponto; dois programas linkados no quadro do travamento. Não aparece na segunda passada (programas já
  compilados). Ou seja: compilação síncrona de shader, agora comprovada, não presumida.
- Recarga aquecida reduz mas não elimina (100 ms em uma das duas execuções): o cache de programas da GPU nem
  sempre evita a espera.
- Correção recomendada para a F3 (não aplicada aqui): `gl.compileAsync(scene, camera)` (three r167 suporta
  `KHR_parallel_shader_compile`) com todas as seções montadas antes de liberar a rolagem.
- Limite da medição: a média de FPS de algumas subidas saiu ~120 por duplicação do laço de medição; uso só p95
  e pior quadro, que não são afetados. Sem celular físico (ERR-0042 continua bloqueado).
- Custo secundário: 185 ms de `getBoundingClientRect` espalhados na passada (rastreamento das `View` do Drei);
  não causa travamento, mas é candidato a otimização.

### B. Abertura mobile sem produto (ERR-0055)
Confirmado na captura 390×844: logo, título, texto e botão; nenhum produto. Registrado como deficiência a
evitar e incluído na direção artística universal ("produto visível na primeira tela mobile").

### C. `all-cans-bunched.png` 2.091.717 bytes (ERR-0056)
Confirmado. Recomendação: AVIF/WebP via `next/image` com `srcset`, até 250 KB por imagem acima da dobra no
celular, e checagem automática de peso nas próximas ferramentas.

### D. "Love your gut / Love your life" no rodapé (ERR-0057, P1)
- **Por que não foi detectado:** o texto não existe como texto. `CircleText.tsx` desenha as letras como
  contornos (`<path d="…">`); só o `<title>` acessível foi traduzido. O `verificar_estatico.py` (ferramenta que
  eu mesmo criei na M-00.1B) procura 19 palavras de interface em nós de texto JSX; o `verificar_execucao.mjs`
  só confere `lang` e assinatura. Nenhum lê imagem, textura, contorno vetorial, canvas ou texto 3D.
- **Mais grave que o círculo:** os 5 rótulos `public/labels/*.png` aplicados nas latas 3D estão inteiros em
  inglês ("Prebiotic Soda", "Nutrition Facts", "Live Gutsy"). O "pt-BR integral" da F1 é falso para eles. Como
  são marca Fizzi e serão descartados na F3, não bloqueiam a F3, mas o verificador precisa da cobertura abaixo
  antes de qualquer site ser apresentado para aprovação.
- **Cobertura proposta (sem custo):**
  1. *SVG:* acusar `<svg>` com `<path>` sem `<text>` e com `<title>`/`aria-label` (texto vetorizado provável) e
     exigir declaração de idioma no inventário.
  2. *Imagens e texturas:* inventário obrigatório `ativos-com-texto.json` (arquivo, onde aparece, idioma, texto
     transcrito); o verificador falha se uma imagem em `public/` não estiver no inventário como "sem texto" ou
     "pt-BR".
  3. *Canvas e 3D:* extrair strings de `<Text>`/`Text3D`/troika e de `characters=` no código; e capturar cada
     seção em 1440×900 e 390×844 para OCR com Tesseract (gratuito; hoje não instalado — instalar exige
     autorização) ou, sem Tesseract, revisão visual registrada por captura.
  4. Mudar o rótulo do resultado de "PASS" para "PASS (somente texto HTML)" até a cobertura existir.

### E. Licenças dos HDRIs (ERR-0058)
- **Confirmado:** `lobby.hdr` e `field.hdr` são idênticos aos do repositório Apache-2.0 do curso Fizzi.
- **Não confirmado:** autor e licença individual. São HDR Radiance de 128×64 sem metadados; "origem Poly
  Haven típica" é suposição. Classificação correta: **licença presumida**.
- **Licença confirmada** existe para os 6 HDRIs da `biblioteca-3d/` (registro CC0 individual com página de
  origem Poly Haven). Regra para a F3: usar só esses.

### F. Checkpoint Git local da F1
Necessário. O motor tem 21 arquivos modificados e 1 pasta nova sem commit desde `8c5fe5d`; uma limpeza
acidental perderia a F1 inteira. Recomendo que Samuel autorize **um commit local** (sem push) da F1 antes de
a F3 alterar o motor. Não executado (PRM-0014 §9).

## 4. Problemas confirmados × adiáveis × impedimentos da F3

| Erro | Gravidade | Situação | Bloqueia a F3? |
|---|---|---|---|
| ERR-0054 travamento de shader | P2 | confirmado | Não; corrigir na F3 com pré-compilação |
| ERR-0057 verificador de idioma cego a SVG/imagens/3D | P1 | confirmado | **Bloqueia a aprovação** do Site 01, não o início: cobertura precisa existir antes de apresentar o site |
| ERR-0055 produto fora da 1ª tela mobile | P2 | confirmado | Não; requisito de design da F3 |
| ERR-0058 HDRIs com licença presumida | P2 | confirmado | Não, se a F3 usar só HDRIs da biblioteca |
| ERR-0059 alegações de saúde herdadas | P2 | confirmado | Não; nenhum texto do Fizzi vai para a F3 |
| ERR-0056 PNG de 2 MB | P3 | confirmado | Não |
| ERR-0060 licença GSAP x ferramenta sem código | P3 | risco | Não (só para comercializar automação) |
| ERR-0042 celular físico | — | continua bloqueado | Não; Samuel pode testar pelo procedimento do relatório 04 |
| ERR-0039 vulnerabilidades npm | — | preservado até a F8 | Não |

**Impedimentos reais para iniciar a F3:** nenhum técnico. Faltam só decisões de Samuel: aprovar a F1,
autorizar o commit local de checkpoint e emitir o approval record INICIO da F3.

## 5. Recomendação sobre a F1

Aprovar com ressalvas: correções ERR-0040, ERR-0053 e a assinatura estão comprovadas; testes conferem; nada
fora do escopo foi alterado. Ressalvas: o "pt-BR integral" e a "performance 60 FPS" declarados valem só
parcialmente (ERR-0057 e ERR-0054).

## 6. Arquivos desta auditoria

- `scripts/medir-rolagem.mjs` — medição fria/aquecida com instrumentação WebGL e tarefas longas.
- `scripts/perfilar-travamento.mjs` — atribuição por profiler CDP.
- `metricas/rolagem-execucao-1.json`, `metricas/rolagem-execucao-2.json`, `metricas/perfil-travamento.json`.
- Servidor de teste: `next start` em 127.0.0.1:3120, encerrado ao fim. O processo antigo do Antigravity na
  porta 3100 (PID 19396, anterior ao rebuild) não foi tocado.
