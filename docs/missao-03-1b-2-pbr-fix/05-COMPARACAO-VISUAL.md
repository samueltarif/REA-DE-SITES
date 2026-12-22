# 05 — Comparação Visual (Blender Cycles AgX e Navegador WebGL)

## 1. Condições idênticas de renderização no Blender

O script [`render_pbr_comparison.py`](file:///D:/REA%20SITES/3d-toolchain/scripts/validation/render_pbr_comparison.py) importou os GLBs originais (`backups/library-glb/`) e os de staging (`staging/`) na mesma cena Cycles AgX (`studio_small_09_2k.hdr`, `exposure=-0.10`, softboxes Key/Rim/Fill e câmeras Hero/Macro travadas).

### Achados observados nos renders e pranchas (`comparativos/*.png`)

1. **`flange-demo`** ([`comp-blender-flange-demo.png`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/comparativos/comp-blender-flange-demo.png)):
   - *Antes*: superfície superior quase preta por normal inválido `(0,0,0)` e lateral com espelho cromado extremo (`roughness=0`).
   - *Depois*: aço inox escovado claro e legível na face principal, sulcos lineares e anel concêntrico usinado perfeitamente visíveis no macro.
2. **`valve-demo`** ([`comp-blender-valve-demo.png`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/comparativos/comp-blender-valve-demo.png)):
   - *Antes*: flanges entrada/saída apareciam como blocos pretos espelhados; corpo de bronze refletia o fundo como cromo escuro; borracha da alavanca refletia espelhada.
   - *Depois*: bronze fundido acetinado granuloso (`roughness ~0.41`), flanges em inox escovado com reflexão natural (`~0.29`), castelo em latão usinado dourado (`~0.28`), esfera polida e alavanca vermelha com textura fosca de borracha técnica (`~0.70`).
3. **`valve-demo-blender-ref`** ([`comp-blender-valve-demo-blender-ref.png`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/comparativos/comp-blender-valve-demo-blender-ref.png)):
   - *Antes*: peças colapsadas na origem (bug de `export_valve_demo.py` l.79) e flanges espelho preto.
   - *Depois*: montagem íntegra em staging com flanges inox legíveis (embora artefatos geométricos da alavanca permaneçam visíveis porque a geometria não foi alterada nesta missão).
4. **Zoom direto dos mapas individuais**: [`comp-mapas-flange.png`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/comparativos/comp-mapas-flange.png) e [`comp-mapas-valve.png`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/comparativos/comp-mapas-valve.png) comprovam a transição visual de retângulos `100%` pretos para normal maps azul-lavanda (`+Z`) e mapas de rugosidade calibrados.

## 2. Validação real no navegador (`premium-web-lab` em `127.0.0.1:3000`)

Executada por [`verify_browser_pbr.mjs`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/testes/verify_browser_pbr.mjs) no Chromium Playwright (`1440x900`, `DPR=1`, renderer **`ANGLE Vulkan SwiftShader`** — renderização por software CPU, não GPU física dedicada), usando `page.route` para injetar os GLBs de staging sem alterar arquivos de produção:

- **`/experience/valvula-pro`**: carregamento sem erros (`errors=[]`), órbita e zoom funcionais, seleção da esfera `Valve_ControlBall`, corte interno (`Corte Interno`), efeitos VFX simultâneos (Água + Gás + Vapor), vista explodida (`100%`) e persistência confirmada do modo **`ultra`** após recarga (`F5`). Visualmente ([`comp-navegador-antes-depois.png`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/comparativos/comp-navegador-antes-depois.png)), o bronze e os flanges perderam o aspecto escuro/espelhado, tornando a válvula legível sob a iluminação escura comercial.
- **`/lab/cad-showcase`**: interceptação do `flange-demo.glb` de staging com carregamento estável (`errors=[]`), escala preservada (`180 x 43 x 180 mm`, `4` malhas, `49.522` tris) e acabamento escovado metálico real na peça.

*Nota*: A aprovação estética definitiva e eventual paridade com as referências Lumette dependem da inspeção humana direta em GPU real através do comparador local em `http://127.0.0.1:3025`.
