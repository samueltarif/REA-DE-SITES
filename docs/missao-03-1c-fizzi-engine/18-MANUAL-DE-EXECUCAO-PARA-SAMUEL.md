# 18 — Manual de Execução para Samuel Tarif

## 1. Endereços Locais

Se o servidor já estiver ativo em segundo plano, acesse diretamente no navegador:
- **Página principal Fizzi (com adaptador local offline)**: `http://127.0.0.1:3100/`
- **Laboratório de Configurador de Produto (R3F + Suburbia patterns)**: `http://127.0.0.1:3100/lab/product`
- **Laboratório de Renderização, HDRI, Partículas e Qualidade**: `http://127.0.0.1:3100/lab/rendering`
- **Relatório Visual Consolidado**: abrir no navegador o arquivo `D:\REA SITES\docs\missao-03-1c-fizzi-engine\relatorio-visual.html`

> Nota: Os servidores das missões anteriores continuam isolados nas portas `3000` (`premium-web-lab`) e `3025` (comparador `03.1B.2`).

## 2. Como Subir ou Reiniciar Manualmente no PowerShell

```powershell
cd "D:\REA SITES\premium-react-engine"
npm run build
npx next start -H 127.0.0.1 -p 3100
```

Para modo desenvolvimento com hot-reload apenas no Next.js:

```powershell
cd "D:\REA SITES\premium-react-engine"
npx next dev -H 127.0.0.1 -p 3100
```

## 3. Como Rodar as Verificações Técnicas

```powershell
cd "D:\REA SITES\premium-react-engine"
npm run check:lines   # Verifica limite de <= 200 linhas por arquivo de lógica
npm run typecheck     # Verifica tipagem TypeScript
npm run test:unit     # Executa os testes unitários
npm run test:e2e      # Executa Playwright E2E com servidor ativo em 127.0.0.1:3100
```

## 4. O Que Observar na Revisão Visual

1. Em `/`: animação de entrada `LIVE GUTSY`, transição de fundo amarelo -> verde-limão -> azul SkyDive -> carrossel de sabores interativo (clicar nas setas para trocar os 5 sabores) -> texto alternado com lata acompanhando -> `SODA THAT MAKES YOU SMILE` e rodapé com links para os dois laboratórios.
2. Em `/lab/product`: trocar sabores, clicar nos hotspots (`Anel / Tab`, `Rótulo PBR`, `Base Alumínio`) ou nos botões de câmera, clicar `Resetar Câmera`, girar/aproximar com o mouse e testar os sliders PBR.
3. Em `/lab/rendering`: alternar modos de qualidade (`Auto`, `Econômico`, `Alto`, `Ultra`), recarregar a página para confirmar persistência no `localStorage`, alternar `Lobby HDR` vs `Field HDR`, observar as 5 esferas/pedestais PBR (incluindo o `Vidro Transparente`), testar `Simular prefers-reduced-motion` e `Testar fallback sem WebGL`.
