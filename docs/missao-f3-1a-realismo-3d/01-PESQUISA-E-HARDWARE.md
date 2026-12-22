# Pesquisa Artística, Hardware e Inventário Base — M-F3.1A

## 1. Capacidade Real do Hardware e Renderizador

- **Blender:** `5.3.1` (hash `6dba84d904e6`, `D:\REA SITES\blender.exe`)
- **Python embutido:** `5.3\python\bin\python.exe` com `NumPy 2.3.4` (`PIL` ausente).
- **CPU:** `Intel Core i5-1035G1 CPU @ 1.00GHz` (`8` threads lógicos).
- **GPU Cycles:** nenhuma GPU CUDA/HIP/OpenCL compatível (`WARNING CUEW/HIPEW initialization failed`); renderização Cycles executa em **CPU** com **OpenImageDenoise (OIDN)**.
- **Gerenciamento de cor:** **AgX** nativo disponível e adotado.
- **Armazenamento:** `D:\` com `350,3 GB` livres; `C:\` com `27,3 GB` livres. Todos os `.blend`, texturas e renders ficam isolados em `D:\REA SITES\experimentos-3d\f3-1a-realismo\` e `D:\REA SITES\docs\missao-f3-1a-realismo-3d\`.
- **Blender MCP:** desconectado nesta sessão (`127.0.0.1:9876`); execução realizada diretamente via `blender.exe -b` com scripts Python modulares (`<= 200` linhas).

## 2. Orçamento de Processamento (Prévias vs. Finais)

- **Prévias de Ciclo (inspeção visual rápida):** `640×480` ou `720×720`, `20–32` samples adaptativos (`adaptive_threshold = 0.04`), OIDN ativo, `max_bounces = 8`, `transmission_bounces = 8`, `transparent_max_bounces = 10`, `caustics_reflective/refractive = False` com `sample_clamp_indirect = 6.0` (evita fireflies sem destruir reflexos especulares de vidro/cromo).
- **Renders Finais Selecionados (`#15` e `#16`):** `1920×1080` (desktop 16:9) e `1080×1920` (mobile 9:16), `64–80` samples com OIDN, gerados apenas após aprovação visual dos ciclos em prévia.

## 3. Recursos Gratuitos Confirmados (R$ 0,00)

| Recurso | Origem | Licença | Uso na M-F3.1A |
| :--- | :--- | :--- | :--- |
| `studio_small_03_2k.hdr` | Poly Haven (local) | CC0 1.0 | Iluminação base estúdio A/B |
| `studio_small_09_2k.hdr` | Poly Haven (local) | CC0 1.0 | Softboxes suaves / cromo |
| `photo_studio_01_2k.hdr` | Poly Haven (local) | CC0 1.0 | Estúdio publicitário C |
| `brown_photostudio_02_2k.hdr` | Poly Haven (local) | CC0 1.0 | Acento especular alternativo |
| `Metal032_2K-JPG_*` | AmbientCG (local) | CC0 1.0 | Escovado fino rótulo lavanda / prata acetinada |
| `Ice002_2K-JPG_*` / `Ice003_2K-JPG_*` | AmbientCG (local) | CC0 1.0 | Micro-relevo sutil de cristalização/gelo nas gomas açucaradas |

- Pesquisa web em `polyhaven.com/a`: nenhum modelo standalone de morango/framboesa/cereja CC0 disponível; frutas serão modeladas em Python/Blender com alta densidade orgânica (aquênios escavados, sementes individuais, cálice foliar nervurado e polpa fibrosa).

## 4. Técnicas Publicitárias Adotadas no Cycles 5.3.1

1. **Vidro espesso realista:** malha de torno (`lathe`) com parede externa + cavidade interna real + fundo espesso côncavo (*push-up*), `Transmission Weight = 1.0`, `IOR = 1.48`, `Roughness = 0.012–0.025`, absorção/tinta sutil fria, `Coat Weight = 0.15` para verniz/reflexo nítido de estúdio, `Transparent >= 10` bounces e `Transmission >= 8`.
2. **Gomas rubi translúcidas:** `Subsurface Weight = 0.85–1.0`, `Transmission Weight = 0.45–0.75`, `Subsurface Radius = (1.0, 0.18, 0.14)`, micro-bump Voronoi/cristais + pequenas bolhas internas esféricas refrativas, luz traseira para brilho interno rubi.
3. **Cromo e prata acetinada:** `Metallic = 1.0`, reflexos esculturais controlados por cartões luminosos (*strip softboxes*) e painéis negativos (*negative fill*) evitando estética "plástico prateado" (`ERR-0011`).
4. **Regra `ERR-0001` (Blender 5.3.1):** definir `colorspace_settings.name` **antes** de `pixels.foreach_set(...)` ao gerar qualquer textura via código.
