# 07 — Próximas etapas (não iniciadas nesta missão)

Ordem sugerida, cada etapa validada com `compare` antes × depois:

1. **Correção P0 das texturas PBR (Antigravity).** Corrigir a geração/bake de normal e metallicRoughness que produz
   imagens pretas em valve-demo (6+6), flange-demo (2+2) e valve-demo-blender-ref (1). Critério de saída:
   `NORMAL_MAP_INVALID` e `MATERIAL_ROUGHNESS` zerados nesses arquivos.
2. **Roughness/cor/luminância de exp2 e exp3.** Alinhar CastBronze, MachinedBrass, InoxPolished, InoxBrushed, EPDM,
   RedGrip e BrassBody aos manifestos (ou revisar o manifesto, se a intenção mudou — decisão humana).
3. **Shading do Generant (exp2).** Recalcular normais com ângulo de suavização adequado / weighted normals;
   critério: `SHADING_FRAGMENTATION` < 5%.
4. **valve-demo-blender-ref.** Limpar triângulos degenerados e tangentes nulas do `Valve_ActuatorWheel`, ou
   aposentar o arquivo se não for mais referência.
5. **Compressão (missão futura, com aprovação).** Camera_01 e exp3: WebP/KTX2 nas texturas e Meshopt na
   geometria; revalidar no perfil DESKTOP_PREMIUM/COMMERCIAL_WEB e medir no navegador (o validador não mede FPS).
6. **Licenças.** Decidir com o responsável o uso comercial dos derivados Generant (SOMENTE_ESTUDO); confirmar a
   procedência INTERNO declarada nos manifestos; catalogar mcp-validation-test.glb ou removê-lo do conjunto.
7. **Catálogo.** Corrigir `caminho_local` que aponta para pastas (19), atualizar `estado_validacao` e polígonos.
8. **Revisão independente do validador** e, só então, integração ao fluxo de exportação (ex.: etapa obrigatória
   antes de copiar para `premium-web-lab/public/models`).
9. **Aprovação visual humana** com capturas, após cada correção.

Evoluções do próprio validador (quando houver necessidade real): decodificação KTX2/Meshopt local, leitura de
convenção de normal map a partir de metadados de origem, manifestos de montagem reais para testes de explosão.
