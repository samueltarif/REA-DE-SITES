# 05 — Relatório de Prova de Conceito `gltfjsx` (`Soda-can.gltf`)

## 1. Execução Real da CLI

Comando executado localmente sobre o asset do projeto:

```powershell
npx --yes gltfjsx@6.5.3 "public\Soda-can.gltf" --types --output "D:\REA SITES\docs\missao-03-1c-fizzi-engine\evidencias\gltfjsx-Soda-can.tsx"
```

Saída registrada em [gltfjsx-Soda-can.tsx](file:///D:/REA%20SITES/docs/missao-03-1c-fizzi-engine/evidencias/gltfjsx-Soda-can.tsx).

## 2. Inspeção Paralela no Blender 5.3.1 CLI (`--factory-startup --disable-autoexec`)

Relatório gerado em [blender-soda-can-report.json](file:///D:/REA%20SITES/docs/missao-03-1c-fizzi-engine/evidencias/blender-soda-can-report.json) e render de referência Cycles em [blender-soda-can-ref.png](file:///D:/REA%20SITES/docs/missao-03-1c-fizzi-engine/evidencias/blender-soda-can-ref.png).

- **Exportador original do asset**: `Khronos glTF Blender I/O v4.1.63`.
- **Compressão**: `KHR_draco_mesh_compression` ativa nos 3 buffers primitivos (`public/Soda-can.gltf` = `3.393` B; `public/Soda-can.bin` = `91.332` B).
- **Contagem real de geometria decodificada pelo Blender DracoDecoder**:
  - Primitiva 0 (`cylinder` metal): `19.321` vértices / `112.464` índices (`37.488` triângulos)
  - Primitiva 1 (`cylinder_1` rótulo): `4.768` vértices / `25.536` índices (`8.512` triângulos)
  - Nó `Tab` (`CanTab`): `582` vértices / `3.504` índices (`1.168` triângulos)
  - **Total do modelo**: `24.671` vértices / **`47.168` triângulos**, UV layer `UVMap`, bounding box `0.3978 × 0.3978 × 0.69934 m` (antes da escala `scale={2}`).
- **Ausência de `.blend` fonte**: O repositório oficial do Fizzi não inclui o arquivo `.blend` de origem; apenas `Soda-can.gltf` + `Soda-can.bin`.

## 3. Comparação: Saída Bruta do `gltfjsx` vs `src/components/SodaCan.tsx`

| Aspecto | Saída Bruta `gltfjsx --types` | `SodaCan.tsx` (Produção R3F) |
|---|---|---|
| Tipagem dos nós (`GLTFResult`) | `cylinder`, `cylinder_1`, `Tab` detectados automaticamente | Mesmos 3 nós tipados explicitamente |
| Materiais | `materials: {}` vazio (pois o glTF não embarca materiais) | `metalMaterial` (`roughness: 0.3`, `metalness: 1`) + `<meshStandardMaterial>` dinâmico no rótulo |
| Decodificador Draco | Usa padrão `useGLTF('/Soda-can.gltf')` (CDN `gstatic`) | Configurado `useGLTF.setDecoderPath('/draco/')` para operação 100% offline |
| UV do Rótulo | Sem ajuste automático | `configureTextureForRole(tex, "baseColor", { gltfFlipY: true })` (`flipY = false`, `SRGBColorSpace`) |
| Suporte a Laboratório | Props genéricas de `<group>` | Props controláveis: `flavor`, `metalRoughness`, `metalness`, `labelRoughness`, `wireframe` |

## 4. Fluxo Recomendado para Futuros Produtos Industriais e Comerciais

Para novos produtos (`válvulas`, `manômetros`, `reguladores`, `garrafas`, `embalagens`):
1. Modelar/preparar em FreeCAD/Blender e exportar GLB com nós nomeados por peça (`body`, `bonnet`, `stem`, `handwheel`, `label`) e UVs corretas.
2. Rodar `npx gltfjsx public/models/<produto>.glb --types` localmente (nunca enviar modelos privados para sites externos).
3. Envolver o JSX tipado gerado em um componente de produto que conecte o `materialRegistry` (respeitando `SRGBColorSpace` para BaseColor e `NoColorSpace`/Linear para Normal/ORM) e pivôs para animação/vista explodida.
