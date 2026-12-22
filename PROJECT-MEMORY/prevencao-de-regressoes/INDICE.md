<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/prevencao + data/testes -->
# Prevenção de regressões

> Documento gerado · revisão da memória 678 · hash-dados: 9d89d8c1446d2eae · gerado em 2026-12-22T14:44:17-03:00
> Para alterar, edite os registros em `data/` pela CLI e rode `build`.


## REG-0001 — Materiais PBR e texturas
Categorias: pbr, materiais, texturas, gltf

Cuidados:
- Definir colorspace ANTES de escrever pixels
- Conferir média/desvio dos canais de normal e MR após salvar
- Roughness dentro das faixas do manifesto
- Metallic coerente por material
- Tint/Mix/MapRange exigem bake
- Escala de microtextura coerente com tamanho real
- Convenção OpenGL de normal map no glTF
- Rodar o validador antes de promover GLB

Erros: ERR-0001; ERR-0005; ERR-0006; ERR-0007; ERR-0012; ERR-0026

Testes: TST-0001; TST-0006; TST-0101

Arquivos sensíveis: 3d-toolchain/scripts/blender/pbr_metals.py; 3d-toolchain/scripts/blender/valve_materials.py; 3d-toolchain/scripts/experiments/pbr_library_loader.py

## REG-0002 — Câmera e enquadramento
Categorias: camera

Cuidados:
- Vetores normalizados
- Bounding box recalculada para estados desmontados
- Responsividade desktop/mobile
- Produto legível no quadro

Erros: ERR-0015; ERR-0016; ERR-0017

Testes: TST-0106

Arquivos sensíveis: premium-web-lab/app/three/core/commercialCameraDirector.ts

## REG-0003 — Controle de qualidade
Categorias: qualidade

Cuidados:
- Persistência em localStorage
- SSR/hidratação
- Modos manuais fixos
- Auto único dinâmico
- DPR
- MSAA efetivo
- Telemetria fiel

Erros: ERR-0002; ERR-0003; ERR-0004

Testes: TST-0004; TST-0104

Arquivos sensíveis: premium-web-lab/app/three/core/qualityController.ts; premium-web-lab/app/three/core/postPipeline.ts

## REG-0004 — VFX coerentes com o estado mecânico
Categorias: vfx

Cuidados:
- Abertura mecânica controla o fluxo
- Sem fluxo com válvula fechada ou desmontada
- Direção de fluxo
- Densidade
- Vapor não pode parecer vazamento
- Rotular ilustração x simulação validada

Erros: ERR-0029

Testes: TST-0105

Arquivos sensíveis: premium-web-lab/app/three/vfx/

## REG-0005 — Geometria CAD
Categorias: geometria, cad

Cuidados:
- Weld antes de decimar
- Normais ponderadas e sharp só em arestas reais
- Tangentes válidas
- Sem triângulos degenerados
- Conferir paridade dimensional

Erros: ERR-0008; ERR-0009; ERR-0010; ERR-0028

Testes: TST-0001; TST-0102

Arquivos sensíveis: 3d-toolchain/scripts/experiments/exp2_industrial_cad.py; 3d-toolchain/scripts/run_pipeline.py

## REG-0006 — Integração total do produto 3D ao ambiente (proibido fundo retangular ou moldura)
Categorias: ui-comercial, qualidade, camera, fizzi

Cuidados:
- Nunca exibir o produto principal dentro de foto retangular, cartão, moldura, caixa decorativa, cantos arredondados ou canvas com borda visível
- Garantir fundo contínuo edge-to-edge sem quebra entre produto e página
- Preservar transparência real de vidro/frasco e refração coerente com o fundo atrás dele
- Aplicar sombras de contato naturais e reflexos alinhados à superfície/luz do cenário
- Estruturar 1º, 2º e 3º planos com integração tipografia x produto e continuidade na rolagem
- Inspecionar visualmente capturas desktop e mobile antes de pedir aprovação

Erros: ERR-0061

Testes: —

Arquivos sensíveis: docs/missao-f3-1-direcao-artistica/

## REG-0007 — Engine e recursos de GPU
Categorias: engine

Cuidados:
- dispose de geometrias, materiais e texturas
- Cancelar cargas concorrentes na troca de modelo
- Evitar RAF contínuo parado

Erros: ERR-0019; ERR-0037

Testes: TST-0003; TST-0103

Arquivos sensíveis: premium-web-lab/app/three/core/resourceRegistry.ts; premium-web-lab/app/three/core/studioEngine.ts

## REG-0008 — Licenciamento e catálogo
Categorias: licenciamento, catalogo

Cuidados:
- Nunca usar SOMENTE_ESTUDO em comercial
- Catálogo apontando para arquivos e com contagens reais

Erros: ERR-0027; ERR-0031

Testes: TST-0001

Arquivos sensíveis: biblioteca-3d/catalogos/catalogo-consolidado.json

## REG-0009 — Montagem e desmontagem
Categorias: montagem

Cuidados:
- Fonte única de offsets
- Verificar colisões ao longo da trajetória
- Peças dentro do quadro

Erros: ERR-0017; ERR-0018

Testes: TST-0002; TST-0106

Arquivos sensíveis: premium-web-lab/app/three/assembly/valveAssemblyManifest.ts

## REG-0010 — Validação e métricas confiáveis
Categorias: validacao

Cuidados:
- Não tratar SwiftShader como GPU real
- Comparador com GLB e cena comuns
- Vídeos cobrindo ciclo completo

Erros: ERR-0023; ERR-0024; ERR-0025

Testes: TST-0001

Arquivos sensíveis: —

## REG-0011 — Interface comercial
Categorias: ui-comercial

Cuidados:
- Sem controles de laboratório no site comercial
- Poucos controles no mobile
- Produto protagonista e legível

Erros: ERR-0030

Testes: TST-0004

Arquivos sensíveis: —

## REG-0012 — Iluminação e tone mapping
Categorias: iluminacao

Cuidados:
- Um tone mapper por pipeline
- Mesmo HDRI/exposição na comparação
- Sombras de contato

Erros: ERR-0011; ERR-0013; ERR-0014

Testes: TST-0108

Arquivos sensíveis: premium-web-lab/app/three/core/rendererSetup.ts; premium-web-lab/app/three/lighting/lightingRig.ts

## REG-0013 — Requisitos universais dos sites (pt-BR e assinatura)
Categorias: ui-comercial, site, idioma, assinatura, seo, acessibilidade

Cuidados:
- Todo texto visível, SEO, metadados, alt, aria e mensagens em pt-BR; <html lang="pt-BR">
- Datas, moedas e números no formato brasileiro (Intl pt-BR, BRL)
- Rodapé com "Design e desenvolvimento por S. Tarif" (texto exato), visível em desktop e celular, legível e acessível
- Assinatura discreta, na identidade visual do site, com espaço para link futuro ao portfólio
- Rodar os verificadores (estático e em execução) antes de pedir aprovação de Samuel
- Nunca remover REQ-IDI/REQ-ASS sem aprovação ALTERACAO_REQUISITO

Erros: —

Testes: TST-0109; TST-0110; TST-0111; TST-0112

Arquivos sensíveis: ferramentas/verificar-requisitos-site/; PROJECT-MEMORY/scripts/memcli/site_reqs.py

## Testes de regressão (existentes e backlog)
| ID | Estado | Teste | Comando |
|---|---|---|---|
| TST-0001 | EXISTENTE | Validador de assets GLB (58 testes; portão NORMAL_MAP_INVALID, licença, orçamento) | cd "D:\REA SITES\3d-toolchain\asset-validator"; npm test |
| TST-0002 | EXISTENTE | 3d-toolchain unittest (pipeline flange/valve + colisão) | python -m unittest discover -s "D:\REA SITES\3d-toolchain\tests" |
| TST-0003 | EXISTENTE | premium-web-lab Vitest (18 testes na M-03) | cd "D:\REA SITES\premium-web-lab"; npm run test:unit |
| TST-0004 | EXISTENTE | premium-web-lab Playwright E2E (17 testes, inclui Ultra fixo > 60 s) | cd "D:\REA SITES\premium-web-lab"; npm run test:e2e |
| TST-0005 | EXISTENTE | Limites de linhas do premium-web-lab | cd "D:\REA SITES\premium-web-lab"; npm run check:lines |
| TST-0006 | EXISTENTE | Regressão de geração PBR (canais de normal/roughness preservados) | python -m unittest "D:\REA SITES\3d-toolchain\tests\test_pbr_texture_generation.py" |
| TST-0007 | EXISTENTE | Testes da memória permanente (PROJECT-MEMORY/tests) | python -m unittest discover -s "D:\REA SITES\PROJECT-MEMORY\tests" |
| TST-0101 | BACKLOG | ΔE2000 < 5 entre render Blender e captura WebGL | — |
| TST-0102 | BACKLOG | Tangentes válidas e razão vértices/posições < 1,4 | — |
| TST-0103 | BACKLOG | Troca de modelos libera texturas (renderer.info.memory volta à base) | — |
| TST-0104 | BACKLOG | Auto sobe para ultra em 60 Hz quando há folga real | — |
| TST-0105 | BACKLOG | Sem fluxo de água/gás com válvula fechada ou desmontada | — |
| TST-0106 | BACKLOG | Peças do estado explodido dentro do quadro (desktop e mobile) | — |
| TST-0107 | BACKLOG | Orçamento de tamanho por GLB no perfil COMMERCIAL_WEB | — |
| TST-0108 | BACKLOG | Presença de sombra de contato sob o produto | — |
| TST-0109 | EXISTENTE | Requisitos universais presentes na fonte, contextos, regras, critérios e instruções | & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" validate  (verificação requisitos-universais) · memoria site-reqs |
| TST-0110 | EXISTENTE | Verificador estático do site: <html lang="pt-BR"> e assinatura no rodapé | python "D:\REA SITES\ferramentas\verificar-requisitos-site\verificar_estatico.py" <pasta-do-site> |
| TST-0111 | EXISTENTE | Verificador em execução: lang, assinatura no rodapé visível e legível em desktop e celular | node "D:\REA SITES\ferramentas\verificar-requisitos-site\verificar_execucao.mjs" <url-local> |
| TST-0112 | EXISTENTE | Testes unitários dos requisitos universais (memória e verificadores) | python -X utf8 -m unittest discover -s "D:\REA SITES\PROJECT-MEMORY\tests" · python -m unittest discover -s ferramentas\verificar-requisitos-site\testes |
| TST-0113 | EXISTENTE | premium-react-engine com checkpoint Git local recuperável (sem remoto) | git -C "D:\REA SITES\premium-react-engine" log -1 --oneline ; git -C ... remote (deve ser vazio) ; git -C ... fsck |
