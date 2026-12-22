# 06 — Engenharia de Materiais PBR no R3F (`materialRegistry.ts`)

## 1. Regras de Color Space e Prevenção do Defeito da Missão 03.1B.2

Durante a Missão 03.1B.2, ficou comprovado que inversões ou alterações tardias de espaço de cor corrompiam mapas PBR (`normalMap` / `metallicRoughness` pretos ou com gama distorcida). Para evitar regressões no motor React/Three.js:

- **`configureTextureForRole(texture, role, options)`** (`src/engine/materialRegistry.ts`):
  - `baseColor` e `emissive`: atribuem obrigatoriamente `THREE.SRGBColorSpace`.
  - `normal`, `metallicRoughness`, `ambientOcclusion`: atribuem obrigatoriamente `THREE.NoColorSpace` (dados lineares; nunca sRGB).
  - `gltfFlipY` padrão `true` define `texture.flipY = false`, preservando a convenção UV do glTF 2.0 (ex.: rótulos da lata Fizzi não ficam invertidos verticalmente).
- **`validateMaterialTextureColorSpaces(material)`**: auditoria em runtime e testada em teste unitário (`tests/unit/engine.test.mjs`) que falha caso qualquer `normalMap`, `roughnessMap`, `metalnessMap` ou `aoMap` esteja marcado como `SRGBColorSpace`.

## 2. Materiais Implementados

1. **Alumínio Fizzi (`brushed-aluminum` / `SodaCan` corpo e anel)**:
   - `color: "#bbbbbb"`, `metalness: 1.0`, `roughness: 0.30` (calibrável dinamicamente em `/lab/product` de `0.05` a `0.95`).
2. **Rótulo Acetinado (`satin-label` / `SodaCan` faixa externa)**:
   - `color: "#ffffff"`, `metalness: 0.70`, `roughness: 0.15`, mapa PNG sRGB (`flipY = false`) para os 5 sabores (`blackCherry`, `grape`, `lemonLime`, `strawberryLemonade`, `watermelon`).
3. **Latão Usinado (`machined-brass`)**:
   - `color: "#c9a24b"`, `metalness: 0.92`, `roughness: 0.24`, `envMapIntensity: 1.1`.
4. **Borracha Técnica (`matte-rubber`)**:
   - `color: "#1e2126"`, `metalness: 0.0`, `roughness: 0.85`, `envMapIntensity: 0.6`.
5. **Vidro Transparente (`clear-glass`)**:
   - `MeshPhysicalMaterial` com `color: "#e6f4f8"`, `metalness: 0.0`, `roughness: 0.05`, `transmission: 0.9`, `ior: 1.5`, `envMapIntensity: 1.2`.

## 3. Validação Visual

Os 5 materiais estão expostos lado a lado em `/lab/rendering` com esferas + pedestais cilíndricos sobre piso de estúdio e troca em tempo real de HDRI (`lobby.hdr` vs `field.hdr`), permitindo avaliar reflexos especulares, contraste metálico, opacidade difusa da borracha e refração real do vidro.
