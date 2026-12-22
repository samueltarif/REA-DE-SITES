# Resumo Executivo — M-F3.1A (Laboratório de Realismo 3D)

**Produto:** `S. Tarif — Vitaminas em Gomas` (projeto demonstrativo fictício em pt-BR)  
**Missão:** `M-F3.1A` (subetapa experimental extraordinária da `F3`, autorizada por `APR-0016`)  
**Executor:** `Antigravity` · **Orçamento adicional:** `R$ 0,00`  
**Status atual:** Concluída tecnicamente com inspeção visual por ciclos; **aguarda revisão visual humana de Samuel Tarif** (`M-F3.1` e `M-F3.1A` sem autoaprovação; `F3.2` permanece **não autorizada**).

---

## 1. O que foi produzido

- **Mestres `.blend` editáveis (`D:\REA SITES\experimentos-3d\f3-1a-realismo\blend\`):**
  - `ciclo01_geometria_mestre.blend` (frasco ampulheta físico com cavidade real, base espessa côncava, rosca helicoidal verdadeira no gargalo e rosca interna na tampa).
  - `ciclo02_materiais_mestre.blend` (vidro refrativo, cromo espelhado, prata acetinada CC0 `Metal032`, rótulo lavanda metálico `2725×540` com *hot-stamping* violeta `S. Tarif / Vitaminas em Gomas`, 4 geometrias × 3 materiais de gomas com microbolhas internas e morango isolado validado).
  - `ciclo03_iluminacao_e_agua_mestre.blend` (estúdio virtual contínuo com 3 setups `A` Porcelana, `B` Lavanda e `C` Violeta escuro usando HDRIs CC0 Poly Haven, água 3D contínua sem borda retangular, respingos em arco e microgotas no vidro).
  - `ciclo04_composicao_publicitaria_mestre.blend` (composição publicitária integrada `1920×1080` e vertical mobile `1080×1920`).
- **13 scripts Python modulares (`<= 196` linhas cada):** em `D:\REA SITES\experimentos-3d\f3-1a-realismo\scripts\`.
- **16 renders obrigatórios (`01` a `16`) + comparativos `Antes & Depois`:** em `D:\REA SITES\docs\missao-f3-1a-realismo-3d\renders\` e `comparativos\`.
- **Galeria HTML navegável:** [galeria.html](file:///D:/REA%20SITES/docs/missao-f3-1a-realismo-3d/galeria.html) (pt-BR integral, ampliação em lightbox, abas por ciclo/iluminação e assinatura `"Design e desenvolvimento por S. Tarif"`).

## 2. Verificado vs. Proposta Pendente de Decisão

- **VERIFICADO localmente em Cycles CPU (`Intel Core i5-1035G1`, OIDN, AgX):**
  - Geometria fechada com topologia limpa, rosca helicoidal real e cavidade física de vidro sem interpenetrações na distribuição das gomas.
  - Substituição integral da estética vetorial simplificada (`ERR-0062`) por transparência física de vidro, *Volume Absorption* rubi nas gomas, aquênios escavados nos morangos, água 3D e integração ponta a ponta (`REQ-AMB`).
  - Inspeção visual real com `read_file` em cada ciclo corrigindo: exposição/corte do clay (Ciclo 01), placa traseira refratada, gomas leitosas e morango invertido (Ciclo 02), polpa de corte/ondas rígidas (Ciclo 03) e corte de FOV em `1920×1080` + reflexo do painel negativo no piso (Ciclo 04).
- **PROPOSTA PENDENTE DE APROVAÇÃO HUMANA (Samuel Tarif):**
  - Aprovação da direção visual tridimensional produzida em `15-composicao-publicitaria-completa.png` e `16-composicao-vertical-celular.png` (iluminação **B — Lavanda cinematográfica** como principal, **C** como destaque dramático e **A** para seções claras) para então destravar eventual início da `F3.2` mediante autorização explícita.

## 3. Limitações Reais e Riscos

1. **Hardware sem GPU compatível (`Cycles CPU`):** renderização final `1920×1080` e `1080×1920` levou ~4–5 min por quadro em `48` samples; manter `preview` econômico antes de escalar resolução.
2. **Blender MCP desconectado (`127.0.0.1:9876`):** produção executada com reprodutibilidade via `blender.exe -b -P`.
3. **Diferença Cycles vs. WebGL (detalhada em `03-AVALIACAO-WEBGL-E-LICENCAS.md`):** gomas volumétricas, morangos de alta densidade e respingos exigirão retopologia, *baking* de mapas normais/AO, `InstancedMesh` e shaders dedicados em Three.js/R3F nas fases `F3.3–F3.7`.
