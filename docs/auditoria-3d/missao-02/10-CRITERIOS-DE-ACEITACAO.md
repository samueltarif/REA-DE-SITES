# 10 — Critérios de Aceitação Técnicos e Estéticos

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Aplicação** | Todos os produtos e experiências 3D em `D:\REA SITES\premium-web-lab\` (iniciando pela PoC do Manômetro) |
| **Princípio Central** | **Testes automatizados não substituem a aprovação estética humana** |

---

## 1. Matriz de Critérios de Aceitação Obrigatórios (Seção 14)

| # | Critério Exigido | Verificação Objetiva / Técnica | Gate de Aprovação Humana |
|---|---|---|---|
| **1** | **Silhueta convincente** | Sobreposição ortográfica no `Geometry Lab` contra desenho técnico/foto sem desvios perceptíveis (`<= 1–2%` visual) | Aprovação visual frontal, lateral e 3/4 |
| **2** | **Proporções verificáveis** | `Box3` calculado em mm compatível com ficha técnica (`±0,5%`); diâmetro do aro, caixa e sextavado coerentes | Conferência das cotas exibidas no HUD do `Geometry Lab` |
| **3** | **Chanfros realistas** | Modo *Blueprint* exibe anéis/arestas de chanfro contínuos (`>= 0,3 mm`); bordas capturam filetes contínuos de luz sob órbita | Inspeção em close-up macro sem quinas cortantes "CG" |
| **4** | **Materiais fisicamente plausíveis** | `metalness` (`0,9–1,0` em metais; `0,0` em tintas/borracha/vidro); albedos metálicos sem escurecimento artificial; texturas de mostrador `>= 1024 px` nítidas | Conferência no `Material Lab` sob estúdio neutro e escuro |
| **5** | **Reflexos naturais** | PMREM com contraste real de softboxes e `envs.neutral` aplicado a aços/cromos sem contaminação quente | Girar objeto 360° verificando reflexos suaves sem distorção de UV |
| **6** | **Ausência de aparência plástica nos metais** | Presença obrigatória de micro-variação (`roughnessMap` / `anisotropy` / `bump`) nos metais escovados/usinados | Teste visual comparativo lado a lado com foto real do produto |
| **7** | **Sombras coerentes** | Shadow map único (`2048×2048`) sem *peter-panning* nem *shadow acne*; sem sombras desacopladas | Conferência do contato caixa-piso e ponteiro-mostrador |
| **8** | **Ausência de peças flutuantes ou deformadas** | Zero gaps não intencionais entre sextavado/caixa/aro/vidro; pivô do ponteiro exatamente no eixo central | Rotação `0 -> 100%` e vistas ortogonais no `Geometry Lab` |
| **9** | **Interatividade 3D real** | Órbita livre suave, zoom macro, controle dinâmico de pressão no ponteiro | Verificação interativa em Playwright + manual |
| **10** | **Sem vídeo substituindo geometria** | Zero `<video>` ou sequência de imagens simulando a rotação/interação do produto 3D | Auditoria de rede Playwright (0 `.mp4`/`.webm` na cena principal) |
| **11** | **Sem screenshot substituindo renderização** | Canvas WebGL2 ativo durante interação (pôster AVIF/WebP permitido **apenas** antes do load ou em fallback explicitamente sinalizado) | Inspeção de `renderedGlFrames > 0` em runtime |
| **12** | **Responsividade** | Layout funcional e legível em `1440×900` e `390×844` sem scroll horizontal ou corte do produto | Capturas Playwright desktop e mobile validadas |
| **13** | **Fallback acessível** | Sem WebGL2 ou com `prefers-reduced-motion`: site permanece utilizável, com render estático de alta qualidade e movimento reduzido | Teste em flag `--disable-webgl` e `emulateMedia({ reducedMotion: 'reduce' })` |
| **14** | **Performance adaptativa** | `60 FPS` alvo em desktop (`<= 80` draw calls, `<= 18` shader programs); degradação automática (DPR -> pós-processamento) se FPS cair | Medição de telemetria multi-estado sem spy no navegador |

---

## 2. Gate Final Obrigatório

Nenhuma peça ou laboratório passa para a fase comercial sem **aprovação estética humana explícita** sobre screenshots reais em `1440×900`, close-up macro e `390×844`. O Playwright e o REA atuam como barreira de regressão *após* a aprovação visual humana, nunca em substituição a ela.
