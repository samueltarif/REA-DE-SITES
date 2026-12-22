# 05 — Planejamento Técnico de Viabilidade (Pilha R3F / Fizzi para F3.3–F3.7)

> **Distinção obrigatória:** este documento define **apenas a viabilidade técnica e arquitetura planejada** (F3.1). **Nenhum código do `premium-react-engine` foi alterado e nenhuma modelagem definitiva foi iniciada.**  
> **Pilha aprovada (`ADR-0019`):** Next.js + React + TypeScript + Three.js + React Three Fiber + Drei + GSAP + ScrollTrigger + Zustand + Blender (`glTF/GLB`).  
> **Proibições permanentes:** nunca substituir o 3D interativo por vídeo pré-renderizado ou sequência de imagens no scroll (`ADR-0001`), e nunca encerrar o produto dentro de `<canvas>` com bordas visíveis ou fundo distinto da página (`REQ-AMB`).

## 1. Integração Contínua HTML × WebGL (`REQ-AMB` / `ERR-0061`)

- **Canvas persistente (`position: fixed`, `inset: 0`, `z-index` coordenado, `alpha: true`):** um único `<ViewCanvas>` transparente ocupa toda a janela de ponta a ponta sobre o gradiente contínuo HTML/CSS, eliminando qualquer recorte, caixa ou transição brusca entre seções.
- **Camada de solo e água unificada:** plano horizontal fino sob o frasco usando shader transparente que desvanece suavemente para alfa zero nas bordas (`radial fade`) combinado a sombra de contato (`ContactShadows` com atualização controlada ou plano de AO assado em textura), criando o reflexo aquático contínuo sem bordas visíveis.
- **Z-index tipográfico e 3 planos:** tipografia HTML editorial posicionada entre planos com transição de câmera suave; elementos de 1º plano WebGL passam à frente ou atrás do produto sem cortar em fronteiras de `<section>`.

## 2. Pré-compilação, Fluidez e Controle Adaptativo (`ERR-0037`, `ERR-0054`)

- **Pré-compilação integral (`renderer.compileAsync`):** antes de liberar a experiência interativa (`splash/carregamento em pt-BR`), tornar todos os materiais (vidro, metal cromo, rótulo anisotrópico, gomas rubi, gotas) temporariamente ativos na cena para eliminar o travamento de `100–217 ms` identificado na F1 (`ERR-0054`).
- **Controle de qualidade (`ADR-0015`):** manter o modo `Auto` (único dinâmico medindo frame-time médio em janela deslizante) e os modos fixos persistidos em `localStorage` (`Econômico`, `Alto`, `Ultra`).
- **Render sob demanda em repouso (`ERR-0037`):** quando `scroll` e interações estiverem parados além da tolerância, reduzir ou suspender atualizações desnecessárias, preservando bateria no celular.

## 3. Estratégia de Ativos, Instancing, Vidro e Líquidos (Desktop vs. Mobile)

| Elemento | Desktop (`Alto`/`Ultra`) | Mobile / `Econômico` | Risco / Cuidado Técnico |
|---|---|---|---|
| **Frasco (vidro ampulheta)** | `MeshPhysicalMaterial` (`transmission` calibrado, `ior: 1.5`, `thickness`, `envMapIntensity`) com camada dupla interna/externa | Transparência física otimizada sem múltiplos render passes (`transparent + fresnel specular`), reduzindo `overdraw` | Custo de `transmission` FBO extra em GPUs mobile modestas; alternar para shader Fresnel leve no perfil `Econômico`. |
| **Tampa & Rótulo** | `metalness: 1.0`, `roughness: 0.08` (cromo) e anisotropia lavanda (rótulo pt-BR `KTX2`/`WebP <= 1024 px`) | Mesmos GLBs compartilhados; textura `<= 512 px` no `Econômico` | Sem HDRI CC0 calibrado, o cromo fica escuro (`ERR-0011`, `ERR-0058`). |
| **Gomas & Variações** | `InstancedMesh` único (até 40 instâncias) com `color/tint` sutil e fake subsurface no fragment shader | Máximo `16–20` instâncias; zero deformação vertex por instância | Colisões em tempo real pesam no JS mobile → usar trajetórias pré-assadas (baked curves) no Blender regidas pelo `ScrollTrigger` (Cenas 04 e 08). |
| **Frutas & Folhas** | Retopologia `< 3k` tris por fruta + normal map; instanciadas nas camadas de 1º/2º/3º planos | Metade das instâncias periféricas; sem pós-processamento DOF | Excesso de transparência/alpha clipping derruba taxa de quadros no mobile. |
| **Água, Gotas e Respingos** | Malhas esculturais assadas (arco de splash) + gotas procedurais IOR 1.33 + ondas senoidais em vertex shader | Splash leve único + 4 gotas fresnel; zero simulação fluida em tempo real | Simulação física de fluido real inviável a 60 FPS no browser → usar VAT/curvas assadas e shaders leves. |
| **Iluminação (HDRI)** | Exclusivamente HDRIs CC0 auditados de `biblioteca-3d/` com registro SHA-256 (`ERR-0058`) | PMREM `256 px` pré-filtrado | Reutilização de `lobby.hdr` / `field.hdr` proibida. |
| **`prefers-reduced-motion` e WebGL limitado** | Respeitar média de `prefers-reduced-motion`: substituir travessias e dispersões rápidas por transições diretas estáveis entre ângulos | Fallback estático leve (AVIF/WebP integrado sem borda/moldura) apenas se contexto WebGL2 falhar | Garantir descarte explícito (`geometry/material/texture.dispose()`) ao desmontar componentes. |

## 4. Resumo dos Recursos que Precisarão Ser Modelados / Preparados (F3.2–F3.6)

- **Modelagem própria obrigatória no Blender:** (1) Frasco ampulheta dupla face, (2) Tampa cromo domo, (3) Rosca helicoidal gargalo/tampa, (4) Malha de rótulo UV envolvente, (5) Goma rubi + 3 variações orgânicas, (6) Fruta inteira e cortada (ou CC0 validado e retopologizado), (7) Folha botânica fina, (8) Arco escultural de respingo líquido, (9) Superfície ondulada de água base.
- **Shaders & Texturas autorais:** Textura lavanda escovada + tipografia `S. Tarif / Vitaminas em Gomas` em **pt-BR**, shader rubi translúcido microcristalino, shader Fresnel para gotas, shader fade radial do plano reflexivo.
