# 10 — Experimento 1: Modelo Artístico Profissional (`Camera_01` CC0)

## 1. Hipótese testada e origem do ativo

Avaliar o teto estético alcançável no pipeline local utilizando um modelo artístico real publicado por especialistas (**Poly Haven `Camera_01`**, CC0 1.0 Universal, baixado de `https://polyhaven.com/a/Camera_01`, `26.987` triângulos, `4` materiais, `12` texturas 2K) renderizado em Blender `5.3.1` Cycles AgX sem alterar a geometria autoral.

## 2. Problema técnico diagnosticado e resolvido

Ao copiar isoladamente `Camera_01_2k.blend` para `D:\REA SITES\biblioteca-3d\modelos\experimentais\exp1-camera-01.blend`, caminhos relativos de texturas quebraram (render rosa no Ciclo 0). A correção executada em `D:\REA SITES\3d-toolchain\scripts\experiments\exp1_artistic_model.py` foi abrir com `--factory-startup --disable-autoexec` e aplicar `bpy.ops.file.pack_all()` na cópia isolada antes do render, preservando integralmente os 12 mapas PBR originais.

## 3. Evolução nos ciclos de refinamento e evidências

| Ciclo / Vista | Arquivo de Evidência | Configuração Aplicada | Resultado Visual Inspecionado |
| :--- | :--- | :--- | :--- |
| Ciclo 0 (Original) | [`exp1-ciclo0-original.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-originais/exp1-ciclo0-original.png) | Sem estúdio / iluminação neutra inicial | Diagnóstico claro de mapas e necessidade de `pack_all()` + IBL |
| Ciclo 1 (HDRI + Pack) | [`exp1-ciclo1-hdri.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/refinamento-01/exp1-ciclo1-hdri.png) | Texturas 2K empacotadas + HDRI studio | Recupereção imediata dos metais, couro granulado e elementos óticos |
| Ciclo 2 (Estúdio) | [`exp1-ciclo2-studio.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/refinamento-02/exp1-ciclo2-studio.png) | Rig Key/Rim/Fill + lente `85mm` + Cycles AgX | Separação precisa entre cromo escovado, couro preto e vidro da objetiva |
| Final Hero Escuro (`1920x1080`) | [`exp1-final-hero-escuro.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp1-final-hero-escuro.png) | `studio_small_09_2k.hdr` + fundo ciclorama escuro | Recortes metálicos limpos, reflexos realistas e vidro de lente convincente |
| Final Macro (`105mm f/4.5`) | [`exp1-final-macro.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp1-final-macro.png) | Profundidade de campo `f/4.5` focada na lente | Textura serrilhada do anel de foco e gravações extremamente nítidas |
| Final Hero Claro (`1920x1080`) | [`exp1-final-hero-claro.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp1-final-hero-claro.png) | `photo_studio_01_2k.hdr` + fundo editorial claro | Estética de catálogo publicitário sem perda de contraste metálico |

## 4. Saídas e ressalvas observadas

- `.blend` isolado: `D:\REA SITES\biblioteca-3d\modelos\experimentais\exp1-camera-01.blend`
- `.glb` exportado: `D:\REA SITES\biblioteca-3d\modelos\experimentais\exp1-camera-01.glb` (`35.621.200` bytes / ~`33,97 MB`).
- **Alerta crítico para WebGL**: o arquivo `.glb` exportado pelo Blender ficou em `35,6 MB` porque empacotou os mapas em PNG sem recomprimir, enquanto o `.gltf` 2K original da Poly Haven com texturas JPEG totalizava ~`6,19 MB` (`Camera_01_2k.gltf`). Para produção web, mapas `BaseColor`/`Roughness` deverão usar JPG/WebP/KTX2.
- **Ressalva de marca registrada**: a inspeção macro confirmou marcações visíveis `LEICA` / `SUMMILUX-M`; uso apenas interno de pesquisa até eventual edição de textura.
