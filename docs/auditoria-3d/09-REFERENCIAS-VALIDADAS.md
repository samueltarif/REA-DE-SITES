# 09 — Investigação de Referências Adicionais (Domínios Industriais e Técnicos)

| Metadado | Valor |
|---|---|
| **Data da Investigação** | 2026-12-15 |
| **Foco Prioritário** | Válvulas industriais, manômetros, reguladores de pressão, instrumentação, equipamentos mecânicos, bombas industriais, engenharia de precisão |
| **Ferramentas Utilizadas** | `search_web`, `playwright` (navegação, avaliação de canvas, rede, console e DOM), `fetch` |
| **Critérios de Exclusão Aplicados** | Vídeos gerados por IA, sequências de imagens em scroll, templates genéricos, simuladores isolados sem experiência comercial, demos quebradas, links inacessíveis |

---

## 1. Metodologia e Critérios de Classificação

Para evitar falsos positivos comuns em galerias WebGL ("qualquer site com um modelo girando"), todos os candidatos encontrados via busca na web foram submetidos à inspeção real no navegador (Playwright/Fetch) segundo cinco exigências alinhadas ao padrão Lumette (`Sola`, `Calibre`, `Copper & Main`, `Nadir`):

1. **Domínio próprio ativo e funcional** (sem erro 404/DNS/quebra de cena).
2. **Renderização 3D em tempo real** (Three.js/WebGL/WebGPU real, não vídeo MP4 ou *image sequence*).
3. **Qualidade de materiais PBR, iluminação e geometria de precisão**.
4. **Interatividade dinâmica significativa** (vista explodida, manipulação, simulação física, configuração).
5. **Experiência comercial completa** (narrativa de marca, especificações técnicas, fluxos de conversão/cotação/agendamento, responsividade).

---

## 2. Registro Empírico dos Domínios Avaliados

| Candidato / Domínio | Segmento | Método de Inspeção | Resultado Técnico Real Observado | Classificação Final |
|---|---|---|---|---|
| `https://produktdemonstrator.3dit.de/beinlich/portfolio_20230628/?lang=en&pump=softex` | Bombas industriais, manômetros e medidores de vazão (Beinlich / e.holding / Verge3D) | `playwright` | Página carregou `v3d.js` e 15 tópicos, porém apresentou **erro interno** (`"Erro: Conteúdo da página não encontrado"`, `ID da página: -1`), **canvas `0×0` px** e **196 warnings no console**. Além disso, é um demonstrador isolado sem experiência comercial completa. | **EXCLUÍDO** (Demonstração quebrada + simulador isolado) |
| `https://www.versa-valves.com/` | Válvulas pneumáticas e atuadores industriais (configurador) | `playwright` | Retornou **HTTP 403** com barreira anti-bot Cloudflare (`"Executando verificação de segurança"`), `0` canvases. Não contornado conforme diretriz ética/segurança. | **INACESSÍVEL / BLOQUEADO** (Anti-bot Cloudflare — não avaliável automaticamente) |
| `https://www.wika.com/en-en/home.WIKA` | Manômetros, sensores de pressão e instrumentação industrial | `fetch` (`get_markdown_summary`) | Bloqueado por proteção Cloudflare (`"Just a moment... Enable JavaScript and cookies to continue"`). Sem vitrine 3D pública estilo Lumette identificada na busca. | **INACESSÍVEL / BLOQUEADO** |
| `https://www.pathrobotics.com/` | Robótica industrial / soldagem autônoma | `playwright` | Redirecionou para página de domínio estacionado (`Title: NameArena: pathrobotics.com`, 2 erros de console). | **EXCLUÍDO** (Domínio indisponível / estacionado) |
| `https://www.kubota.com/futurecube/` | Maquinário e engenharia industrial | `playwright` | Retornou **HTTP 404 Not found** (`canvases: []`). | **EXCLUÍDO** (Link quebrado / 404) |
| `https://experience.eau.veolia.fr/` | Infraestrutura hídrica / bombeamento (Veolia) | `playwright` | Falha de resolução DNS (`net::ERR_NAME_NOT_RESOLVED`). | **EXCLUÍDO** (Domínio inacessível) |
| `https://hublot.darkroom.engineering/` | Relojoaria mecânica de precisão (Darkroom Engineering) | `playwright` | **Live e funcional**: Three.js `r186`, canvas `929×861`, `0` erros no console, `0` vídeos. Contudo, exibe apenas texto mínimo (`"click anywhere for sound / darkroom.engineering"`), sem experiência comercial de produto completa. | **SECUNDÁRIO TÉCNICO** (Excluído da classificação principal comercial industrial por ser peça experimental sem fluxo comercial) |
| `https://www.chimera.audio/` | Simulador acústico / fluxo de ar em tempo real | `playwright` | **Live e funcional**: WebAssembly (`chimera-*.wasm`) + 3 canvases (`880×672`, etc.). Simulador técnico interativo impressionante, mas sem fluxo comercial B2B/industrial nem foco em hardware físico comercial. | **EXCLUÍDO** (Simulador isolado fora do escopo comercial) |
| `https://www.igloo.inc/` | Experiência de marca / 3D criativo | `playwright` | **Live e funcional**: Three.js `r165`, pipeline completo de **Draco WASM (`draco_decoder.wasm` + 18 arquivos `.drc`) e texturas comprimidas `.ktx2` (`10+` arquivos)**. Não pertence ao setor industrial/mecânico. | **SECUNDÁRIO DE PIPELINE** (Referência válida apenas para compressão Draco + KTX2, excluída da classificação industrial) |

---

## 3. Declaração Expressa sobre o Padrão de Mercado

> **DECLARAÇÃO EXPRESSA**:
> Após busca ativa e avaliação empírica no Playwright dos candidatos públicos disponíveis em domínio próprio nos segmentos priorizados (**válvulas industriais, manômetros, reguladores de pressão, instrumentação, equipamentos mecânicos, bombas industriais e engenharia de precisão**), **NENHUM site avaliado atingiu simultaneamente o padrão comercial completo, acabamento fotorrealista PBR, iluminação de estúdio, interatividade dinâmica em tempo real e fluidez narrativa das referências Lumette** (`Calibre`, `Copper & Main`, `Nadir`, `Sola`).

### O que explica essa lacuna no setor industrial?
1. **Fragmentação entre engenharia e web**: Fabricantes industriais (válvulas, manômetros, bombas) geralmente embutem visualizadores CAD pesados de terceiros ou configuradores B2B utilitários (como Verge3D/iframe legado ou portais protegidos), desconectados da narrativa da marca, tipografia editorial e performance mobile.
2. **Barreiras de acesso e obsolescência**: Diversas experiências premiadas de anos anteriores saíram do ar (404/DNS) ou ficaram atrás de bloqueios WAF/Cloudflare estritos.
3. **Oportunidade estratégica comprovada**: Combinar o rigor dimensional de um fabricante industrial real (CAD -> Blender -> GLB/KTX2 + peças paramétricas) com a direção cinematográfica, IBL de estúdio em código, shaders físicos e experiência comercial fluida observados em `Calibre` e `Copper & Main` posiciona este projeto **à frente do estado da arte público do mercado industrial**.
