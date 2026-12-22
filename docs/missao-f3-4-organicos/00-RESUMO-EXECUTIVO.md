# M-F3.4 — Resumo Executivo: Gomas, Frutas, Materiais Orgânicos e Demonstração em 8 Etapas

**Projeto:** REA SITES — Premium 3D Studio · **Produto:** S. Tarif — Vitaminas em Gomas  
**Responsável:** Samuel Tarif · **Executor:** Antigravity  
**Orçamento adicional:** R$ 0,00 · **Próxima etapa (`M-F3.5`):** NÃO iniciada (aguarda aprovação de Samuel)

---

## 1. Como Abrir e Testar Agora no Navegador

```powershell
cd "D:\REA SITES\premium-react-engine"
npm run start -- -H 127.0.0.1 -p 3135
```

URL local: **`http://127.0.0.1:3135/lab/vitaminas`**

---

## 2. Checklist dos 16 Entregáveis da M-F3.4

| # | Entregável | Localização / Evidência Verificada |
|---|---|---|
| 1 | Laboratório atualizado e funcional | `premium-react-engine/src/app/lab/vitaminas/page.tsx` e `src/components/lab-vitaminas/*` (todos `<= 200` linhas) |
| 2 | Materiais orgânicos refinados | `vitaminasOrganicTextures.ts`, `vitaminasMaterials.ts`, `morango_polpa_*.png`, `goma_micro_*.png`, `folha_nervuras_*.png` |
| 3 | Comparação antes × depois das gomas | [comp-gomas.png](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/comparativos/comp-gomas.png) |
| 4 | Comparação antes × depois das frutas | [comp-frutas.png](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/comparativos/comp-frutas.png) |
| 5 | Comparação antes × depois da iluminação | [comp-iluminacao.png](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/comparativos/comp-iluminacao.png), [depois-porcelana.png](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/comparativos/depois-porcelana.png) e [comp-agua-piso.png](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/comparativos/comp-agua-piso.png) |
| 6 | Demonstração animada interativa (8 etapas) | Controles em pt-BR no inspetor (`Reproduzir demonstração`, `Pausar`, `Reiniciar`, `Inverter movimento`) em `vitaminasDemoTimeline.ts` + `VitaminasDemoCard.tsx` |
| 7 | Vídeo curto das animações | [demo-f3-4-animacoes.webm](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/capturas/demo-f3-4-animacoes.webm) |
| 8 | Capturas desktop e mobile (6 resoluções) | `docs/missao-f3-4-organicos/capturas/vp-{1920x1080,1440x900,1366x768,768x1024,390x844,360x800}.png` |
| 9 | Relatório de desempenho e regressões | [01-DIAGNOSTICO-E-DESEMPENHO.md](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/01-DIAGNOSTICO-E-DESEMPENHO.md) e [desempenho_f3_4.json](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/desempenho_f3_4.json) |
| 10 | URL local para Samuel testar | `http://127.0.0.1:3135/lab/vitaminas` |
| 11 | Comando para reiniciar o servidor | `cd "D:\REA SITES\premium-react-engine"; npm run start -- -H 127.0.0.1 -p 3135` |
| 12 | Galeria HTML portátil | [galeria.html](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/galeria.html) |
| 13 | Pacote ZIP completo (GLBs, evidências, relatórios e vídeo) | [S-Tarif-F3-4-Entregas-Portatil.zip](file:///D:/REA%20SITES/docs/missao-f3-4-organicos/S-Tarif-F3-4-Entregas-Portatil.zip) |
| 14 | Atualização da memória permanente | `APR-0023`/`APR-0024`, `M-F3.4` (`CONCLUIDA`), `WRK-0015`, checkpoints via `memoria.cmd` |
| 15 | Registro de erros e soluções | Novo registro dos 10 pontos/PBR orgânico e revalidação de `ERR-0064` na `PROJECT-MEMORY` |
| 16 | Backup e validação | `memoria validate` (`0 FAIL`) + `memoria backup` |
