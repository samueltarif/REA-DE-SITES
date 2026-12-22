<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/erros -->
# Banco de erros e soluções

> Documento gerado · revisão da memória 699 · hash-dados: ed5a1ad36cfdec5e · gerado em 2026-12-22T17:11:14-03:00
> Para alterar, edite os registros em `data/` pela CLI e rode `build`.

| ID | Sev. | Classe | Estado | Reinc. | Título |
|---|---|---|---|---|---|
| [ERR-0001](ERR-0001.md) | P0 | DEFEITO | EM_CORRECAO | 0 | Texturas PBR procedurais pretas (normal map e metallic-roughness zerados) |
| [ERR-0002](ERR-0002.md) | P1 | DEFEITO | CORRIGIDO | 0 | Qualidade manual não persistia: retorno para High, perda ao navegar, localStorage e corrida na inicialização do canvas |
| [ERR-0003](ERR-0003.md) | P2 | DEFEITO | ABERTO | 0 | Controlador Auto nunca sobe acima de 'alto' em monitor de 60 Hz |
| [ERR-0004](ERR-0004.md) | P3 | DEFEITO | ABERTO | 1 | High e Ultra visualmente equivalentes; MSAA sem uso efetivo |
| [ERR-0005](ERR-0005.md) | P1 | DEFEITO | CORRIGIDO | 0 | captureOriginals() sobrescrevia o material aplicado |
| [ERR-0006](ERR-0006.md) | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | 0 | Borracha com aparência metálica |
| [ERR-0007](ERR-0007.md) | P1 | DEFEITO | ABERTO | 0 | Propriedades procedurais perdidas na exportação glTF (ShaderNodeMix, MapRange, projeção BOX) |
| [ERR-0008](ERR-0008.md) | P1 | DEFEITO | ABERTO | 0 | Normais de shading divididas em ângulos rasos (Generant) |
| [ERR-0009](ERR-0009.md) | P1 | DEFEITO | ABERTO | 0 | Superfícies CAD facetadas: decimação antes do weld e EdgeSplit inadequado |
| [ERR-0010](ERR-0010.md) | P1 | DEFEITO | ABERTO | 0 | Tangentes inválidas e triângulos degenerados |
| [ERR-0011](ERR-0011.md) | P1 | DEFEITO | ABERTO | 0 | Reflexos metálicos excessivamente escuros nos flanges |
| [ERR-0012](ERR-0012.md) | P1 | DEFEITO | ABERTO | 0 | Bronze com desgaste exagerado e escala inadequada de microtexturas |
| [ERR-0013](ERR-0013.md) | P1 | DEFEITO | ABERTO | 0 | Ausência de sombras de contato; câmera de sombra fixa |
| [ERR-0014](ERR-0014.md) | P1 | DEFEITO | ABERTO | 0 | Divergência entre tone mappers, exposição e ambiente (PMREM x HDRI) |
| [ERR-0015](ERR-0015.md) | P1 | DEFEITO | ABERTO | 0 | Câmera distante: produto ocupa área pequena da tela |
| [ERR-0016](ERR-0016.md) | P2 | HIPOTESE | NAO_VERIFICADO | 0 | Vetor de posicionamento de câmera não normalizado |
| [ERR-0017](ERR-0017.md) | P1 | DEFEITO | ABERTO | 0 | Componentes cortados na vista desmontada e possíveis colisões |
| [ERR-0018](ERR-0018.md) | P2 | DEFEITO | ABERTO | 0 | Offsets de explosão duplicados em vários arquivos |
| [ERR-0019](ERR-0019.md) | P2 | DEFEITO | ABERTO | 0 | Recursos de GPU não liberados e corrida na troca de modelos |
| [ERR-0020](ERR-0020.md) | P2 | DEFEITO | ABERTO | 0 | GLBs pesados, texturas duplicadas e sem compressão |
| [ERR-0021](ERR-0021.md) | P2 | DEFEITO | ABERTO | 0 | Draco sem decoder configurado e ausência de KTX2 |
| [ERR-0022](ERR-0022.md) | P3 | DEFEITO | CORRIGIDO | 0 | Telemetria incompleta no modo wireframe |
| [ERR-0023](ERR-0023.md) | P1 | DEFEITO | ABERTO | 0 | Comparador usando o mesmo GLB em modos diferentes (metodologia inválida) |
| [ERR-0024](ERR-0024.md) | P2 | RISCO | MONITORADO | 0 | SwiftShader (CPU) confundido com desempenho de GPU real |
| [ERR-0025](ERR-0025.md) | P3 | DEFEITO | NAO_VERIFICADO | 0 | Vídeo de teste encerrado antes do ciclo completo |
| [ERR-0026](ERR-0026.md) | P2 | RISCO | MONITORADO | 0 | Convenção de normal map OpenGL x DirectX |
| [ERR-0027](ERR-0027.md) | P2 | DEFEITO | ABERTO | 0 | Catálogo com componentes/polígonos zerados e entradas apontando para pastas |
| [ERR-0028](ERR-0028.md) | P2 | LIMITACAO_EXTERNA | MONITORADO | 0 | CAD oficial sem componentes internos separados |
| [ERR-0029](ERR-0029.md) | P1 | DEFEITO | ABERTO | 0 | Coerência VFX: fluxo durante desmontagem, vapor parecendo vazamento e fluxo com válvula fechada |
| [ERR-0030](ERR-0030.md) | P1 | DECISAO_DE_DESIGN | ABERTO | 0 | Interface comercial técnica demais, excesso de controles no mobile e perda de legibilidade do produto |
| [ERR-0031](ERR-0031.md) | P1 | RISCO | MONITORADO | 0 | Modelos sem autorização comercial confirmada |
| [ERR-0032](ERR-0032.md) | P3 | LIMITACAO_EXTERNA | NAO_VERIFICADO | 0 | Problemas de certificados durante instalações |
| [ERR-0033](ERR-0033.md) | P3 | LIMITACAO_EXTERNA | REABERTO | 3 | Sandbox do Windows: EPERM em Node/Vite e inicialização do FreeCAD |
| [ERR-0034](ERR-0034.md) | P3 | LIMITACAO_EXTERNA | MONITORADO | 0 | TestSprite MCP indisponível (credencial inválida) |
| [ERR-0035](ERR-0035.md) | P3 | LIMITACAO_EXTERNA | MONITORADO | 0 | Falhas temporárias de consulta ao Context7 |
| [ERR-0036](ERR-0036.md) | P3 | REQUISITO_PENDENTE | ABERTO | 0 | Lacuna documental dos erros de qualidade anteriores à M-03 |
| [ERR-0037](ERR-0037.md) | P2 | DEFEITO | ABERTO | 0 | Renderização contínua por RAF mesmo com a cena parada |
| [ERR-0038](ERR-0038.md) | P2 | RISCO | ABERTO | 0 | GLBs regenerados em staging na M-03.1B.2 ficaram muito maiores |
| [ERR-0039](ERR-0039.md) | P1 | RISCO | ABERTO | 0 | 53 vulnerabilidades npm audit no premium-react-engine (4 críticas, 23 altas) |
| [ERR-0040](ERR-0040.md) | P2 | HIPOTESE | CORRIGIDO | 1 | Possível inconsistência de cor de fundo ao voltar ao início da página comercial |
| [ERR-0041](ERR-0041.md) | P2 | RISCO | CORRIGIDO | 0 | FPS da página comercial / sem medição em GPU física |
| [ERR-0042](ERR-0042.md) | P2 | RISCO | ABERTO | 1 | Experiência mobile da base Fizzi limitada e sem medição em aparelho real |
| [ERR-0043](ERR-0043.md) | P2 | DEFEITO | ABERTO | 0 | Comparativo Blender × R3F da M-03.1C sem condições equivalentes |
| [ERR-0044](ERR-0044.md) | P1 | RISCO | CORRIGIDO | 0 | Licenças individuais dos recursos artísticos do Fizzi não verificadas |
| [ERR-0045](ERR-0045.md) | P2 | RISCO | CORRIGIDO | 0 | Testes declarados da M-03.1C sem evidência individual por item |
| [ERR-0046](ERR-0046.md) | P1 | RISCO | CORRIGIDO | 0 | premium-react-engine sem nenhum commit Git (sem checkpoint recuperável) |
| [ERR-0047](ERR-0047.md) | P2 | REQUISITO_PENDENTE | CORRIGIDO | 0 | Integração da memória com nova sessão do Antigravity não testada |
| [ERR-0048](ERR-0048.md) | P2 | DEFEITO | CORRIGIDO | 0 | Resolução de módulos e tipos fora do projeto (D:\node_modules) |
| [ERR-0049](ERR-0049.md) | P3 | DEFEITO | CORRIGIDO | 0 | ERR_INVALID_URL no PrismicNextImage com caminho local |
| [ERR-0050](ERR-0050.md) | P2 | DEFEITO | CORRIGIDO | 0 | Telemetria R3F com ContactShadows exibia Draws 1 / Tris 2 |
| [ERR-0051](ERR-0051.md) | P3 | DEFEITO | CORRIGIDO | 0 | Overflow horizontal por w-screen (100vw) no Windows |
| [ERR-0052](ERR-0052.md) | P2 | REQUISITO_PENDENTE | CORRIGIDO | 0 | premium-react-engine (base Fizzi) não cumpre os requisitos universais: lang="en" e sem assinatura |
| [ERR-0053](ERR-0053.md) | P2 | DEFEITO | CORRIGIDO | 0 | SkyDive Clouds busca cloud.png em CDN externo (rawcdn.githack.com) |
| [ERR-0054](ERR-0054.md) | P2 | DEFEITO | ABERTO | 1 | Travamento de 100 a 217 ms na primeira entrada da rolagem (compilacao sincrona de shaders) |
| [ERR-0055](ERR-0055.md) | P2 | DECISAO_DE_DESIGN | ABERTO | 0 | Abertura mobile sem o produto 3D na primeira tela |
| [ERR-0056](ERR-0056.md) | P3 | RISCO | ABERTO | 0 | Imagem alternativa mobile all-cans-bunched.png com 2.091.717 bytes |
| [ERR-0057](ERR-0057.md) | P1 | DEFEITO | ABERTO | 0 | Verificadores de idioma nao cobrem SVG vetorizado, imagens, texturas, canvas e 3D (falso PASS) |
| [ERR-0058](ERR-0058.md) | P2 | RISCO | ABERTO | 0 | Licenca dos HDRIs lobby.hdr e field.hdr apenas presumida |
| [ERR-0059](ERR-0059.md) | P2 | RISCO | ABERTO | 0 | Textos herdados do Fizzi com alegacoes de saude e nutricao |
| [ERR-0060](ERR-0060.md) | P3 | RISCO | ABERTO | 0 | Licenca GSAP restringe uso em ferramenta visual sem codigo concorrente da Webflow |
| [ERR-0061](ERR-0061.md) | P1 | DEFEITO | ABERTO | 0 | Produto tridimensional apresentado dentro de uma fotografia retangular desconectada do ambiente |
| [ERR-0062](ERR-0062.md) | P1 | DEFEITO | CORRIGIDO | 0 | Simplificacao artistica em prototipagem vetorial 2D/SVG (esferas, vidro e liquido sem realismo) |
| [ERR-0063](ERR-0063.md) | P1 | DEFEITO | CORRIGIDO | 0 | Reaparentamento no Blender Python sem view_layer.update zera matrix_world e duplica pivo |
| [ERR-0064](ERR-0064.md) | P1 | DEFEITO | CORRIGIDO | 0 | Three.js WebGL: objetos internos com transmission>0 somem atras de frasco transmissivo |
| [ERR-0065](ERR-0065.md) | P1 | DEFEITO | CORRIGIDO | 0 | Morango cortado sem UV e gomas/tampa lavadas em WebGL (testes humanos M-F3.3 -> M-F3.4) |
| [ERR-0066](ERR-0066.md) | P0 | DEFEITO | CORRIGIDO | 0 | Camera do /lab/vitaminas olha para o chao: CameraRig encerra a transicao antes de mover o alvo (tampa e frasco cortados em repouso) |
| [ERR-0067](ERR-0067.md) | P0 | DEFEITO | CORRIGIDO | 0 | Demonstracao de 8 etapas acontece fora do quadro (abertura da tampa, saida e suspensao das gomas) |
| [ERR-0068](ERR-0068.md) | P1 | DEFEITO | CORRIGIDO | 0 | Gomas atravessam a tampa erguida na demonstracao (neckTarget dentro do volume da tampa) |
| [ERR-0069](ERR-0069.md) | P1 | DEFEITO | CORRIGIDO | 0 | Inclinacao da demo aplicada a Produto_S_Tarif_Root inclina o piso de agua de 12,4 m e as frutas |
| [ERR-0070](ERR-0070.md) | P1 | DEFEITO | CORRIGIDO | 0 | Controle manual durante demo pausada deixa frasco inclinado e frutas deslocadas (duas fontes de verdade sobre os mesmos nos) |
| [ERR-0071](ERR-0071.md) | P1 | DEFEITO | CORRIGIDO | 0 | Painel de controles no celular cobre o produto e tem alvos de toque pequenos |
| [ERR-0072](ERR-0072.md) | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | 0 | Travamento de 0,5 a 1,2 s ao trocar iluminacao (materiais recriados e recompilados) |
| [ERR-0073](ERR-0073.md) | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | 0 | Carga de 12,5 MB no celular: HDRI 2K de 6,2 MB e GLB Desktop pre-carregado sem uso |
| [ERR-0074](ERR-0074.md) | P1 | DEFEITO | ABERTO | 0 | Trabalho F3.3/F3.4 do premium-react-engine sem checkpoint Git e fora de qualquer backup |
| [ERR-0075](ERR-0075.md) | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | 0 | Vidro e agua ilegiveis sobre fundo claro (Lavanda/Porcelana) |
| [ERR-0076](ERR-0076.md) | P1 | DEFEITO | CORRIGIDO | 0 | Produto parece flutuar na demonstracao: ContactShadows desligado durante a demo e assado uma unica vez |
| [ERR-0077](ERR-0077.md) | P1 | DEFEITO | CORRIGIDO | 0 | Divisoes horizontais abruptas nos veus mobile, borda do rodape e trilho tecnico em /vitaminas |
| [ERR-0078](ERR-0078.md) | P1 | DEFEITO | PARCIALMENTE_CORRIGIDO | 0 | Abertura desktop ~8s (5.5s GPU/PMREM/shaders + 1.92s cortina) e mediana ~30 FPS em Intel UHD 1440x900 |
| [ERR-0079](ERR-0079.md) | P2 | DEFEITO | CORRIGIDO | 0 | Servidor Next.js antigo na porta 3147 apos rebuild de .next gera Application error no cliente |
| [ERR-0080](ERR-0080.md) | P1 | DEFEITO | CORRIGIDO | 0 | Morango e folha invadem titulo 'Uma experiencia a cada mordida' e ProgressRail encosta em colunas a direita |
| [ERR-0081](ERR-0081.md) | P1 | DEFEITO | ABERTO | 0 | Mola de retenção misturada na válvula globo convencional |
| [ERR-0082](ERR-0082.md) | P2 | DEFEITO | ABERTO | 0 | Corpo esfera+cilindros e volante redondo divergentes da foto HEROSE 01321 |
| [ERR-0083](ERR-0083.md) | P2 | DEFEITO | ABERTO | 0 | Placa S. Tarif com aparência de adesivo flutuante |
| [ERR-0084](ERR-0084.md) | P1 | DEFEITO | ABERTO | 0 | Congelamento com aparência de tinta branca e octaedros soltos |
| [ERR-0085](ERR-0085.md) | P2 | DEFEITO | ABERTO | 0 | Névoa em discos borrados e fluxo interno em esferas azuis |
| [ERR-0086](ERR-0086.md) | P1 | DEFEITO | ABERTO | 0 | Vista explodida cortada no topo e explosão manual instantânea |
| [ERR-0087](ERR-0087.md) | P3 | DEFEITO | ABERTO | 0 | Sombra do volante destacada no piso |
| [ERR-0088](ERR-0088.md) | P3 | DEFEITO | ABERTO | 0 | Scripts Blender da F4 acima de 200 linhas |
| [ERR-0089](ERR-0089.md) | P2 | DEFEITO | ABERTO | 0 | R3F reimpõe o DPR do Canvas a cada renderização do React |
| [ERR-0090](ERR-0090.md) | P2 | DEFEITO | ABERTO | 0 | Site 01 /lab/vitaminas: produto sob a gaveta em 844x390 (paisagem), anterior à M-F4.1 |
| [ERR-0091](ERR-0091.md) | P2 | DEFEITO | CORRIGIDO | 0 | Referência HEROSE errada (.001 H270) no CAD v2 da F4.1 |
| [ERR-0092](ERR-0092.md) | P3 | REQUISITO_PENDENTE | ABERTO | 0 | Refinamentos futuros da válvula criogênica: irregularidade da geada, tonalidade, microtextura e fluxo interno |
| [ERR-0093](ERR-0093.md) | P2 | RISCO | ABERTO | 0 | Site 02: travada isolada na vista explodida e GLB mais pesado |
| [ERR-0094](ERR-0094.md) | P2 | REQUISITO_PENDENTE | ABERTO | 0 | Site 02 sem validação em celular físico |
| [ERR-0095](ERR-0095.md) | P2 | REQUISITO_PENDENTE | ABERTO | 0 | Catalogo 01331: malha com arestas abertas e UV degenerada no volante |
| [ERR-0096](ERR-0096.md) | P3 | REQUISITO_PENDENTE | ABERTO | 0 | Catalogo 01331: escala do GLB fora do padrao glTF |
| [ERR-0097](ERR-0097.md) | P3 | REQUISITO_PENDENTE | ABERTO | 0 | Catalogo 01331: GLBs sem compressao de geometria e texturas uniformes grandes |
| [ERR-0098](ERR-0098.md) | P2 | REQUISITO_PENDENTE | ABERTO | 0 | Catalogo 01331: validacao estrita nao passa |
| [ERR-0099](ERR-0099.md) | P2 | DEFEITO | ABERTO | 0 | Foto da pasta 09 nao corresponde a variante 4GDR-500B |
| [ERR-0100](ERR-0100.md) | P1 | DEFEITO | ABERTO | 0 | Geometria da 4GDR-500B derivada de CAD SOMENTE_ESTUDO |
| [ERR-0101](ERR-0101.md) | P2 | REQUISITO_PENDENTE | ABERTO | 0 | HEROSE 01321: pontas do corpo sem o ressalto cilindrico da foto oficial |
| [ERR-0102](ERR-0102.md) | P2 | DEFEITO | CORRIGIDO | 0 | Catalogo 01331: superficies piscando no corte interno |
