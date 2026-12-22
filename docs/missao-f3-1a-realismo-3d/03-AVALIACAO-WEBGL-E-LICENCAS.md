# Inventário de Licenças e Avaliação de Viabilidade WebGL — M-F3.1A

## 1. Inventário de Recursos e Licenças (R$ 0,00)

| Recurso | Tipo | Origem | Licença | Modificável / Comercial | Uso na Cena M-F3.1A |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Frasco_Vidro` + `Frasco_Rosca` | Geometria 3D procedural (`bmesh`) | Criação própria (`model_frasco.py`) | Autoral S. Tarif | Sim | Frasco ampulheta com cavidade e rosca helicoidal |
| `Tampa_Frasco` + `Tampa_Rosca_Interna` | Geometria 3D procedural (`bmesh`) | Criação própria (`model_tampa.py`) | Autoral S. Tarif | Sim | Tampa arredondada cromo espelhado e prata acetinada |
| `Rotulo_S_Tarif` + `rotulo_*.png` | Malha UV + Textura PNG 2725×540 | Criação própria (`model_rotulo.py`) | Autoral S. Tarif | Sim | Faixa metálica lavanda em pt-BR (`S. Tarif`) |
| `Goma_A..D` (4 formas, bolhas) | Geometrias orgânicas (`bmesh`) | Criação própria (`model_gomas.py`) | Autoral S. Tarif | Sim | Gomas rubi translúcidas com microbolhas internas |
| `Morango`, `Morango_Cortado`, `Framboesa`, `Folha` | Geometrias orgânicas (`bmesh`) | Criação própria (`model_frutas.py`) | Autoral S. Tarif | Sim | Frutas naturais com aquênios, sementes 3D e folhas |
| `Agua_Superficie_Ondas`, `Arco_Respingo`, `Gotas` | Malhas fluidas 3D (`bmesh`) | Criação própria (`model_agua.py`) | Autoral S. Tarif | Sim | Piso líquido contínuo, respingos em arco e condensação |
| `studio_small_03_2k.hdr` | HDRI 2K | Poly Haven (local) | **CC0 1.0** | Sim | Iluminação estúdio B (Lavanda) |
| `studio_small_09_2k.hdr` | HDRI 2K | Poly Haven (local) | **CC0 1.0** | Sim | Iluminação estúdio A (Porcelana) |
| `photo_studio_01_2k.hdr` | HDRI 2K | Poly Haven (local) | **CC0 1.0** | Sim | Iluminação estúdio C (Violeta escuro) |
| `Metal032_2K-JPG_*` | Mapas PBR Normal/Roughness | AmbientCG (local) | **CC0 1.0** | Sim | Microtextura escovada rótulo lavanda e tampa acetinada |

## 2. O que o Blender Cycles Faz Aqui vs. Adaptação Necessária no WebGL (Three.js / R3F)

> **Princípio de honestidade técnica:** Materiais e simulações do Cycles **não** se reproduzem automaticamente com a mesma física no navegador. O arquivo `.blend` permanece o **mestre artístico de referência**; a versão web (`F3.3+`) exigirá pipeline específico abaixo.

| Efeito no Cycles (M-F3.1A) | Custo no Navegador | Estratégia Recomendada para WebGL / R3F (F3.3–F3.7) |
| :--- | :--- | :--- |
| Vidro físico duplo (`Transmission` + `IOR 1.49` + múltiplas camadas) | Alto em mobile se usar FBO de refração múltiplo | Malha externa + interna enxuta (~4k triângulos) com `MeshPhysicalMaterial` (`transmission`, `ior: 1.48`, `thickness` via mapa baked) e `samples` limitados em Quality `Alto`/`Ultra`, fallback `opacity + Fresnel + envMap` em `Econômico`. |
| Gomas com `Volume Absorption` + `Subsurface` + `48` bolhas internas | Proibitivo se cada goma tiver transmissão volumétrica real em tempo real | Retopologia (`~350–600` triângulos por goma), `InstancedMesh` para as ~80 gomas internas e 16 em dispersão, normal/roughness baked de cristais, shader GLSL custom de *fake subsurface wrap + Fresnel rubi* (~10x mais rápido que `transmission` por instância). |
| Rótulo lavanda com escovado anisotrópico + relevo de impressão | Baixo quando convertido em mapas UV | Baking para textura KTX2/WebP única (`Albedo`, `Roughness`, `Metalness`, `Normal`) em `1024×256` ou `2048×512`. |
| Respingo 3D espesso + gotas de condensação | Médio-Alto por transparência e sobreposição (*overdraw*) | Malha esculpida otimizada + compressão **Meshopt**, `InstancedMesh` para gotas soltas e microgotas, shader refrativo leve com PMREM HDRI único. |
| Morango com 135 cavidades reais e sementes individuais | Muito pesado para uso em quantidade sem retopologia | Modelo *high-poly* do Cycles vira base de **Baking**: malha web `~1.5k–2.5k` triângulos com Normal Map + Roughness + AO baked mantendo as cavidades visuais e sementes em relevo sem custo geométrico de 135 esferas por fruta. |
| Piso contínuo com ondas e reflexo do frasco (`REQ-AMB`) | Alto com SSR genérico | Disco circular sem borda com gradiente radial de transparência fundindo no CSS/fundo do canvas + reflexão planar simplificada ou `MeshReflectorMaterial` com resolução controlada (`256px` mobile / `512px` desktop) + `envMap`. |

## 3. Metas Técnicas Sugeridas para Exportação Futura (após aprovação da F3.1A/F3.2)

- **Compactação:** `Meshopt` para geometrias + texturas `KTX2` (BasisU) / WebP otimizado.
- **Orçamento Mobile-First:** `< 2.5 MB` inicial comprimido, `<= 90` draw calls na cena hero (graças a `InstancedMesh` nas gomas e gotas), `drei` `<Environment>` usando versão `512px` / PMREM pré-filtrada do mesmo HDRI CC0.
- **Redução de movimento (`prefers-reduced-motion`):** congelar oscilações de partículas/líquido mantendo interação de câmera/rótulo legível.
