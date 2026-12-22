# 08 — Primeira Experiência Comercial Premium (`/experience/valvula-pro`)

## 1. Direção Artística e Separação dos Laboratórios
A rota isolada `/experience/valvula-pro` (`D:\REA SITES\premium-web-lab\app\pages\experience\valvula-pro.vue`) foi construída com linguagem editorial e comercial distinta dos laboratórios técnicos (`/lab/*`), preservando os laboratórios originais intactos e adicionando navegação bidirecional pelo cabeçalho:

- **Estética e Tipografia**: fundo escuro `#090b10` com acentos em bronze/latão técnico (`#d6b685`) e tipografia editorial contrastada por metadados em mono (`AUREA FLOW // V-08`), sem cartões genéricos de SaaS, sem gradientes decorativos ou vídeos substituindo a geometria 3D.
- **Sticky Viewport no Desktop**: coluna esquerda `lg:sticky lg:top-[46px] lg:h-[calc(100vh-46px)]` com container raiz utilizando `overflow-x-clip` (correção aplicada após detecção visual em `comercial-gas-vapor.png` de que `overflow-x-hidden` desativava o `sticky` no Chromium).
- **Diretor Cinematográfico Orientado a Dados (`commercialCameraDirector.ts`)**: interpola 5 capítulos (`01` a `05`) de câmera (`position`, `target`, ajuste de aspecto desktop/mobile), explosão, corte interno, abertura e camadas VFX com rolagem suave via Lenis (`useLenisScroll()`).

---

## 2. Capítulos Narrativos e Interatividade Real
1. **`01 // SÉRIE V-08 · CONCEITO DEMONSTRATIVO`**: apresentação hero da válvula conceitual montada com 9 peças físicas e escala métrica real (`227 × 170 × 104 mm`).
2. **`02 // ARQUITETURA DE MONTAGEM`**: transição orbital distanciada (`distanceScale: 1,82`) com explosão sequencial não-colidente de todas as 9 peças.
3. **`03 // VFX · DINÂMICA DE LÍQUIDOS`**: abertura do corte interno (`Valve_CutawayCap` recuado/ocultado) e escoamento contínuo de água GLSL com microbolhas acoplado à abertura `0%–100%`.
4. **`04 // VFX · REPRESENTAÇÃO ILUSTRATIVA`**: fluxo de gás com partículas gaussianas e linhas de corrente + aviso transparente *"Gás: representação ilustrativa (não CFD)"* + pluma ascendente de vapor/condensação.
5. **`05 // ESPECIFICAÇÃO E CONTATO`**: quadro transparente de dados conceituais e botão de chamada para ação (`Solicitar Proposta Técnica Demo`).

Além do scroll bidirecional (avanço e reversão contínua), o usuário pode assumir o controle livre a qualquer instante pelo `ExperienceControlsDock.vue`:
- Botões `Desmontar`, `Montar` e `Corte Interno`.
- Sliders de `Explosão (0–100%)`, `Abertura Válvula (0–100%)` e `Densidade Gás (10–100%)`.
- Ativação independente das camadas `Água (Shader)`, `Gás (Ilustrativo)` e `Vapor / Névoa`.
- Seleção direta de qualquer um dos 9 componentes com destaque emissivo e *callout* descritivo (`selected-part-callout`).

---

## 3. Acessibilidade, Responsividade e Transparência
- **Modal de Orçamento (`QuoteDrawerModal.vue`)**: operado exclusivamente em memória local com aviso explícito de que nenhum dado é enviado a servidores externos e fechamento via tecla `Esc`.
- **Navegação por Teclado**: setas `ArrowUp` e `ArrowDown` percorrem capítulos quando o modal está fechado; cartões possuem `tabindex="0"` e suporte a `Enter`.
- **Preferência de Movimento Reduzido (`prefers-reduced-motion: reduce`)**: desativa a sincronização automática de câmera por scroll ao montar a página (`Controle Livre`), validado via E2E.
- **Fallback Sem WebGL**: verifica `detectWebGLSupport()` e captura falhas de inicialização do `StudioEngine`, exibindo o alerta acessível `webgl-fallback` no lugar do `<canvas>`.
- **Mobile (`390×844`)**: verificado via `comercial-mobile.png` e teste E2E com `scrollWidth <= clientWidth` (zero overflow horizontal).
