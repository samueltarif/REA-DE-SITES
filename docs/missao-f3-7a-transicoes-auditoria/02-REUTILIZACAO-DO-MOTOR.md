# Auditoria da Reutilização do Motor (`premium-react-engine`)

**Objetivo:** avaliar se a arquitetura atual criada até a `M-F3.7A` suporta novos sites comerciais em outros segmentos com baixo consumo de tempo e tokens, sem implementar o Site 02 nesta missão.

---

## 1. Inventário Arquitetural Observado

Verificado via leitura direta de `src/engine/`, `src/components/site-vitaminas/` e varredura por `tarif|vitamina|goma|morango|framboesa` em `src/engine/`:

| Camada | Diretório / Módulos | Acoplamento ao produto S. Tarif | Reaproveitamento |
|---|---|---|---|
| **Core gráfico & palco** | `src/engine/site/SiteStage.tsx`, `SiteEnvironment.tsx`, `FrameGovernor.tsx`, `SiteLoader.tsx`, `WebGLErrorBoundary.tsx`, `SceneTelemetryBridge.tsx`, `qualityController.ts` | **Nenhum** (`Select-String` encontrou 0 identificadores de domínio em `src/engine/`) | **100% reutilizável direto** |
| **Sistema de câmera e rolagem** | `src/engine/site/scrollStory.ts`, `ScrollStoryRig.tsx`, `useStoryScroll.ts`, `productImpulse.ts`, `productRect.ts`, `StageBackdrop.tsx` (`TypePlane`) | **Nenhum** em runtime (apenas comentário ilustrativo em `productImpulse.ts` e `productRect.ts`) | **100% reutilizável direto** |
| **Componentes comerciais de UI** | `src/engine/site/MagneticButton.tsx`, `src/engine/site/Reveal.tsx` (`RevealWords`, `FadeUp`) | **Nenhum** | **100% reutilizável direto** |
| **Sistema VFX** | `src/engine/vfx/AmbientParticles.tsx`, `Droplets.tsx`, `liquidShaders.ts`, `rippleField.ts`, `vfxQuality.ts`, `waterSurface.ts` | `liquidShaders.ts` (linha 46) apenas como nome de chave/shader; matemática e buffers totalmente parametrizáveis | **Reutilizável por seleção de efeito** (água/partículas opcionais conforme o segmento) |
| **Camada específica do produto (Site 01)** | `src/components/site-vitaminas/` (`VitaminasSitePage.tsx`, `VitaminasSiteScene.tsx`, `siteContent.ts`, `siteLook.ts`, `siteStory.ts`, `siteMotion.ts`, `Sections*.tsx`, `SiteChrome.tsx`) + `src/components/lab-vitaminas/*` + `src/app/vitaminas/` | **Totalmente específica das vitaminas** (nós `PRODUCT_NODES`, `VitaminasModel`, copy, cores, `MOBILE_FRAMING`, seções) | **Template estrutural / configuração a clonar e adaptar por site** |
| **Herança Fizzi (`RootLayout`)** | `src/app/layout.tsx`, `src/components/FizziShell.tsx`, `public/fonts/Alpino-Variable.woff2` | acoplado ao layout raiz compartilhado (`bg-yellow-300`, fonte `Alpino`, Prismic preview) | **Dependência desnecessária** para novos sites autorais |

---

## 2. Respostas Objetivas às 5 Perguntas da Direção Técnica

### 1. O motor está pronto para o segundo site?
**Sim, com ressalva organizacional menor.** Toda a infraestrutura difícil — palco persistente, `FrameGovernor` adaptativo, HDRI + `Lightformer`, `ContactShadows`, câmera cinematográfica `ScrollStoryRig`, interpolador `scrollStory.ts`, `TypePlane` refratado pelo produto, `RevealWords`, `MagneticButton`, `usePagePaint`, véu progressivo `.site-veil`, ponte de rodapé `.site-footer-bridge` e `ProgressRail` — já vive isolada em `src/engine/site/` sem dependência de código de vitaminas. A única limpeza simples recomendada antes ou durante o Site 02 é mover o fundo `bg-yellow-300` / fonte `Alpino` de `app/layout.tsx` para rotas Fizzi/CMS, ou manter o padrão atual de layout por sub-rota (`/segundo-site/layout.tsx`).

### 2. Quais etapas anteriores poderão ser eliminadas?
Na criação do Site 02, ficam **eliminadas**:
- Criação do controlador adaptativo de qualidade e telemetria (`F1` / núcleo `engine`);
- Pesquisa e prototipagem vetorial inicial de direção de integração sem caixas retangulares (`M-F3.1` rodada 2 e validações do véu bilateral / ponte de rodapé `M-F3.7A`);
- Criação do zero de `SiteStage`, `FrameGovernor`, `ScrollStoryRig`, `useStoryScroll`, `SiteLoader`, `StageBackdrop` (`TypePlane`), `StoryLights`, `RevealWords` e `MagneticButton` (`M-F3.6`);
- Retrabalho de protocolo de shader/colorspace PBR e `asset-validator` (`M-F3.3`/`M-F3.4` já estabilizaram sRGB vs linear, HDRI 1K e quantização WebP/GLB).

O Site 02 pode ir direto de **Briefing + Identidade/Rótulo + Modelagem Blender/GLB + Cena/Configuração no motor existente** para otimização e validação visual.

### 3. Quais componentes poderão ser reaproveitados diretamente?
- **Motor R3F/Scroll (`src/engine/site/`):** `SiteStage`, `SiteEnvironment`, `FrameGovernor`, `SiteLoader`, `ScrollStoryRig`, `scrollStory`, `useStoryScroll`, `StoryLights`, `StageBackdrop` (`TypePlane`), `productImpulse`, `productRect`, `usePagePaint` (basta extrair `siteContent` ritual opcional), `Reveal`, `MagneticButton`.
- **Base de utilitários (`src/engine/`):** `qualityController`, `WebGLErrorBoundary`, `SceneTelemetryBridge`, `progressDriver`, `framing`.
- **VFX (`src/engine/vfx/`):** `AmbientParticles`, `Droplets`, `waterSurface`/`liquidShaders` (quando o produto pedir água/condensação/brilho).
- **Estilos e verificação:** classes `.site-veil`, `.site-veil-ritual-*`, `.site-footer-bridge` e `.site-rail` (`site.css`), além de `ferramentas/verificar-requisitos-site/`.

### 4. O que precisará ser criado para cada novo segmento?
1. **Assets 3D autorais:** modelagem no Blender + texturas/rótulos `pt-BR` + exportação GLB desktop/mobile validada pelo `3d-toolchain/asset-validator`.
2. **Pacote de direção e cena do produto (`src/components/site-<segmento>/`):**
   - `siteContent.ts` (textos comerciais em `pt-BR`, preços ilustrativos, assinatura `Design e desenvolvimento por S. Tarif`);
   - `siteLook.ts` (`LOOK`, `LIGHT_STOPS`, `panels` e `tuneSiteMaterials` ajustados aos materiais do novo objeto);
   - `siteStory.ts` (`DESKTOP_KEYS`, `MOBILE_KEYS`, `BG_STOPS`, `GLOW_STOPS` ajustados à silhueta e escala do novo objeto);
   - `siteMotion.ts` (linha do tempo própria de peças — ex.: abertura, encaixe, rotação — no lugar da dispersão de gomas);
   - `<Produto>Model.tsx` e `<Produto>SiteScene.tsx`.
3. **Rota Next.js (`src/app/<segmento>/`):** `page.tsx`, `layout.tsx` (fontes/metadados `pt-BR`) e `site.css` com tokens `--bg`, `--glow` e variáveis de cor da marca.

### 5. Existe algum impedimento técnico real?
**Não existe impedimento técnico bloqueador** para iniciar um segundo site. Os únicos pontos de atenção conhecidos são:
- **Desempenho de vidro transmissivo em desktop integrado (`~30 FPS`) e boot de `~8 s`:** se o Site 02 usar materiais opacos/metálicos/foscos (ex.: automóvel, cosmético sólido, eletrônica, relógio), tende naturalmente a rodar mais rápido que o frasco de vidro com 76 gomas internas; se usar muito vidro com refração, recomenda-se abordar o pré-carregamento de PMREM antes de escalar para vários sites.
- **Acoplamento cosmético no `app/layout.tsx` raiz (`bg-yellow-300` / `FizziShell` / fonte `Alpino`) e acoplamento de `usePagePaint.ts` com `RITUAL.steps`:** triviais de parametrizar/desacoplar (meio dia de ajuste, zero risco arquitetural).
