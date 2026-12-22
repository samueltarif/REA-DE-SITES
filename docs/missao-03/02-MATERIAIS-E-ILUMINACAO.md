# 02 — Materiais PBR e Iluminação Cinematográfica

## 1. Estúdios Virtuais PMREM ([`studioPresets.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/lighting/studioPresets.ts) e [`pmremBuilder.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/lighting/pmremBuilder.ts))

Os três ambientes são sintetizados em GPU via `THREE.PMREMGenerator` sem dependência de arquivos `.hdr`/`.exr` externos e cacheados em `Map<StudioEnvMode, THREE.Texture>` para troca instantânea sem recompilação:

1. **Industrial Claro (`industrial-light`)**: Fundo editorial `#eef1f5`, cúpula gradiente clara (`0x7c8594 -> 0xf2f5f8`), softboxes amplas warm/cool, exposição `1.02`, IBL `1.15`, key `2.15`, fill `1.25`, rim `0.95`, piso de sombra `opacity: 0.20`.
2. **Industrial Escuro Cinematográfico (`industrial-dark`)**: Fundo `#0b0e15`, cúpula gradiente contínua (`0x11151d -> 0x262e3c -> 0x455166`) evitando faixas binárias preto/branco sobre cilindros, luz principal `#fff4e4` (`2.35`), fill (`0.85`), recorte (`1.75`) e cartão de rebate quente inferior (`0xffe0b2`, under `0.58`) para valorizar o sextavado de latão. `bloomEnabled: false` por padrão (checkbox opcional no `/lab/lighting` com `threshold: 6.5`, `strength: 0.05`).
3. **Técnico Neutro (`technical-neutral`)**: Fundo `#20242c`, cúpula neutra D65 equilibrada, exposição `1.00`, key `1.75`, fill `1.25`, `useNeutralEnv: true` para inspeção cromática e geométrica fiel.

---

## 2. Catálogo dos 8 Materiais Calibrados ([`materialPresets.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/materials/materialPresets.ts))

| Material | Cor Base | Metalness | Roughness | Anisotropy | Clearcoat | Bump Scale | Ambiente Neutro | Mapa Procedural |
|---|---|---|---|---|---|---|---|---|
| **Aço Inox Polido** | `#dfe4e8` | `1.00` | `0.14` | `0.08` | `0.00` | `0.00000` | Sim | `none` |
| **Aço Inox Escovado** | `#c8cdd2` | `1.00` | `0.27` | `0.80` | `0.00` | `0.00012` | Sim | `brushed` |
| **Latão Usinado** | `#d9b470` | `1.00` | `0.25` | `0.45` | `0.00` | `0.00009` | Não | `lathe` |
| **Bronze Fundido** | `#a67f4a` | `0.95` | `0.44` | `0.00` | `0.00` | `0.00035` | Não | `cast` |
| **Cobre** | `#e8a07e` | `1.00` | `0.24` | `0.35` | `0.00` | `0.00008` | Não | `lathe` |
| **Ferro Fundido Pintado** | `#1e4b7a` | `0.00` | `0.36` | `0.00` | `0.55` | `0.00028` | Não | `cast` |
| **Borracha Técnica** | `#15171b` | `0.00` | `0.78` | `0.00` | `0.00` | `0.00022` | Não | `rubber` |
| **Vidro Transparente** | `#dceaf7` | `0.00` | `0.04` | `0.00` | `1.00` | `0.00000` | Sim | `none` (`opacity: 0.24`, `ior: 1.52`, `transmission` ajustável) |

### Notas de Calibração (Validadas no Ciclo 2)
- Em [`proceduralMaps.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/materials/proceduralMaps.ts), os mapas usam `DataTexture` `512×512` determinístico com `LinearMipmapLinearFilter`. A versão `lathe` usa micro-estrias circunferenciais ao longo do eixo V em vez de círculos concêntricos para eliminar padrões moiré em superfícies cilíndricas e cônicas.
- Aço Inox Polido, Aço Inox Escovado e Vidro Transparente recebem automaticamente `envPair.neutral` quando `useNeutralEnv` está ativo, preservando fidelidade cromática neutra mesmo sob o estúdio escuro cinematográfico.
