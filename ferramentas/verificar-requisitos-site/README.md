# Verificador dos requisitos universais de todo site

Decisão de Samuel Tarif (PRM-0012, 2026-12-17 · ADR-0025). Todo site REA SITES, inclusive os
demonstrativos, precisa cumprir:

- **REQ-IDI:** conteúdo integral em português brasileiro, com `<html lang="pt-BR">`.
- **REQ-ASS:** "Design e desenvolvimento por S. Tarif" no rodapé, visível em computador e celular,
  legível, acessível, discreta e pronta para um link futuro ao portfólio.

Nenhum site é apresentado para aprovação sem a saída destes dois verificadores no relatório da missão.

## Uso

```powershell
# 1. Estático (código-fonte ou HTML gerado). Saída 1 = FAIL.
python "ferramentas\verificar-requisitos-site\verificar_estatico.py" "<site>"

# 2. Em execução (servidor LOCAL em 127.0.0.1; capturas opcionais). Saída 1 = FAIL, 2 = sem Playwright.
node "ferramentas\verificar-requisitos-site\verificar_execucao.mjs" http://127.0.0.1:3000 --saida "<pasta>"
```

| Verificador | O que confere | Limite conhecido |
|---|---|---|
| `verificar_estatico.py` | `<html lang>` = `pt-BR`; texto exato da assinatura dentro de `<footer>` ou de arquivo Footer/Rodapé; heurística de textos de interface em inglês e `og:locale` (aviso) | Textos vindos de CMS (Prismic) ou de JSON não aparecem no código; a heurística de inglês é só aviso |
| `verificar_execucao.mjs` | `document.documentElement.lang`; assinatura em `footer`/`[role=contentinfo]`; visível após rolar em 1440×900 e 390×844; fonte ≥ 11 px, opacidade > 0,6, contraste ≥ 4,5:1 (3–4,5 = aviso) | Não julga elegância nem identidade visual: isso é aprovação humana de Samuel |

Playwright: usa `PLAYWRIGHT_PATH`, depois `playwright` instalado, depois
`premium-web-lab/node_modules/playwright`. Nada é instalado nem publicado.

## Testes

```powershell
python -X utf8 -m unittest discover -s "ferramentas\verificar-requisitos-site\testes" -v
```

Sites fictícios em `testes/fixtures/`: conforme, em inglês sem assinatura, assinatura fora do rodapé
e assinatura ilegível. A memória (`memoria validate`, verificação `requisitos-universais`) garante que
os requisitos não sumam dos contextos e regras; esta pasta garante que estejam no site.
