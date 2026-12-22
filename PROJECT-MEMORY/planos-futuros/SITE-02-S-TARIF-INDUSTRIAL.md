# Site 02 — S. Tarif Industrial: plano executivo

> Preparado em 2026-12-22 (PRM-0026) e autorizado por Samuel Tarif no PRM-0027. **M-F2 e M-F5 executadas em 2026-12-22**;
> revisão estética pendente. Resultado: `docs/missao-f5-site-02/RELATORIO-M-F5.md`. O texto abaixo é o plano original.

## 1. Dependências entre F2 e F5

Ordem oficial (ADR-0028): F0 → F1 → F3 → F4 → **F2 → F5** → F6. A F2 continua obrigatória antes do Site 02.

- **Próxima missão oficial:** M-03.1B.3 (primeira da F2), hoje PLANEJADA e não autorizada.
- A F2 foi escrita para os GLBs antigos (valve-demo, flange-demo, Generant). O Site 02 usa outro modelo, a
  válvula v3, que já nasceu com parte das correções. Repetir a F2 inteira nos modelos antigos não ajuda o Site 02.
- **Portão da F4:** M-F4.2 aprovada com ressalvas (APR-0044). M-F4 e M-F4.1 não foram citadas e seguem
  aguardando revisão; a v3 substitui o resultado visual das duas.
- M-03.2 (reconstrução por fotos) é opcional. M-04 e M-05 são absorvidas pela F5 (seção 6).

### O que a válvula v3 já cumpre da F2

| Missão | Objetivo | Situação na v3 | Falta |
|---|---|---|---|
| M-03.1B.3 | Cena de referência Blender × WebGL | Só existem renders do ângulo do catálogo, sem igualdade de luz e câmera | **Fazer** |
| M-03.1B.4 | Geometria CAD | 0 falhas P0/P1; aviso P2 de arestas abertas no tubo de extensão (6 %) | Conferir o tubo e as normais em macro |
| M-03.1B.5 | Materiais | Texturas embutidas e perfis por material no manifesto do validador | Medir a paridade de cor e rugosidade |
| M-03.1B.6 | Tamanho | 3,39 MB e 2,48 MB (limite 8 MB); texturas 23,8 MB (limite 128 MiB) | Nada obrigatório |
| M-03.1B.7 | Motor gráfico | `SiteStage` já tem Canvas único, quadros sob demanda e DPR adaptativo | Provar liberação de GPU e tone mapping único com a válvula |
| M-03.1B.8 | Validação e decisão | Validador: "Aprovado com ressalvas", 0 P0, 0 P1 | Decisão de Samuel sobre promover a v3 |

## 2. F2 mínima proposta (uma missão, em vez de seis)

Escopo: somente os dois GLBs v3. A geada fica fora da comparação, porque é gerada em tempo real.

1. **Cena de referência única:** mesmo HDRI, câmera (JSON), exposição e tone mapping no Blender e no WebGL, com
   esfera cromada e esfera cinza 18 %. Três quadros: conjunto, castelo e corte.
2. **Paridade:** diferença de luminância menor que 5 % nas esferas (critério original do plano 03.1B), ΔE menor que
   5 e rugosidade ± 0,05 nos materiais principais. Fora do limite, corrigir só o material afetado.
3. **Geometria:** inspeção macro do tubo e das normais; corrigir só se o defeito for visível.
4. **Motor:** montar e desmontar a cena 20 vezes, com contagem de geometrias, texturas e programas estável.
5. **Fechamento:** validador nos dois GLBs, uma prancha comparativa e um relatório curto.

Fora do escopo, se Samuel concordar: os GLBs antigos ficam em staging, sem promoção, e ERR-0001 e ERR-0038 continuam
abertos. Isso é uma redução de escopo da F2 e só vale com a autorização dele.

## 3. Conceito: a rolagem é a temperatura

O visitante não percorre seções, ele percorre uma queda de temperatura: de +20 °C a −196 °C e de volta. A cor do
ambiente, a luz, a geada e a tipografia obedecem ao mesmo valor. Um único número fino acompanha a página, sem painel.

- **Movimento-assinatura:** travelling vertical ao longo dos 370 mm da válvula. O produto é alto e estreito; mostrado
  inteiro em tela larga, fica pequeno (visível no comparativo 03 da F4.2). No computador ele ultrapassa o quadro e a
  câmera sobe do corpo ao volante. No celular a mesma proporção favorece a tela em pé: válvula inteira na abertura.
- **Cor contínua:** branco gelo → prata → azul glacial → grafite no ponto mais frio → branco gelo no degelo.
- **Tipografia:** Archivo (largura variável, títulos leves e expandidos) e Source Serif 4 (frases curtas). Ambas de
  licença aberta. Validar acentuação e peso na primeira etapa.
- **Texto:** no máximo um título e uma frase por cena, no espaço negativo. Sem cards. Especificações em lista
  tipográfica simples.
- **Rodapé:** é o piso da própria cena. A névoa baixa, o fundo clareia e a assinatura aparece ali.
- **Marca:** "S. Tarif" com "Industrial" em linha separada, compatível com a ADR-0030. Nada gravado na válvula.

## 4. Roteiro

A sequência de Samuel foi preservada com dois ajustes de causa e efeito: o volante gira **antes** do frio, porque
abrir a válvula é o que inicia o resfriamento; e o fluxo cessa **antes** da desmontagem (ERR-0029).

| # | Cena | Câmera e luz | Válvula | Texto (rascunho) |
|---|---|---|---|---|
| 1 | Presença | Corpo monumental, sobe até o volante; estúdio branco gelo | Fechada, seca | "Controle no limite do frio." |
| 2 | Matéria | Macro lateral, reflexo percorre inox, bronze e alumínio | Parada | "Inox, bronze e alumínio. Cada um no seu lugar." |
| 3 | Gesto | Volante visto de cima | 2,5 voltas; haste e obturador sobem | "Um gesto abre a passagem." |
| 4 | Orvalho | Desce ao corpo; a luz esfria | Aberta; condensação | "O ar encontra o metal frio." |
| 5 | Congelamento | Travelling vertical junto com a geada | Geada sobe pelo corpo e pela extensão | "A extensão afasta a vedação do frio." |
| 6 | −196 °C | Macro da geada, contraluz, fundo grafite | Congelada; névoa rente ao corpo | Só o número, em escala monumental |
| 7 | Interior | Frontal, lenta | Meia-carcaça desliza e revela o corte | "Por dentro, um caminho em S." |
| 8 | Fluxo | Segue as linhas pela sede | Fluxo proporcional à abertura | "Vazão regulada pela posição do obturador." |
| 9 | Anatomia | Recuo vertical, peças em eixo | Fecha, fluxo cessa, geada recua, desmonta em sequência | Nome da peça e material, um por vez |
| 10 | Retorno | Remontagem, última gota, volta ao branco gelo | Montada, seca | Aplicações, especificações e contato |

Tudo é função da posição de rolagem: voltar reproduz o caminho inverso. Só névoa e gotas têm tempo próprio.

## 5. Conteúdo verificado

Fonte: ficha do tipo 01321, `referencias/m-f4-2-geada/HEROSE_CR_01321_en.pdf`, coluna DN25 (código 2533), versão H 370.

| Dado | Valor |
|---|---|
| Diâmetro e pressão nominal | DN25 · PN50 |
| Faixa de trabalho | −196 °C a +120 °C |
| Conexão | Solda de topo, tubo Ø 33,7 × 2,0 mm (ISO 1127) |
| Face a face · altura · volante | 115 mm · 370 mm · Ø 100 mm |
| Kvs · massa | 11,5 m³/h · cerca de 2,4 kg |
| Corpo · castelo · extensão | Inox 1.4308 (CF8) · bronze CC493K · inox 1.4541 (TP321) |
| Obturador · vedação do obturador | Latão CW614N · PTFE com 25 % de carbono |
| Haste · parafusos · junta do castelo | Inox 1.4301 · A2 · PTFE |
| Gaxeta · porca da gaxeta · mola · volante | Grafite/PTFE · latão CW614N · CW452K · liga de alumínio |
| Aplicações do tipo | Gases do ar, vapores e gases liquefeitos criogênicos, incluindo GNL |

Regras de uso:

- São dados do produto de **referência**, não de um produto fabricado pela S. Tarif. Exibir como "dados de referência",
  com aviso discreto de produto demonstrativo no rodapé (ADR-0036). Não usar a marca HEROSE na página.
- **Não publicar:** aprovações, limpeza para oxigênio, estanqueidade EN 1626, curso de 12,5 mm, 2,5 voltas, espessuras e
  forma interna. Os primeiros são atributos do fabricante; os demais são estimativas da modelagem.
- A malha `Obturador_Bronze` é latão na ficha: a legenda da cena 9 deve dizer **latão**.
- Contato: sem dados reais definidos. Usar formulário demonstrativo sem envio, salvo orientação de Samuel. Sem Supabase.

## 6. F5 consolidada (uma missão, três etapas)

**E1 — Coreografia.** Rota nova `/industrial`, palco persistente, roteiro completo de câmera e válvula em computador e
celular, texto provisório. Saída: vídeo curto e prancha das 10 cenas. É o momento barato para Samuel redirecionar.

**E2 — Arte e conteúdo.** Luz contínua, geada, névoa, corte, fluxo, tipografia, textos finais e rodapé.

**E3 — Robustez.** Desempenho, celular, acessibilidade, alternativas, validação visual, relatório e backup.

### Reaproveitado sem mudança

GLBs v3, `cryogenicFrost`, `frostShell`, `cryoMist`, `cryoFlow`, `CryoVfx`, `scrollStory`, `useStoryScroll`,
`ScrollStoryRig`, `StageBackdrop`, `FrameGovernor`, `SiteLoader`, `Reveal` e os testes existentes.

### Lacunas reais encontradas no código

| Lacuna | Solução |
|---|---|
| `evaluateCryoPose` tem linha do tempo fixa e corte liga/desliga | Nova função pura do Site 02, com corte contínuo (a meia-carcaça já tem deslocamento definido) |
| `CryoModel` só aceita a demonstração ou os controles do laboratório | Entrada opcional de pose; sem ela, o laboratório se comporta como hoje |
| `StoryLights` tem preenchimento e ambiente lavanda fixos | Cores opcionais, com o padrão atual preservado para o Site 01 |
| Laboratório troca HDRI entre iluminações | Um HDRI só; a atmosfera muda por luzes, placas e fundo |
| Texturas antigas com gravação ainda em `public/` | Retirar da pasta pública do Site 02, mantendo o backup |

Os módulos compartilhados só recebem parâmetros opcionais. Site 01: comparação de capturas antes e depois, em
computador e celular.

## 7. Desempenho, celular e acessibilidade

- **Meta:** mediana de 60 FPS e p95 até 33 ms na Intel UHD a 1440×900. Ponto de partida da F4.2: 51 a 60 FPS conforme a
  cena, com resolução fixa. A cena 6 é a mais cara.
- **Ordem de redução:** DPR → névoa → franja da geada → geada mais simples. Nunca remover o produto nem a cena.
- **Carga:** fundo e título primeiro, GLB do aparelho em seguida, shaders pré-compilados sob a cortina (inclusive geada
  e fluxo ocultos). Meta de abertura até 4 s na mesma máquina; o Site 01 levou cerca de 8 s (ERR-0078).
- **Celular:** roteiro próprio, uma ideia por tela, GLB leve, sem franja, área segura para texto e botões.
- **Movimento reduzido:** poses estáticas por cena, com troca suave. **Sem WebGL:** imagens das mesmas cenas e todo o texto.
- **Acessibilidade:** conteúdo em HTML real, foco visível, navegação por teclado e contraste mínimo de 4,5:1.

## 8. Validação

| Verificação | Como |
|---|---|
| Rolagem completa e retorno | Vídeo de ida e volta em 1440×900, 820×1180 e 390×844; topo final igual ao inicial |
| Enquadramento e sobreposição | Auditor de colisão por pixels já existente (F3.7), nas 10 cenas e nas passagens |
| Iluminação e legibilidade | Prancha das 10 cenas por aparelho, inspecionada imagem a imagem |
| Desempenho | Três execuções por cena, com resolução fixa e adaptativa |
| Memória e estabilidade | 10 ciclos completos, contagem de recursos de GPU estável, zero erro no console |
| Requisitos | pt-BR, assinatura, limites de linhas, Site 01 sem regressão |

Testes automáticos detectam defeitos; não comprovam qualidade artística. Essa decisão é de Samuel, sobre os vídeos e a
página ao vivo. Celular físico segue pendente (ERR-0042): emulação não substitui o aparelho.

## 9. Execução consolidada e autorizações

De nove missões previstas (seis da F2 e M-03.2, M-04 e M-05 na F5) para **duas**, com um relatório curto cada:

1. **M-F2** (seção 2). Para se algum critério falhar sem correção localizada.
2. **M-F5** (E1 → E2 → E3), com uma parada visual opcional depois da E1.

Textos de autorização para Samuel copiar, se concordar:

> Samuel Tarif autoriza a M-F2 consolidada, limitada à válvula v3, substituindo as missões M-03.1B.3 a M-03.1B.8 para o
> Site 02. Os GLBs antigos permanecem em staging.

> Samuel Tarif autoriza a M-F5 (Site 02 completo) após a M-F2, com a válvula v3 promovida se todos os critérios da
> seção 2 forem cumpridos.

## 10. Refinamentos futuros (ERR-0092, não bloqueiam o Site 02)

Irregularidade da geada, tonalidade, microtextura e naturalidade do fluxo interno. Só voltam à pauta depois do site
completo, ou se uma cena do roteiro ficar visivelmente prejudicada.
