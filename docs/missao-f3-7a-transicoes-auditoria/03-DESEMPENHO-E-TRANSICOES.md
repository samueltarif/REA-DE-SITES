# Relatório de Desempenho, Transições e Validação em Produção

**Ambiente de teste:** `next start` (`127.0.0.1`), Chromium Playwright headless com aceleração por hardware **ANGLE `Intel(R) UHD Graphics Direct3D11`** (GPU física integrada no desktop; resoluções móveis testadas via emulação de viewport + toque sobre a mesma GPU desktop).

---

## 1. Comparativo de Desempenho Antes × Depois dos Desfoques

### 1.1 Mesmo roteiro discreto (`audit_f3_7.mjs`: 41 saltos de rolagem ida e volta)

| Cenário / Métrica | Antes (`audit-antes.json`, sem blur) | Depois (`audit-depois.json`, com véus `backdrop-filter` localizados) | Variação |
|---|---|---|---|
| **Desktop `1440×900` — Mediana quadro / FPS** | `33,3 ms` / **`30,0 FPS`** | `33,3 ms` / **`30,0 FPS`** | `0%` (neutra) |
| **Desktop `1440×900` — p99 / >33 ms / >50 ms** | `50,1 ms` / `35` / `6` | `66,7 ms` / `54` / `5` | Estável (`>50 ms` reduziu de 6 para 5) |
| **Mobile emulado `390×844` — Mediana quadro / FPS** | `16,7 ms` / **`59,9 FPS`** | `16,7 ms` / **`59,9 FPS`** | **`0%` (manteve 60 FPS nominais)** |
| **Mobile emulado `390×844` — p99 / >33 ms / >50 ms** | `66,6 ms` / `25` / `6` | `33,4 ms` / `2` / `0` | **Melhora** (`0` engasgos >50 ms) |
| **Abertura até cortina sumir (Desktop)** | `8.466 ms` (`dcl 299 ms`) | `7.952 ms` (`dcl 65 ms`) | `-514 ms` |
| **Erros de console / página** | `0` | `0` | Sem erros |

### 1.2 Rolagem contínua (`capture-report.json`: RAF suave lenta 7 s e rápida 1,8 s)

- **Desktop `1440×900`:**
  - Rolagem lenta descida (7 s, `184` quadros): mediana `33,4 ms` (`29,9 FPS`), `p99 83,2 ms`, `over50: 20`.
  - Rolagem rápida subida (1,8 s, `46` quadros): mediana `33,4 ms` (`29,9 FPS`), `p99 50,1 ms`, `over50: 3`.
  - Retorno exato ao topo: `scrollYAtTop = 0`.
- **Mobile emulado `390×844`:**
  - Rolagem lenta descida (7 s, `391` quadros): mediana `16,7 ms` (**`59,9 FPS`**), `p99 33,4 ms`, `over33: 6`, `over50: 1`.
  - Rolagem rápida subida (1,8 s, `89` quadros): mediana `16,7 ms` (**`59,9 FPS`**), `p99 33,4 ms`, `over33: 0`, `over50: 0`.
  - Retorno exato ao topo: `scrollYAtTop = 0`.

> **Observação obrigatória de hardware:** os valores de `390×844` e `360×800` refletem **emulação móvel executada sobre a GPU integrada do desktop**; o desempenho em smartphone físico real permanece pendente (`ERR-0042`).

---

## 2. Validação nas 6 Resoluções Obrigatórias (`capture-report.json`)

Todas testadas em `http://127.0.0.1:3148/vitaminas` (build de produção final):

| Resolução | Tipo | Overflow horizontal | Idioma | Assinatura rodapé | `--bg` no rodapé | Erros |
|---|---|---|---|---|---|---|
| `1920×1080` | Desktop | `false` (`1920 / 1920`) | `pt-BR` | `Design e desenvolvimento por S. Tarif` (`21 px`) | `#baa8d7` -> bridge `#241340` | `0` |
| `1440×900` | Desktop | `false` (`1440 / 1440`) | `pt-BR` | `Design e desenvolvimento por S. Tarif` (`21 px`) | `#a590c9` -> bridge `#241340` | `0` |
| `1366×768` | Desktop | `false` (`1366 / 1366`) | `pt-BR` | `Design e desenvolvimento por S. Tarif` (`21 px`) | `#977fc0` -> bridge `#241340` | `0` |
| `768×1024` | Tablet/Mob | `false` (`768 / 768`) | `pt-BR` | `Design e desenvolvimento por S. Tarif` (`21 px`) | `#947abd` -> bridge `#241340` | `0` |
| `390×844` | Mobile | `false` (`390 / 390`) | `pt-BR` | `Design e desenvolvimento por S. Tarif` (`21 px`) | `#9177bc` -> bridge `#241340` | `0` |
| `360×800` | Mobile | `false` (`360 / 360`) | `pt-BR` | `Design e desenvolvimento por S. Tarif` (`21 px`) | `#947bbe` -> bridge `#241340` | `0` |

Testes adicionais confirmados em `capture-report.json`:
- **Navegação por links (`1440×900`):** clique em `#sabor` pelo rodapé e `#kits` pelo cabeçalho deslocou a história continuamente (`s` em trânsito `2.55` e `4.87` após `900 ms`).
- **Movimento reduzido (`prefers-reduced-motion: reduce`):** `reducedMotion.prefersReduced = true`, entrada imediata sem erros, capturada em `validacao/reduced-motion-1440-hero.png`.

---

## 3. Verificação Visual das Transições e Requisitos Universais (ADR-0025)

- **Inspeção visual (`comparativos/comp-*.png` e `validacao/*.png`):**
  - Cortes horizontais abruptos em `Sabor`, `Ingredientes`, `Gomas`, `Dúvidas`, `Ritual` e `Final` **foram eliminados** no desktop e no celular, substituídos por névoa progressiva com preservação integral da nitidez dos textos e dos botões (`Escolher meu kit` e `Voltar ao início` em `z-[3]` acima da ponte do rodapé em `z-[2]`).
  - Trilho lateral `ProgressRail` reduzido a marcadores minimalistas que desaparecem ao alcançar o rodapé.
- **Verificador estático (`verificar_estatico.py`):**
  - `Arquivos analisados: 136 · resultado geral: PASS` (`REQ-IDI-02`, `REQ-ASS-01/02`, `REQ-IDI-01/11`).
- **Verificador em execução (`verificar_execucao.mjs` em `http://127.0.0.1:3149/vitaminas`):**
  - `Resultado geral: PASS` — desktop e celular com `lang="pt-BR"`, assinatura dentro de `<footer>`, visível após rolagem, fonte `14px`, opacidade `1`, **contraste `15.38:1`** (mínimo `4.5:1`).
- **Testes automatizados (`npm run check:lines`, `npm run typecheck`, `npm run test:unit`, `npm run build`):**
  - `check:lines`: PASS (`129` arquivos lógicos `<= 200` linhas).
  - `typecheck`: PASS (`0` erros).
  - `test:unit`: PASS (`35/35` testes aprovados).
  - `next build`: PASS (`13/13` rotas geradas).
- **Regressão `/lab/vitaminas`:** carregado em `1440×900` com `hasCanvas: true`, `lang: "pt-BR"`, `errors: 0`.
