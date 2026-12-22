# 15 — Plano de Próximos Passos (Pós-Aprovação Humana)

> Este plano é apenas propositivo; nenhuma etapa abaixo foi iniciada automaticamente.

1. **Revisão Visual Humana por Samuel Tarif**:
   - Inspecionar `http://127.0.0.1:3100/`, `http://127.0.0.1:3100/lab/product` e `http://127.0.0.1:3100/lab/rendering` em navegador real com GPU ativa.
   - Validar o [relatorio-visual.html](file:///D:/REA%20SITES/docs/missao-03-1c-fizzi-engine/relatorio-visual.html) e aprovar a linha base R3F.
2. **Atualização Controlada do Stack e Zeração de Vulnerabilidades**:
   - Testar branch separada com `Next 15` / `React 19` / `R3F v9` / `Drei v10` / remoção de pacotes dev obsoletos de `slice-machine-ui`, validando regressão visual completa e reduzindo vulnerabilidades do `npm audit` a `0`.
3. **Integração dos Primeiros Produtos Industriais Validados no Motor React**:
   - Após o Claude/Samuel resolverem a divergência de promoção da `03.1B.2`, converter os modelos industriais (`válvula`, `manômetro`, `regulador`, `flange`) via `gltfjsx --types` local, conectando materiais PBR do `materialRegistry`, hotspots de inspeção e animações de montagem/vista explodida em R3F.
4. **Incorporação na Memória Permanente (`M-00.1`)**:
   - Encaminhar `16-INTEGRACAO-COM-MEMORIA-PERMANENTE.md` para consolidação oficial pelo Claude Code na `PROJECT-MEMORY`.
