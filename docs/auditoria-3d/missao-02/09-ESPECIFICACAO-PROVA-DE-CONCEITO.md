# 09 — Especificação da Primeira Prova de Conceito: Manômetro Industrial de Aço Inox

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Produto Piloto Provisório** | Manômetro Industrial de Aço Inox (ex.: caixa nominal DN 100 mm ou DN 63 mm — **aguardando ficha técnica real**) |
| **Projeto Futuro** | `D:\REA SITES\premium-web-lab\` (não iniciado nesta missão) |
| **Regra Crítica** | **Proibido inventar dimensões reais ou componentes internos sem referência oficial** |

---

## 1. Objetivo da Prova de Conceito (PoC)

Validar, em um único componente industrial emblemático e antes de construir qualquer site comercial completo, se nossa metodologia híbrida + laboratórios consegue atingir o padrão visual e de interatividade observado em `Calibre` e `Copper & Main`:
- Modelo tridimensional com silhueta e proporções verificáveis.
- Contraste realista entre **aço inox escovado/polido** (caixa e aro), **latão usinado ou inox** (haste/sextavado inferior), **mostrador técnico perfeitamente legível**, **visor de vidro transparente** e **ponteiro funcional**.
- Câmera macro (`fov ~26°–32°`), rotação orbital livre, vistas ortogonais de inspeção, iluminação cinematográfica em estúdio, movimento mecânico ilustrativo (pressurização simulada de `0` a `100%` com leve amortecimento físico) e telemetria gráfica visível.

---

## 2. Insumos Reais Obrigatórios Antes de Modelar (Checklist de Bloqueio)

Nenhuma linha de geometria definitiva do manômetro deverá ser gerada sem que o solicitante/equipe forneça **ao menos os itens 1 a 3** abaixo:

1. **Ficha Técnica / Desenho Técnico Dimensional (PDF/PNG)**:
   - Diâmetro nominal da caixa (`D`, ex.: `63 mm` ou `100 mm`).
   - Diâmetro externo do aro/bezel e profundidade total da caixa (`b`).
   - Tipo de montagem (inferior reto, traseiro concêntrico/excêntrico, com ou sem flange).
   - Bitola e comprimento da conexão roscada + medida do sextavado (`SW`, ex.: `14 mm` ou `22 mm`).
2. **Referências Fotográficas Reais (mínimo 4 ângulos)**:
   - Frontal nítida do mostrador real (para reproduzir exatidão de escala, faixas bar/psi, classe de exatidão, símbolos e tipografia sem inventar marcações).
   - Lateral (revelando perfil do aro baioneta/crimpado, chanfros da caixa e recuo do sextavado).
   - Traseira (tampão de alívio/enchimento de glicerina, se aplicável).
   - Close-up do acabamento do inox (escovado radial vs polido) e do ponteiro/pino central.
3. **Modelo CAD Oficial (`.STEP` / `.IGES`) — Recomendado se disponível**:
   - Se o fabricante/cliente fornecer o STEP, entra pelo pipeline `FreeCAD -> Blender -> GLB`.
   - Caso não exista STEP, peças axissimétricas (caixa, aro, vidro, mostrador) podem ser modeladas com rigor milimétrico via perfil `LatheGeometry` ou Blender a partir do desenho técnico cotado, **e somente o sextavado/conexão roscada** modelado em Blender com chanfros reais.
4. **Condição Estrita para Vista Explodida (Internos)**:
   - **Regra explícita**: A vista explodida (tubo de Bourdon em C ou helicoidal, tirante/biela, setor dentado, pinhão, mola espiral, soquete) **só será implementada se forem fornecidas referências técnicas ou fotos reais do mecanismo interno**. Sem essas referências, a PoC exibirá exclusivamente a desmontagem externa verificável (aro, anel de vedação, visor de vidro, ponteiro, mostrador e caixa) ou apenas a inspeção externa montada.

---

## 3. Escopo Inicial Enxuto: Apenas os 3 Laboratórios Essenciais

Conforme diretriz da Missão 02, os laboratórios serão construídos em duas ondas — iniciando **exclusivamente** pelos 3 essenciais para aprovar o manômetro piloto:

| Ordem | Laboratório | Papel na PoC do Manômetro | Funcionalidades Mínimas Obrigatórias |
|---|---|---|---|
| **1** | **Geometry Lab** (`/lab/geometry`) | Garantir que o manômetro não pareça genérico ou fora de escala | Carregar GLB/geometria híbrida em escala `1 unit = 1 m`; exibir bounding box em **mm**; alternar vistas ortogonais (Frontal, Lateral, Topo); ativar **Modo Blueprint (arestas)** + **Sobreposição de Imagem de Desenho Técnico** (com slider de opacidade) para conferir silhueta |
| **2** | **Material Lab** (`/lab/material`) | Eliminar aparência plástica nos metais e garantir leitura do mostrador | Aplicar especificações da seção `02-MATERIAIS-METALICOS.md` (Inox escovado anisótropo, Inox polido, Latão usinado, Borracha, Vidro transparente); gerador `CanvasTexture` `1024–2048 px` para o mostrador; sliders em tempo real de `roughness`, `metalness`, `anisotropy`, `envMapIntensity` e `opacity` do vidro |
| **3** | **Lighting Lab** (`/lab/lighting`) | Dar acabamento de fotografia industrial de estúdio | Implementar os 3 estúdios PMREM procedurais (`Claro`, `Escuro Cinematográfico`, `Técnico Neutro`); separar `envs.neutral` para o aço inox; ajuste de `key`/`rim`/`exposure`/bloom; overlay de telemetria FPS + draw calls + triângulos + shader programs |

*(Controles simples de pressão ilustrativa `[0..100%]` para girar o ponteiro e órbita macro livre integrarão o shell de validação da PoC; os demais laboratórios — `Shader`, `Assembly`, `Motion`, `Camera`, `Performance` — entram somente após a aprovação estética humana da qualidade do primeiro objeto.)*
