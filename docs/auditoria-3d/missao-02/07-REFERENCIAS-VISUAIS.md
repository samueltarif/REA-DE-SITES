# 07 — Coleta e Análise de Referências Visuais

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Diretório das Capturas** | `D:\REA SITES\docs\auditoria-3d\missao-02\evidencias\` |
| **Ferramentas Utilizadas** | `playwright` (`browser_resize`, `browser_navigate`, `browser_evaluate`, `browser_take_screenshot`), `read_file` (inspeção visual direta), `rea` (`compare_web_screenshots` auditado via schema) |
| **Nota Ética** | Capturas obtidas exclusivamente para análise técnica e estética privada; proibida redistribuição ou cópia de layouts proprietários |

---

## 1. Catálogo Completo das Capturas Coletadas

| Arquivo (`evidencias/`) | Experiência / URL | Viewport | Estado Observado | Tamanho |
|---|---|---|---|---:|
| `copper-desktop-hero.png` | `copper.lumette.ai` | `1440×900` | Hero: ferramentas flutuantes (chave grifo, chave inglesa, válvula esfera latão, **manômetro analógico**, maçarico c/ chama azul) e tubos de cobre | 1.625 KB |
| `copper-desktop-pipes.png` | `copper.lumette.ai` | `1440×900` | Scroll `28%`: tubos de cobre cortando lajes com marcações técnicas | 1.385 KB |
| `copper-desktop-burst.png` | `copper.lumette.ai` | `1440×900` | Scroll `56%`: câmera de esgoto (`C&M CAM-1`, `50.7 FT`) com distorção barril, aberração cromática e HUD comercial | 1.370 KB |
| `copper-desktop-pegboard.png` | `copper.lumette.ai` | `1440×900` | Scroll `96%`: painel perfurado final c/ contorno laranja onde válvula, manômetro e conexões encaixam junto ao formulário | 1.027 KB |
| `copper-mobile-hero.png` | `copper.lumette.ai` | `390×844` | Hero responsivo mobile | 360 KB |
| `calibre-desktop-hero.png` | `calibre.lumette.ai` | `1440×900` | Hero: caixa titânio escovado, chanfros luminosos, engrenagens de latão, rubis, telemetria lateral | 1.425 KB |
| `calibre-desktop-blueprint.png` | `calibre.lumette.ai` | `1440×900` | Hero em modo **Blueprint (X-ray)** via `window.__calibre.toggleXray()`, exibindo todas as arestas e dentes reais | 1.571 KB |
| `calibre-desktop-exploded.png` | `calibre.lumette.ai` | `1440×900` | Scroll `65%` / movimento ativo (`Reserve 25:11:58`, `Amplitude 233°`, `21,600 vph`): vista de anatomia | 1.279 KB |
| `calibre-mobile-hero.png` | `calibre.lumette.ai` | `390×844` | Hero responsivo mobile | 350 KB |
| `nadir-desktop-hero.png` | `aevion.lumette.ai` | `1440×900` | Hero: drone LiDAR sobre nuvem de pontos da ponte, feixe laser no gimbal e cards editoriais abaixo | 1.565 KB |
| `nadir-desktop-teardown.png` | `aevion.lumette.ai` | `1440×900` | Scroll `65%`: vista explodida em estúdio claro (`Precision at the core`) com 23 subpeças e callouts `01`–`06` | 217 KB |
| `sola-desktop-hero.png` | `sola.lumette.ai` | `1440×900` | Hero comercial: tigela 3D flutuando sobre fundo amarelo solar + fitas de suco + marca em baixo-relevo | 1.052 KB |
| `sola-desktop-builder.png` | `sola.lumette.ai` | `1440×900` | Scroll `68%`: configurador interativo de tigela em 3D | 779 KB |
| `stamen-desktop-hero.png` | `stamen-377574d8.base44.app` | `1440×900` | Hero: buquê em vaso cerâmico salpicado com sombra de janela projetada na parede | 371 KB |
| `stamen-desktop-macro.png` | `stamen-377574d8.base44.app` | `1440×900` | Scroll `78%`: close-up da flor *Cosmos* com veios translúcidos e pétalas flutuando | 1.082 KB |
| `shoyu-desktop-hero.png` | `shoyu-c9048102.base44.app` | `1440×900` | Hero noturno: tigela laqueada raimon, macarrão no hashi, toppings suspensos e bokeh de rua | 1.640 KB |

---

## 2. Análise Visual Direta: Qualidade Estética vs Similaridade Técnica

A inspeção visual direta dos PNGs acima confirma lições críticas para o nosso projeto industrial:

1. **Estética vs Engenharia Técnica em `Copper & Main` (`copper-desktop-hero.png` e `pegboard.png`)**:
   - **Qualidade Estética**: Excelente composição entre tipografia editorial branca sobre bloco azul-marinho e objetos metálicos iluminados por contraste quente/frio.
   - **Observação Técnica Crítica para o Nosso Piloto**: O manômetro que flutua no canto inferior direito de `copper-desktop-hero.png` funciona perfeitamente como adereço de contexto a média distância, mas se fosse o **protagonista único em macro**, suas bordas de caixa e conexões precisariam de maior refinamento CAD/chanfros e mostrador em `1024–2048 px` — confirmando por que nossa PoC exige referências metrológicas reais do manômetro!
2. **Precisão Visual em `Calibre` (`calibre-desktop-hero.png` vs `blueprint.png`)**:
   - A comparação visual entre a renderização PBR e o modo *blueprint* explica o porquê do realismo: as múltiplas linhas de chanfro na caixa e nos ponteiros visíveis no *blueprint* são exatamente as superfícies inclinadas que capturam os highlights contínuos de estúdio na versão PBR.
3. **Legibilidade na Vista Explodida Clara (`nadir-desktop-teardown.png`)**:
   - Fundo branco limpo + sombra de contato suave + peças isoladas com espaçamento generoso e badges numerados `01`–`06` alinhados à lista lateral tornam o produto compreensível em menos de 2 segundos.

---

## 3. Validação do Pipeline REA `compare_web_screenshots` e Limitações Observadas

- **Verificação realizada**: Os hashes SHA-256 de `calibre-desktop-hero.png` (`90c04d...`, `1.425.950` bytes) e `calibre-desktop-blueprint.png` (`b0d91a...`, `1.571.689` bytes) foram calculados e o contrato `C:\Users\<usuario>\.gemini\antigravity\mcp\rea\compare_web_screenshots.json` foi auditado.
- **Limitação empírica documentada**:
  1. A ferramenta MCP `compare_web_screenshots` exige os buffers PNG completos em `data_base64` inline no JSON da requisição (o que somaria ~4 MB de strings base64 inline apenas para duas imagens `1440×900`), tornando-se inviável via chamada MCP direta para PNGs em resolução cheia sem recorte prévio ou sem originá-los diretamente de `capture_web_screenshot` via CDP.
  2. Ao tentar invocar a CLI `node D:\Ferramentas\rea\scripts\rea.mjs compare-web-screenshots` no terminal sandboxed, o sandbox bloqueou a leitura de `D:\Ferramentas\rea\scripts\lib\cli-process-environment.mjs` (`EPERM: operation not permitted`) por estar fora da pasta `D:\REA SITES`.
  - **Recomendação para a Missão 03/QA**: Em pipelines futuros de regressão visual, usar Playwright (`toHaveScreenshot`) localmente ou redimensionar/conectar `capture_web_screenshot` + `compare_web_screenshots` via endpoint CDP dentro dos limites de transporte MCP.
