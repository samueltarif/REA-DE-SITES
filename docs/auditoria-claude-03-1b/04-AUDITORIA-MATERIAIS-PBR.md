# 04 — Auditoria de materiais PBR (Fase D)

## 1. O que o exportador glTF do Blender leva e o que descarta

| Recurso usado no projeto | Exportado? | Efeito na web | Evidência |
|---|---|---|---|
| Image Texture → Principled (cor, MR, normal) | Sim | Correto | CONFIRMADA |
| `ShaderNodeMix` (tint de cor sobre textura) | **Não** (segue até a imagem) | Cor crua da textura (alavanca branca, Generant rosado) | CONFIRMADA |
| `ShaderNodeMapRange` sobre roughness | **Não** | Roughness crua (espelhos) | CONFIRMADA |
| Projeção BOX em coordenadas Object | **Não** (usa UV) | Escala/posição de textura diferentes | CONFIRMADA |
| Escala de UV via Mapping | Sim, via `KHR_texture_transform` | Ok, mas exige a extensão | CONFIRMADA |
| Anisotropia (Principled) | Sim (`KHR_materials_anisotropy`) | Direção depende das tangentes; no Blender sem tangente explícita a direção é diferente | PROVÁVEL |
| Specular / IOR / Transmission | Sim (extensões KHR) | Suportado pelo GLTFLoader | CONFIRMADA (leitura do loader) |
| Texturas procedurais numpy (`pbr_metals.py`) | Exporta o PNG salvo | PNG **preto** por bug de colorspace | CONFIRMADA |

## 2. Roughness efetiva: pretendida × exportada

| Textura CC0 | Média crua exportada | Faixa pretendida no Blender (após MapRange) |
|---|---|---|
| Metal049A (flanges) | 0,034 | 0,22–0,38 |
| Metal048A | 0,09 | 0,18–0,32 |
| Metal032 | 0,408 | 0,12–0,22 |
| Rubber001 | 0,59 | 0,80–0,94 |

Fonte: canal G das imagens MR em `dados/estatisticas-imagens.json` e parâmetros do nó em `dados/blender-exp3-valve-upgraded.json`.

## 3. Cor: pretendida × exportada

* RedGrip: Plastic013A Color ≈ #eeeae9 (branco) em vez do tint vermelho.
* Generant: Metal008 ≈ #ab8366 (cobre rosado) em vez de mistura 72 % com (0,76; 0,54; 0,22).

## 4. Interferências do lado da web

* Comparador força `anisotropy ≥ 0,35` em todo material com metalness > 0,5 e altera `envMapIntensity` (viewer.mjs l.116–123): a web "corrige" materiais que deveriam vir certos do arquivo. Esconde bugs e invalida a comparação.
* Engine: sem override de material na válvula (correto em princípio), por isso o bug P0 aparece cru em produção.

## 5. Regras propostas

1. **Bake obrigatório** (Cycles, 1K–2K) para qualquer material com nó fora da lista suportada; checagem automática do grafo antes de exportar (lista branca de nós).
2. **ORM empacotado** (R = AO, G = roughness, B = metalness), uma textura por material.
3. **Normal maps** em PNG/KTX2-UASTC, nunca JPEG.
4. **Validador de paridade**: script Blender que lê o valor efetivo (amostra do nó final) e compara com o GLB exportado; falha acima de tolerância (cor ΔE > 5, roughness ± 0,05).
5. Viewer sem alterar materiais; qualquer ajuste vai para o asset.

## 6. Avaliação de potencial

Com bake e paridade de iluminação, o Three.js r186 renderiza esses materiais (metal escovado, latão, borracha, plástico) com qualidade comercial — a Camera_01 mostra isso. Não é possível afirmar equivalência às referências Lumette sem captura comparável e aprovação humana.
