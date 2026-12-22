# 14 — Pendências e Limitações Documentadas

## 1. Limitações Externas e de Referências

- **Figma do Fizzi (`https://fig.page/fizzi`)**: página da comunidade acessível para visualização pública (`figma-fizzi-community.png`), porém bloqueada para leitura automatizada (`fetch` HTTP `403` CloudFront) e download de arquivo sem login na conta Figma.
- **Arquivo fonte `.blend` do Fizzi**: não é distribuído no repositório oficial `prismicio-community/course-fizzi-next`; apenas o export glTF Draco-comprimido (`public/Soda-can.gltf` + `public/Soda-can.bin`) está presente.
- **Kits Lumette (`Stamen` e `Shoyu`)**: ausentes na pasta `D:\REA SITES\referencias\`; não foram baixados nem analisados nesta missão.
- **Equivalência Estética Lumette**: a qualidade visual de *Sola*, *Calibre*, *Copper & Main* e *Nadir* continua sendo meta artística futura; não foi declarada equivalência estética nesta etapa.

## 2. Itens Técnicos Pendentes para Próximas Fases

1. **Upgrade controlado de stack (`React 19`, `Next 15+`, `R3F v9`, `@react-three/drei v10`, `Three.js` recente)**: nesta missão preservou-se a linha base oficial (`next@14.2.35`, `react@18.3.1`, `@react-three/fiber@8.17.6`, `@react-three/drei@9.111.3`) conforme instrução de estabilizar a referência antes de migrar versões; o `npm audit` reportou `53` vulnerabilidades herdadas do baseline arquivado (incluindo `4` críticas em cadeias como `cross-spawn`/dev tools), exigindo migração controlada futura.
2. **Warnings de console upstream**: `@react-three/fiber@8.17.6` e `r3f-perf` emitem warnings de deprecação do default export do `zustand@4.5.5` no navegador (0 erros, apenas warnings upstream).
3. **Modelos Industriais (`03.1B.2`) em staging**: conforme determinado, os modelos corrigidos da Missão `03.1B.2` **não** foram promovidos automaticamente e a divergência sobre `COMMERCIAL_WEB --strict` em `07-PROCEDIMENTO-DE-PROMOCAO.md` permanece documentada.
4. **MCPs não aplicáveis / bloqueados na execução**: `TestSprite` (não utilizado; validação integral realizada via `node:test` e Playwright), `Supabase MCP` (sem backend necessário), `Blender MCP` (não necessário conectar via socket porque o Blender 5.3.1 CLI `--factory-startup --disable-autoexec` executou inspeção e render Cycles diretamente).
