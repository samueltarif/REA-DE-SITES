# Guia Resumido de Identidade Visual, Rótulos e Hierarquia 3D — M-F3.2

**Produto:** `S. Tarif — Vitaminas em Gomas` (projeto demonstrativo fictício, pt-BR integral)  
**Orçamento adicional:** `R$ 0,00` · **Figma MCP:** verificado em plano `Starter` (`tier: starter`, cota mensal limitada); todos os ativos vetoriais e texturas UV foram criados localmente em SVG/PNG editável com total liberdade de importação futura.

---

## 1. Duas Propostas Tipográficas Originais

### Proposta A — `Elegância Editorial` (*Recomendada*)
- **Conceito:** estética de alta perfumaria/nutracêutico contemporâneo, equilibrando curvatura de ampulheta com serifado itálico de autoridade e clareza na linha de categoria.
- **Tipografia da marca (`S. Tarif`):** Georgia Bold Italic em escala ampliada (`174 px` no mapa UV `2725×540`), *kerning* ajustado e emblema geométrico em losango no topo.
- **Categoria (`VITAMINAS EM GOMAS`):** Segoe UI Bold em caixa alta espaçada (`48 px`), separada por filete violeta discreto — legível mesmo quando o frasco ocupa menor área no celular.
- **Arquivos:** [proposta-A-logo.svg](file:///D:/REA%20SITES/docs/missao-f3-2-identidade-embalagem/identidade/proposta-A-logo.svg), [proposta-A-transparente.svg](file:///D:/REA%20SITES/docs/missao-f3-2-identidade-embalagem/identidade/proposta-A-transparente.svg), [proposta-A-monocromatica.svg](file:///D:/REA%20SITES/docs/missao-f3-2-identidade-embalagem/identidade/proposta-A-monocromatica.svg), [rotulo-A-frontal-e-traseiro.svg](file:///D:/REA%20SITES/docs/missao-f3-2-identidade-embalagem/identidade/rotulo-A-frontal-e-traseiro.svg).

### Proposta B — `Arquitetura Minimalista`
- **Conceito:** leitura geométrica contemporânea em caixa alta com monograma emoldurado `ST` e faixa inferior em pílula de alto contraste.
- **Tipografia da marca (`S. TARIF`):** Segoe UI Black/Bold arquitetural (`148 px`) com monograma superior `ST` e faixa pílula `#20084E` abrindo a categoria `VITAMINAS EM GOMAS` em branco (`#FFFFFF`, `40 px`).
- **Arquivos:** [proposta-B-logo.svg](file:///D:/REA%20SITES/docs/missao-f3-2-identidade-embalagem/identidade/proposta-B-logo.svg), [proposta-B-transparente.svg](file:///D:/REA%20SITES/docs/missao-f3-2-identidade-embalagem/identidade/proposta-B-transparente.svg), [proposta-B-monocromatica.svg](file:///D:/REA%20SITES/docs/missao-f3-2-identidade-embalagem/identidade/proposta-B-monocromatica.svg), [rotulo-B-frontal-e-traseiro.svg](file:///D:/REA%20SITES/docs/missao-f3-2-identidade-embalagem/identidade/rotulo-B-frontal-e-traseiro.svg).

### Recomendação Técnica e Artística
- **Recomenda-se a Proposta A (`Elegância Editorial`)** porque dialoga diretamente com a silhueta orgânica curva da embalagem, preserva fluidez visual com as gomas rubi e o cromo espelhado sem criar peso visual excessivo na cintura da ampulheta, além de destacar o nome **S. Tarif** como assinatura autoral com legibilidade alta da categoria abaixo.

---

## 2. Paleta Cromática Oficial da Embalagem

| Função | Nome | Hex | Uso |
| :--- | :--- | :--- | :--- |
| Fundo editorial / estúdio | Lavanda Perolada | `#EBE1FA` → `#C6B0E8` | Ciclorama, fundo contínuo e área metálica superior |
| Base luminosa | Branco Porcelana | `#F7F3FD` | Altas luzes, reflexos suaves e espaçamentos negativos |
| Tipografia & hot-stamping | Violeta Profundo | `#20084E` | Logotipo `S. Tarif`, categoria e verso conceitual |
| Tampa & acabamento | Prata Cromada | `#F1F2F7` (Metálico `1.0`) | Tampa arredondada espelhada e filetes finos |
| Produto orgânico | Vermelho Rubi Luminoso | `#F00712` / SSS | Gomas translúcidas gelatinosas e morangos |

---

## 3. Rótulo Traseiro Conceitual (pt-BR, Sem Alegações)

Aplicado em `360°` no lado oposto (`+Y`) das texturas `rotulo_A_albedo.png` e `rotulo_B_albedo.png`:
- Título: `S. Tarif`
- Subtítulo: `Vitaminas em Gomas · Edição Demonstrativa`
- Nota demonstrativa: `Projeto Fictício de Portfólio em 3D` / `Sem alegações médicas ou nutricionais`
- Assinatura: `Design e desenvolvimento por S. Tarif`

---

## 4. Hierarquia 3D e Pivôs Independentes (`rig_hierarquia.py`)

Todos os objetos permanecem separados nos `.blend` mestres (`f3_2_identidade_A_mestre.blend` e `f3_2_identidade_B_mestre.blend`) para animação futura em Three.js / R3F + GSAP:

| Nó / Objeto | Pai | Pivô `(X, Y, Z)` | Movimentos Suportados |
| :--- | :--- | :--- | :--- |
| `Produto_S_Tarif_Root` | Cena | `(0, 0, 0)` | Reposicionamento global desktop/mobile |
| `Pivot_Frasco_Vidro` | `Root` | `(0, 0, 0)` | Giro do produto, flutuação e inclinação na dispersão |
| `Frasco_Vidro` + `Frasco_Rosca` | `Pivot_Frasco_Vidro` | `(0, 0, 0)` | Refração do vidro mantendo rosca independente |
| `Pivot_Rotulo` / `Rotulo_S_Tarif` | `Pivot_Frasco_Vidro` | `(0, 0, 0.545)` | Troca dinâmica de textura/acabamento UV |
| `Pivot_Tampa_Rosca` / `Tampa_Frasco` / `Tampa_Rosca_Interna` | `Pivot_Frasco_Vidro` | `(0, 0, 1.044)` | Rotação helicoidal em `Z` (`passo 0.044`) + abertura |
| `Agua_Gotas_Condensacao` | `Pivot_Frasco_Vidro` | `(0, 0, 0)` | Acompanha o vidro durante giros |
| `Grupo_Gomas_Internas` (`Goma_000..`) | `Pivot_Frasco_Vidro` | `(0, 0, 0)` | *Instancing*, dispersão e recomposição |
| `Grupo_Frutas_Organicas` (`Morango_*`, `Framboesa_*`, `Folha_*`) | `Root` | Local de cada fruta | Órbita, entrada em scroll e profundidade |
| `Grupo_Agua_3D` (`Ondas`, `Arco_*`, `Gotas_Suspensas`) | `Root` | `(0, 0, 0)` | Ondulação sutil e entrada de respingo |

---

## 5. Backlog de Refinamentos Artísticos Adiados (Pós-1ª Versão Funcional)

Conforme decisão registrada de Samuel (`PRM-0018`, `ADR-0035`), os 9 itens abaixo seguem em backlog aberto (não concluídos) para revisão após a primeira versão funcional no navegador:
1. Simulação avançada de líquidos.
2. Respingos fisicamente mais complexos.
3. Frutas com realismo fotográfico avançado.
4. Microimperfeições do vidro e metal.
5. Refinamento macro das gomas.
6. Aprimoramento de condensação.
7. Refinamento de reflexos.
8. Iluminação publicitária avançada.
9. Comparação final entre Blender e navegador.
