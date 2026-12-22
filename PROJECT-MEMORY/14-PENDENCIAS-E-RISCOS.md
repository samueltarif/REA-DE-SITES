<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/erros + data/prevencao + data/missoes -->
# 14 — Pendências e riscos

> Documento gerado · revisão da memória 684 · hash-dados: 6c691a32acfbb959 · gerado em 2026-12-22T16:28:41-03:00
> Para alterar, edite os registros em `data/` pela CLI e rode `build`.

## Erros e riscos abertos
| ID | Sev. | Classe | Estado | Título |
|---|---|---|---|---|
| ERR-0001 | P0 | DEFEITO | EM_CORRECAO | Texturas PBR procedurais pretas (normal map e metallic-roughness zerados) |
| ERR-0006 | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | Borracha com aparência metálica |
| ERR-0007 | P1 | DEFEITO | ABERTO | Propriedades procedurais perdidas na exportação glTF (ShaderNodeMix, MapRange, projeção BOX) |
| ERR-0008 | P1 | DEFEITO | ABERTO | Normais de shading divididas em ângulos rasos (Generant) |
| ERR-0009 | P1 | DEFEITO | ABERTO | Superfícies CAD facetadas: decimação antes do weld e EdgeSplit inadequado |
| ERR-0010 | P1 | DEFEITO | ABERTO | Tangentes inválidas e triângulos degenerados |
| ERR-0011 | P1 | DEFEITO | ABERTO | Reflexos metálicos excessivamente escuros nos flanges |
| ERR-0012 | P1 | DEFEITO | ABERTO | Bronze com desgaste exagerado e escala inadequada de microtexturas |
| ERR-0013 | P1 | DEFEITO | ABERTO | Ausência de sombras de contato; câmera de sombra fixa |
| ERR-0014 | P1 | DEFEITO | ABERTO | Divergência entre tone mappers, exposição e ambiente (PMREM x HDRI) |
| ERR-0015 | P1 | DEFEITO | ABERTO | Câmera distante: produto ocupa área pequena da tela |
| ERR-0017 | P1 | DEFEITO | ABERTO | Componentes cortados na vista desmontada e possíveis colisões |
| ERR-0023 | P1 | DEFEITO | ABERTO | Comparador usando o mesmo GLB em modos diferentes (metodologia inválida) |
| ERR-0029 | P1 | DEFEITO | ABERTO | Coerência VFX: fluxo durante desmontagem, vapor parecendo vazamento e fluxo com válvula fechada |
| ERR-0030 | P1 | DECISAO_DE_DESIGN | ABERTO | Interface comercial técnica demais, excesso de controles no mobile e perda de legibilidade do produto |
| ERR-0039 | P1 | RISCO | ABERTO | 53 vulnerabilidades npm audit no premium-react-engine (4 críticas, 23 altas) |
| ERR-0057 | P1 | DEFEITO | ABERTO | Verificadores de idioma nao cobrem SVG vetorizado, imagens, texturas, canvas e 3D (falso PASS) |
| ERR-0061 | P1 | DEFEITO | ABERTO | Produto tridimensional apresentado dentro de uma fotografia retangular desconectada do ambiente |
| ERR-0072 | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | Travamento de 0,5 a 1,2 s ao trocar iluminacao (materiais recriados e recompilados) |
| ERR-0073 | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | Carga de 12,5 MB no celular: HDRI 2K de 6,2 MB e GLB Desktop pre-carregado sem uso |
| ERR-0074 | P1 | DEFEITO | ABERTO | Trabalho F3.3/F3.4 do premium-react-engine sem checkpoint Git e fora de qualquer backup |
| ERR-0075 | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | Vidro e agua ilegiveis sobre fundo claro (Lavanda/Porcelana) |
| ERR-0078 | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | Abertura desktop ~8s (5.5s GPU/PMREM/shaders + 1.92s cortina) e mediana ~30 FPS em Intel UHD 1440x900 |
| ERR-0081 | P1 | DEFEITO | ABERTO | Mola de retenção misturada na válvula globo convencional |
| ERR-0084 | P1 | DEFEITO | ABERTO | Congelamento com aparência de tinta branca e octaedros soltos |
| ERR-0086 | P1 | DEFEITO | ABERTO | Vista explodida cortada no topo e explosão manual instantânea |
| ERR-0100 | P1 | DEFEITO | ABERTO | Geometria da 4GDR-500B derivada de CAD SOMENTE_ESTUDO |
| ERR-0003 | P2 | DEFEITO | ABERTO | Controlador Auto nunca sobe acima de 'alto' em monitor de 60 Hz |
| ERR-0016 | P2 | HIPOTESE | NAO_VERIFICADO | Vetor de posicionamento de câmera não normalizado |
| ERR-0018 | P2 | DEFEITO | ABERTO | Offsets de explosão duplicados em vários arquivos |
| ERR-0019 | P2 | DEFEITO | ABERTO | Recursos de GPU não liberados e corrida na troca de modelos |
| ERR-0020 | P2 | DEFEITO | ABERTO | GLBs pesados, texturas duplicadas e sem compressão |
| ERR-0021 | P2 | DEFEITO | ABERTO | Draco sem decoder configurado e ausência de KTX2 |
| ERR-0027 | P2 | DEFEITO | ABERTO | Catálogo com componentes/polígonos zerados e entradas apontando para pastas |
| ERR-0037 | P2 | DEFEITO | ABERTO | Renderização contínua por RAF mesmo com a cena parada |
| ERR-0038 | P2 | RISCO | ABERTO | GLBs regenerados em staging na M-03.1B.2 ficaram muito maiores |
| ERR-0042 | P2 | RISCO | ABERTO | Experiência mobile da base Fizzi limitada e sem medição em aparelho real |
| ERR-0043 | P2 | DEFEITO | ABERTO | Comparativo Blender × R3F da M-03.1C sem condições equivalentes |
| ERR-0054 | P2 | DEFEITO | ABERTO | Travamento de 100 a 217 ms na primeira entrada da rolagem (compilacao sincrona de shaders) |
| ERR-0055 | P2 | DECISAO_DE_DESIGN | ABERTO | Abertura mobile sem o produto 3D na primeira tela |
| ERR-0058 | P2 | RISCO | ABERTO | Licenca dos HDRIs lobby.hdr e field.hdr apenas presumida |
| ERR-0059 | P2 | RISCO | ABERTO | Textos herdados do Fizzi com alegacoes de saude e nutricao |
| ERR-0082 | P2 | DEFEITO | ABERTO | Corpo esfera+cilindros e volante redondo divergentes da foto HEROSE 01321 |
| ERR-0083 | P2 | DEFEITO | ABERTO | Placa S. Tarif com aparência de adesivo flutuante |
| ERR-0085 | P2 | DEFEITO | ABERTO | Névoa em discos borrados e fluxo interno em esferas azuis |
| ERR-0089 | P2 | DEFEITO | ABERTO | R3F reimpõe o DPR do Canvas a cada renderização do React |
| ERR-0090 | P2 | DEFEITO | ABERTO | Site 01 /lab/vitaminas: produto sob a gaveta em 844x390 (paisagem), anterior à M-F4.1 |
| ERR-0093 | P2 | RISCO | ABERTO | Site 02: travada isolada na vista explodida e GLB mais pesado |
| ERR-0094 | P2 | REQUISITO_PENDENTE | ABERTO | Site 02 sem validação em celular físico |
| ERR-0095 | P2 | REQUISITO_PENDENTE | ABERTO | Catalogo 01331: malha com arestas abertas e UV degenerada no volante |
| ERR-0098 | P2 | REQUISITO_PENDENTE | ABERTO | Catalogo 01331: validacao estrita nao passa |
| ERR-0099 | P2 | DEFEITO | ABERTO | Foto da pasta 09 nao corresponde a variante 4GDR-500B |
| ERR-0101 | P2 | REQUISITO_PENDENTE | ABERTO | HEROSE 01321: pontas do corpo sem o ressalto cilindrico da foto oficial |
| ERR-0004 | P3 | DEFEITO | ABERTO | High e Ultra visualmente equivalentes; MSAA sem uso efetivo |
| ERR-0025 | P3 | DEFEITO | NAO_VERIFICADO | Vídeo de teste encerrado antes do ciclo completo |
| ERR-0032 | P3 | LIMITACAO_EXTERNA | NAO_VERIFICADO | Problemas de certificados durante instalações |
| ERR-0033 | P3 | LIMITACAO_EXTERNA | REABERTO | Sandbox do Windows: EPERM em Node/Vite e inicialização do FreeCAD |
| ERR-0036 | P3 | REQUISITO_PENDENTE | ABERTO | Lacuna documental dos erros de qualidade anteriores à M-03 |
| ERR-0056 | P3 | RISCO | ABERTO | Imagem alternativa mobile all-cans-bunched.png com 2.091.717 bytes |
| ERR-0060 | P3 | RISCO | ABERTO | Licenca GSAP restringe uso em ferramenta visual sem codigo concorrente da Webflow |
| ERR-0087 | P3 | DEFEITO | ABERTO | Sombra do volante destacada no piso |
| ERR-0088 | P3 | DEFEITO | ABERTO | Scripts Blender da F4 acima de 200 linhas |
| ERR-0092 | P3 | REQUISITO_PENDENTE | ABERTO | Refinamentos futuros da válvula criogênica: irregularidade da geada, tonalidade, microtextura e fluxo interno |
| ERR-0096 | P3 | REQUISITO_PENDENTE | ABERTO | Catalogo 01331: escala do GLB fora do padrao glTF |
| ERR-0097 | P3 | REQUISITO_PENDENTE | ABERTO | Catalogo 01331: GLBs sem compressao de geometria e texturas uniformes grandes |

## Regras de prevenção de regressão
- REG-0001 Materiais PBR e texturas (pbr, materiais, texturas, gltf)
- REG-0002 Câmera e enquadramento (camera)
- REG-0003 Controle de qualidade (qualidade)
- REG-0004 VFX coerentes com o estado mecânico (vfx)
- REG-0005 Geometria CAD (geometria, cad)
- REG-0006 Integração total do produto 3D ao ambiente (proibido fundo retangular ou moldura) (ui-comercial, qualidade, camera, fizzi)
- REG-0007 Engine e recursos de GPU (engine)
- REG-0008 Licenciamento e catálogo (licenciamento, catalogo)
- REG-0009 Montagem e desmontagem (montagem)
- REG-0010 Validação e métricas confiáveis (validacao)
- REG-0011 Interface comercial (ui-comercial)
- REG-0012 Iluminação e tone mapping (iluminacao)
- REG-0013 Requisitos universais dos sites (pt-BR e assinatura) (ui-comercial, site, idioma, assinatura, seo, acessibilidade)

## Conflitos e lacunas históricas
- M-02: Os relatórios chamam de 'Missão 02' a engenharia reversa/especificação e de 'Missão 03' a implementação dos laboratórios (docs/missao-03, 2026-12-15 16:01). Samuel descreve a 02 como 'Arquitetura gráfica e laboratórios'. As duas evidências foram preservadas: nomenclatura de Samuel, conteúdo dos relatórios.
- M-ORG: Etapa encontrada na documentação, mas ausente do histórico informado por Samuel; registrada sem número oficial.
- M-03.1B.2: Relatório final em Markdown publicado pelo Antigravity em 2026-12-16 15:40 BRT, depois da carga inicial da memória (15:38). Autorização de início continua NAO_REGISTRADA.
- M-03.1C: Numeração: '03.1C' não existia no roadmap da M-00.1 (sequência planejada 03.1B.3–03.1B.8); executada antes da 03.1B.3. ID histórico preservado.
- M-03.1C: Executada em 2026-12-16 16:16–17:31 BRT, enquanto a M-00.1 estava em execução; a reconciliação da M-00.1 (2026-12-17 07:51) não a incorporou.
- M-03.1C: O relatório 16 chama a mudança de arquitetura de 'Aprovada', mas não há registro de aprovação de Samuel para a M-03.1C; a decisão de Samuel de 2026-12-17 (ADR-0019) adota o Fizzi como referência tecnológica sem aprovar visualmente a M-03.1C.
- M-03.1C: Autorização de início e prompt original não localizados na memória.

## Backlog de testes preventivos
- TST-0101 ΔE2000 < 5 entre render Blender e captura WebGL
- TST-0102 Tangentes válidas e razão vértices/posições < 1,4
- TST-0103 Troca de modelos libera texturas (renderer.info.memory volta à base)
- TST-0104 Auto sobe para ultra em 60 Hz quando há folga real
- TST-0105 Sem fluxo de água/gás com válvula fechada ou desmontada
- TST-0106 Peças do estado explodido dentro do quadro (desktop e mobile)
- TST-0107 Orçamento de tamanho por GLB no perfil COMMERCIAL_WEB
- TST-0108 Presença de sombra de contato sob o produto
