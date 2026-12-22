# M-F3.4 — Diagnóstico dos 10 Pontos, Validação GLB e Desempenho

**Rota testada:** `http://127.0.0.1:3135/lab/vitaminas` (`next build` + `next start`)  
**GPU física:** `ANGLE (Intel, Intel(R) UHD Graphics (0x00008A56) Direct3D11 vs_5_0 ps_5_0, D3D11)`  
**Erros console / página:** `0` / `0` · **`ADR-0025` (`verificar_execucao.mjs`):** `10/10 PASS` (contraste `15.49:1`)  
**Carregamento até primeiro quadro WebGL (`loadMs`):** `18.209 ms` *(inclui HDRI `2K` + download completo do GLB com texturas orgânicas em 1ª carga)*

---

## 1. Diagnóstico e Solução dos 10 Pontos Reportados por Samuel

| # | Problema Reportado | Classificação | Causa Raiz Verificada | Correção Aplicada e Evidência |
|---|---|---|---|---|
| **01** | Tampa cromada parecendo plástico branco no ambiente Violeta | **Confirmado (Defeito)** | `clearcoat: 0.25` sobre metal + `photo_studio_01_2k.hdr` estourava realces, além de suspensão do `<Canvas>` na troca de HDRI | Removido `clearcoat` da tampa, ajustado `envMapIntensity` por ambiente (`1.12` escuro / `1.38` claro) e isolado `<Environment>` em `<Suspense>` próprio (`comp-iluminacao.png`) |
| **02** | Gomas excessivamente rosadas e brilhantes | **Confirmado (Defeito)** | `sheenColor: "#ff5978"`, `emissiveIntensity: 0.55` e `clearcoat: 0.90` lavavam o rubi em rosa | Paleta de 5 tons rubi profundos (`#8f0318`..`#a1051c`), micro-normal/rugosidade gelatinosa tileable, Fresnel rubi leve (`onBeforeCompile`) e `transmission: 0` preservando `ERR-0064` (`comp-gomas.png`) |
| **03** | Interior do morango cortado praticamente branco | **Confirmado (Defeito)** | `Morango_Hero_Cortado` não tinha UV (`UVs: []`) e usava apenas vertex color esbranquiçada | Mapeada UV planar na face de corte + textura `512×512` `morango_polpa_{albedo,orm,normal}.png` (polpa fibrosa radial rubi-rosada + semente dourada + framboesas com AO nos sulcos + nervuras nas folhas) (`comp-frutas.png`) |
| **04** | Mancha circular escura no piso ao isolar água | **Confirmado (Defeito)** | `<ContactShadows frames={1}>` mantinha sombra assada do frasco quando só água ficava visível; e `Agua_Superficie_Ondas` possui depressão central | Desabilitado `ContactShadows` ao filtrar `"agua"` + suavizada atenuação da água (`comp-agua-piso.png`); depressão central da malha documentada como característica geométrica da água |
| **05** | Baixo contraste dos textos no painel escuro | **Confirmado (Defeito)** | Sem `<Suspense>` próprio no `<Environment>`, a troca para Violeta deixava o canvas branco sob textos brancos e faltava tema escuro ao painel | Painel adaptativo escuro (`#150a29/94` com texto `#f5f0ff`), botão **Ocultar** em destaque (`amber-300` no escuro / `#20084e` no claro) e fundo contínuo sem flicker (`comp-iluminacao.png`) |
| **06** | Dispersar gomas com a tampa fechada | **Confirmado (Defeito)** | Botão `"Dispersar Gomas"` deslocava gomas sem abrir a tampa | Trava física: no diagnóstico abre a tampa e só libera gomas após `y > 0.28`; na demonstração 8 etapas as gomas só saem pelo gargalo na etapa `03` depois da tampa aberta e retornam antes de fechar (`demo-etapa-2.png`, `demo-etapa-3.png`) |
| **07** | Produto pequeno em alguns enquadramentos | **Confirmado (Ajuste)** | Câmeras `Completa`, `Frontal`, `Perspectiva`, `Aberto` e `Mobile` estavam distantes | Aproximação de `22%` a `28%` nas câmeras mantendo tampa livre abaixo do título (`comp-frutas.png`, `vp-390x844.png`) |
| **08** | Sombras de contato insuficientes | **Confirmado (Melhorado)** | Apenas `ContactShadows` estático `blur=2.4` deixava frutas parecendo soltas | Adicionado piso receptor real `<shadowMaterial>` + `directionalLight` com `2048×2048` (Ultra) e `ContactShadows` dual mais nítido (`blur=1.35`, `opacity=0.56`) (`demo-etapa-2.png`) |
| **09** | Diferenças de iluminação Blender × WebGL | **Limit. + Alinhado** | Cycles faz ray-tracing/cáusticas; além disso WebGL tinha FOV vertical diferente e `photo_studio_01` desalinhado | Calibrados exposições e HDRIs CC0 (`studio_small_09_2k` / `studio_small_03_2k`) nos 3 modos (`comp-iluminacao.png`, `depois-porcelana.png`) |
| **10** | Controles inferiores próximos do rodapé no mobile | **Confirmado (Corrigido)** | Botões usavam `fixed bottom-11`, encostando no rodapé de 2 linhas em `390×844` | Botões movidos para dentro do flex acima do rodapé (`max-sm:mt-auto max-sm:self-end`) + rodapé compacto em 1 linha (`comp-mobile.png`) |

---

## 2. Validação Automática `asset-validator` (GLBs M-F3.4)

| Variante | Arquivo | Bytes / MB | Triângulos | Draw Calls | Veredito `asset-validator` |
|---|---|---:|---:|---:|---|
| Master Web | `s-tarif-master-web.glb` | 4.967.228 B (**4,97 MB**) | 109.653 | 31 / 99 mín. | `APROVADO_COM_RESSALVAS` (`EXIT 0`, P0:0F P1:0F P2:3W P3:5W) |
| Desktop | `s-tarif-desktop.glb` | 2.633.188 B (**2,63 MB**) | 71.917 | 31 / 99 mín. | `APROVADO_COM_RESSALVAS` (`EXIT 0`, P0:0F P1:0F P2:7W P3:8W) |
| Mobile | `s-tarif-mobile.glb` | 2.184.588 B (**2,18 MB**) | 56.351 | 31 / 66 mín. | `APROVADO_COM_RESSALVAS` (`EXIT 0`, P0:0F P1:0F P2:7W P3:8W) |

*Nota:* Durante a exportação com as novas UVs, o `asset-validator` pegou `P1 TANGENTS_INVALID` (14 tangentes nulas) e `ACCESSOR_VECTOR3_NON_UNIT` pós-decimação no `Morango_Hero_Cortado_Mesh`. Corrigido aplicando limpeza/triangulação e recálculo de UV após a decimação no Blender antes do export final (`0 FAIL` em todos os perfis).

---

## 3. Desempenho Comparado (F3.3 × F3.4 — GPU Intel UHD D3D11)

| Viewport | F3.3 Referência | F3.4 Atual (GPU D3D11) | Draw Calls | Triângulos | Observação |
|---|---|---|---:|---:|---|
| **1440×900** (Desktop) | `44 FPS` · `22,9 ms` · `192` | **`48 FPS` / `37 FPS`** (`20,7–27,1 ms`) | 193 | 152.924 | Duas amostras a 1,1 s (sustentado com piso shadowMaterial) |
| **1920×1080** (Desktop) | `39 FPS` · `25,5 ms` · `192` | **`58 FPS`** (`17,4 ms`) | 193 | 152.924 | Fluido após aquecimento de shaders |
| **1366×768** (Notebook) | `57 FPS` · `17,6 ms` · `192` | **`54 FPS`** (`18,7 ms`) | 193 | 152.924 | Estável com Fresnel rim e micro-normal |
| **768×1024** (Tablet) | `60 FPS` · `16,7 ms` · `192` | **`58 FPS`** (`17,3 ms`) | 193 | 152.924 | Estável |
| **390×844** (Mobile emul.) | `60 FPS` · `16,7 ms` · `126` | **`60 FPS`** (`16,6 ms`) | 127 | 107.424 | Trava de 60 Hz no viewport mobile emulado |
| **360×800** (Mobile emul.) | — | **`60 FPS`** (`16,7 ms`) | 127 | 107.424 | Sem sobreposição de rodapé e tampa livre |

*Transparência metodológica:* Medições `390×844` e `360×800` são emulação mobile sobre GPU Intel UHD D3D11; teste em aparelho celular físico real segue aberto (`ERR-0042`). Nenhuma medição de `SwiftShader` foi usada como resultado de GPU real.
