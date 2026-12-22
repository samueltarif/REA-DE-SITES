# 03 — Evidências Individuais por Teste (`ERR-0045`, `ERR-0052`)

> Missão: **M-F1** · Executor: **Antigravity** · Data: **2026-12-17**  
> Todos os comandos abaixo foram executados **após a edição final** (exceto onde explicitamente indicado como baseline pré-edição).

---

## 1. `npm run check:lines` (Limite de 200 linhas por arquivo de lógica)
- **Comando:** `Push-Location "D:\REA SITES\premium-react-engine"; npm run check:lines`
- **Resultado:** `PASS` (exit code `0`)
- **Saída verificada:**
```text
> fizzi@0.1.0 check:lines
> node scripts/check-lines.mjs

Checked 59 logic files (limit 200 lines).
PASS: All logic files within 200-line limit.
```

---

## 2. `npm run typecheck` (Verificação estrita TypeScript)
- **Comando:** `Push-Location "D:\REA SITES\premium-react-engine"; npm run typecheck`
- **Resultado:** `PASS` (exit code `0`, zero erros)
- **Saída verificada:**
```text
> fizzi@0.1.0 typecheck
> tsc --noEmit
```

---

## 3. `npm run test:unit` (Testes unitários do núcleo R3F e adaptador local)
- **Comando:** `Push-Location "D:\REA SITES\premium-react-engine"; npm run test:unit`
- **Resultado:** `PASS` (`7/7` aprovados, `0` falhas, `0` pulados)
- **Saída verificada:**
```text
> fizzi@0.1.0 test:unit
> node --test tests/unit/engine.test.mjs

✔ configureTextureForRole keeps baseColor in sRGB and PBR maps linear (1.2169ms)
✔ validateMaterialTextureColorSpaces detects sRGB normalMap corruption (0.6888ms)
✔ qualityController preserves fixed manual modes against adaptive FPS (0.152ms)
✔ qualityController adaptive hysteresis steps down and up properly (0.1417ms)
✔ QUALITY_PROFILES produce real differentiation across tiers (0.2222ms)
✔ local content adapter resolves full Fizzi home document offline (0.9577ms)
✔ registry contains all 5 Fizzi flavors and 5 PBR comparison materials (0.1674ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3871.4111
```

---

## 4. `npm run build` (Build de produção Next.js 14.2.35)
- **Comando:** `Push-Location "D:\REA SITES\premium-react-engine"; npm run build` *(executado fora da sandbox Windows; ver `ERR-0033`)*
- **Resultado:** `PASS` (`11/11` páginas compiladas, exit code `0`)
- **Saída verificada:**
```text
Route (app)                              Size     First Load JS
┌ ○ /                                    261 B           472 kB
├ ○ /_not-found                          873 B          88.4 kB
├ ● /[uid]                               261 B           472 kB
├ ƒ /api/exit-preview                    0 B                0 B
├ ƒ /api/preview                         0 B                0 B
├ ƒ /api/revalidate                      0 B                0 B
├ ○ /icon.svg                            0 B                0 B
├ ○ /lab/product                         20.9 kB         379 kB
├ ○ /lab/rendering                       12.2 kB         347 kB
└ ƒ /slice-simulator                     7.63 kB         465 kB
```

---

## 5. `npm run test:e2e` (Playwright E2E — 6 viewports + Carousel + Product Lab + Rendering Lab)
- **Baseline pré-edição (`http://127.0.0.1:3100`):** `E2E_EXIT: 0` (`2m24s`) — `E2E_SUCCESS {"viewportCount":6,"overflowXAny":false,"totalConsoleErrors":0,"flavorAfterNext":"Watermelon Crush","productFlavor":"Lemon Lime","persistedQualityMode":"ultra","fallbackVisible":true}`
- **Pós-correções (`E2E_BASE_URL=http://127.0.0.1:3105`):**
  - **Resultado:** `PASS` (`E2E_EXIT: 0`, `2m22s`, fora da sandbox Windows)
  - **Saída verificada:**
```text
SERVER_READY http://127.0.0.1:3105
E2E_EXIT: 0
E2E_SUCCESS {"viewportCount":6,"overflowXAny":false,"totalConsoleErrors":0,"flavorAfterNext":"Melancia Fresca","productFlavor":"Limão Siciliano","persistedQualityMode":"ultra","fallbackVisible":true}
```
  - Artefato gerado pelo `run-e2e.mjs`: `docs/missao-03-1c-fizzi-engine/testes/e2e-runtime-report.json` e vídeos/capturas em `docs/missao-03-1c-fizzi-engine/`.

---

## 6. Verificador Estático de Requisitos Universais (`TST-0110`)
- **Comando:** `C:\Python314\python.exe "D:\REA SITES\ferramentas\verificar-requisitos-site\verificar_estatico.py" "D:\REA SITES\premium-react-engine"`
- **Resultado antes das correções:** `FAIL` (`lang="en"`, assinatura ausente).
- **Resultado pós-correções:** `PASS` (exit code `0`)
- **Saída verificada:**
```text
VERIFICAÇÃO ESTÁTICA DOS REQUISITOS UNIVERSAIS — D:\REA SITES\premium-react-engine
Arquivos analisados: 66 · resultado geral: PASS
[PASS] REQ-IDI-02: layout.tsx: lang="pt-BR"
[PASS] REQ-ASS-01/02: assinatura no rodapé: Footer.tsx
[PASS] REQ-IDI-01/11: nenhum texto de interface em inglês detectado pela heurística
```

---

## 7. Verificador em Execução de Requisitos Universais (`TST-0111`)
- **Comando:** `node "D:\REA SITES\ferramentas\verificar-requisitos-site\verificar_execucao.mjs" "http://127.0.0.1:3105" --saida "D:\REA SITES\docs\missao-f1-estabilizacao-fizzi\screenshots"`
- **Resultado antes das correções (`127.0.0.1:3100`):** `FAIL` (`lang="en"`, assinatura ausente em computador e celular).
- **Resultado pós-correções (`127.0.0.1:3105`):** `PASS` (exit code `0`)
- **Saída verificada:**
```text
VERIFICAÇÃO EM EXECUÇÃO DOS REQUISITOS UNIVERSAIS — http://127.0.0.1:3105
Resultado geral: PASS
[PASS] computador REQ-IDI-02: lang="pt-BR"
[PASS] computador REQ-ASS-02: dentro do rodapé
[PASS] computador REQ-ASS-03: visível=true, na tela após rolar=true
[PASS] computador REQ-ASS-04: fonte 12px, opacidade 1
[PASS] computador REQ-ASS-04: contraste 11.1:1 (mínimo 4.5:1)
[PASS] celular REQ-IDI-02: lang="pt-BR"
[PASS] celular REQ-ASS-02: dentro do rodapé
[PASS] celular REQ-ASS-03: visível=true, na tela após rolar=true
[PASS] celular REQ-ASS-04: fonte 12px, opacidade 1
[PASS] celular REQ-ASS-04: contraste 11.1:1 (mínimo 4.5:1)
```

---

## 8. Checkpoint Git Local Recuperável (`TST-0113`)
- **Comando:** `git -C "D:\REA SITES\premium-react-engine" log -1 --oneline` ; `git -C "D:\REA SITES\premium-react-engine" remote` ; `git -C "D:\REA SITES\premium-react-engine" fsck --no-progress`
- **Saída verificada:**
  - Commit de recuperação intacto: `8c5fe5d Checkpoint inicial local do premium-react-engine (base R3F do Fizzi)`
  - `remote`: vazio (nenhum remoto configurado, nenhum push realizado)
  - `fsck`: exit code `0` (sem erros)
  - Alterações locais da F1 preservadas no working tree sem novo commit automático (ADR-0027).
