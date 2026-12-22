# 11 — Próxima Etapa e Evolução do Projeto

## 1. Critério Imediato Antes de Expandir
Antes de iniciar novos produtos comerciais ou os laboratórios restantes da arquitetura original (`Shader Lab`, `Assembly Lab` dedicado, `Motion Lab`, `Camera Lab`, `Performance Lab`):
1. **Aprovação Estética Humana em GPU Dedicada**: abrir `http://127.0.0.1:3000/experience/valvula-pro` em navegador com placa de vídeo acelerada para avaliar reflexos reais dos 6 materiais PBR, suavidade em `60 FPS`, fluidez da câmera no scroll e direção artística frente às referências Sola e Calibre.
2. **Revisão dos Vídeos Gravados**: auditar `animacao-montagem-reversa.webm` e `animacao-vfx-agua-gas-vapor.webm` para aprovar ritmo de *easing* e velocidade das partículas.

---

## 2. Roteiro Técnico Sugerido para a Próxima Missão
1. **Conversor KTX2 + Meshopt no `3d-toolchain`**: compactar texturas PBR `1024×1024` embarcadas em KTX2 (`UASTC`) e geometria com quantização Meshopt para reduzir o `valve-demo.glb` de `~3,81 MB` para `< 1 MB` sem degradação geométrica.
2. **Estúdio de Iluminação Embutido no `.blend` Exportável**: incluir coleções de luzes base opcionais no `.blend` salvo por `process_valve.py` para permitir inspeção rápida via `blender-mcp` (`look`) sem configurar luzes extras manualmente.
3. **Modelagem Direta Artística / Orgânica no Blender (Segundo Produto Piloto)**: validar o fluxo híbrido criando um produto não-CAD diretamente via Blender (`subdivision / sculpt / PBR`), conectando-o ao mesmo `AssemblyEngine` e à mesma interface comercial.
4. **Expansão Progressiva do `VfxManager`**: implementar o próximo módulo real da lista `PLANNED_VFX_EXPANSIONS` (ex.: `cryogenic-ice` ou `viscous-fluid`) reaproveitando a mesma interface `VfxModule`.
5. **Desacoplamento de `shared-engine/`**: extrair `app/three/core`, `app/three/assembly` e `app/three/vfx` para o pacote compartilhado `D:\REA SITES\shared-engine\` quando um segundo projeto em `D:\REA SITES\projetos\` for iniciado.
