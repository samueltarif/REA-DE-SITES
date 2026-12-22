# F3 — Site 01: vitaminas em gomas (marca S. Tarif)

> Documento editável. Fontes: PRM-0014 (Claude Code, 2026-12-17) e PRM-0015 (Samuel Tarif, 2026-12-17).
> Decisões: **ADR-0030** e **ADR-0031** **ACEITAS** por Samuel Tarif (APR-0013).
> **Estado atual (`PRM-0018`, 2026-12-17):** `M-F3.1` e `M-F3.1A` **APROVADAS COM RESSALVAS** (`APR-0020`, `APR-0019`, `ADR-0033` e `ADR-0034` aceitas); **`M-F3.2`** autorizada (`APR-0018`), executada tecnicamente e aguardando revisão visual; `ADR-0035` aceita (prioridade funcional + backlog de 9 refinamentos adiados). Subetapas **`F3.3`–`F3.9` seguem NÃO autorizadas**.

## 1. Produto e marca

- Produto fictício demonstrativo de vitaminas em gomas. Identificador F3 preservado (substitui o projeto de bebidas).
- Marca única: **S. Tarif**, sem complementos (proibido Beauty, Engineering, Essence ou qualquer extensão).
- Categoria apresentada separadamente, por exemplo:

  ```
  S. Tarif
  Vitaminas em Gomas
  ```

- Fizzi (`premium-react-engine`) é só referência tecnológica: nenhum texto, rótulo, logo, imagem, HDRI ou
  fonte do Fizzi entra no Site 01 sem licença confirmada.
- Lamari é apenas referência de categoria: proibido usar marca, propriedade visual, fotografias, embalagens
  ou depoimentos.
- Proibido inventar resultados clínicos, eficácia, composição nutricional certificada, registros sanitários
  ou depoimentos reais. Textos de benefício, se houver, ficam genéricos e identificados como demonstrativos.

## 2. Objetivos artísticos (preservar)

1. Frasco transparente autoral.
2. Tampa com rosca animada.
3. Gomas tridimensionais translúcidas.
4. Simulação de elasticidade.
5. Colisões e dispersão de gomas.
6. Abertura e fechamento da embalagem.
7. Frutas tridimensionais realistas.
8. Gotas de água.
9. Líquidos viscosos.
10. Respingos.
11. Partículas.
12. Microbolhas.
13. Representações moleculares ilustrativas.
14. Animações reversíveis por scroll.
15. Câmera cinematográfica.
16. Interações avançadas.
17. Versão mobile otimizada.

## 3. Direção artística universal (vale para todos os sites)

Estética premium, minimalismo, composição clean, liberdade criativa das IAs, identidade visual original,
paletas sofisticadas, tipografia profissional, iluminação cinematográfica, materiais 3D realistas, máxima
riqueza de animações tecnicamente viável, fluidez e acessibilidade, produto visível na primeira tela mobile.

## 4. Lições da F1 que a F3 deve cumprir (auditoria do Claude Code)

| Erro | O que evitar no Site 01 | Como verificar |
|---|---|---|
| ERR-0054 | Travamento na primeira entrada de cada seção 3D | Pré-compilar materiais (`renderer.compileAsync` com a cena completa antes da rolagem); medir primeira navegação e recarga em GPU física; nenhum quadro acima de 50 ms na rolagem |
| ERR-0055 | Primeira tela mobile sem produto | Frasco visível em 390×844 e 360×800 sem rolar |
| ERR-0056 | Imagens alternativas pesadas | AVIF/WebP responsivos; até 250 KB por imagem acima da dobra no celular |
| ERR-0057 | Texto em inglês dentro de SVG, rótulos, texturas, canvas e 3D | Inventário de ativos com texto (idioma declarado) + OCR nas capturas, antes de pedir aprovação |
| ERR-0058 | HDRI de licença presumida | Só HDRIs da `biblioteca-3d/` com registro CC0 individual |
| ERR-0059 | Alegações de saúde e nutrição | Nenhum texto do Fizzi; revisão de alegações antes da aprovação |
| ERR-0060 | Licença GSAP em ferramenta sem código | Sem impacto em site comum; revisar antes de comercializar automação |
| ERR-0061 | Produto em fotografia retangular com fundo próprio | Proibido foto retangular, cartão, moldura ou borda de canvas (`REQ-AMB` / `REG-0006`); fundo contínuo, vidro transparente real, sombra de contato e planos de profundidade integrados |

## 5. Requisitos permanentes

pt-BR integral com `<html lang="pt-BR">` (inclusive rótulos e texturas do frasco); assinatura
"Design e desenvolvimento por S. Tarif" no rodapé, visível em computador e celular; lógica até 200 linhas,
demais arquivos até 500 (auditorias isentas); memória e checkpoints obrigatórios; MCPs pertinentes
(Context7, Fetch, Figma, Blender, Playwright, shadcn/ui, Supabase quando aplicáveis); orçamento R$ 0,00.

## 6. Subetapas planejadas da F3 e portões de revisão (PRM-0015)

Cada subetapa deve apresentar evidências visuais e **aguardar revisão explícita de Samuel antes da seguinte**.

| Subetapa | Missão | Escopo | Estado |
|---|---|---|---|
| F3.1 | `M-F3.1` | Direção artística e propostas visuais | `APROVADA` com ressalvas (`APR-0020`: composição D + modelos Blender) |
| F3.1A | `M-F3.1A` | Laboratório de realismo 3D Cycles/AgX | `APROVADA` com ressalvas (`APR-0019`; 9 refinamentos no backlog) |
| F3.2 | `M-F3.2` | Identidade visual, logotipo e embalagem | `AGUARDANDO_REVISAO_HUMANA` (`APR-0018`) |
| F3.3 | `M-F3.3` | Modelagem tridimensional do frasco | `PLANEJADA` (`NAO_AUTORIZADA`) |
| F3.4 | `M-F3.4` | Gomas, frutas e materiais orgânicos | `PLANEJADA` (`NAO_AUTORIZADA`) |
| F3.5 | `M-F3.5` | Líquidos, partículas e efeitos especiais | `PLANEJADA` (`NAO_AUTORIZADA`) |
| F3.6 | `M-F3.6` | Desenvolvimento e animações | `PLANEJADA` (`NAO_AUTORIZADA`) |
| F3.7 | `M-F3.7` | Otimização desktop e mobile | `PLANEJADA` (`NAO_AUTORIZADA`) |
| F3.8 | `M-F3.8` | Auditoria independente | `PLANEJADA` (`NAO_AUTORIZADA`) |
| F3.9 | `M-F3.9` | Aprovação estética final | `PLANEJADA` (`NAO_AUTORIZADA`) |

**Ressalvas abertas herdadas da F1 (não considerar resolvidas até implementação e testes):** `ERR-0054` a `ERR-0060`, além de `ERR-0042` (celular físico) e `ERR-0039` (`npm audit`, F8).
