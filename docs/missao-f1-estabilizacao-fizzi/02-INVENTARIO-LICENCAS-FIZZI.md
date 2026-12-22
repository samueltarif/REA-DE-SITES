# Inventário de Licenças e Atribuições — `premium-react-engine` (Base Fizzi)

> Missão: **M-F1** · Executor: **Antigravity** · Data: **2026-12-17**  
> Referência: `ERR-0044` / `REG-0008` / `ADR-0026`

## 1. Inventário Completo dos Recursos Artísticos (`public/` e runtime)

| Categoria | Arquivo / Recurso | Tamanho | Origem verificada | Licença real verificada | Uso permitido na F1 (base local) | Restrições para o Site 01 autoral (F3+) |
|---|---|---|---|---|---|---|
| **Modelo 3D** | `public/Soda-can.gltf` + `public/Soda-can.bin` | 3.393 B + 91.332 B | `prismicio-community/course-fizzi-next` (`referencias/fizzi/original/public/`) — SHA-256 idêntico | **Apache-2.0** (`LICENSE` preservado na raiz de `premium-react-engine`) | Permitido como base técnica de referência | Substituir por modelo autoral/Blender com identidade própria (ADR-0026) |
| **Texturas (Rótulos)** | `public/labels/cherry.png`, `grape.png`, `lemon-lime.png`, `strawberry.png`, `watermelon.png` (1086×583 px) | 86,8 KB – 94,9 KB cada | `prismicio-community/course-fizzi-next` | **Apache-2.0** (código/repositório) + **marca fictícia Fizzi** (Seção 6 da Apache-2.0 exclui marcas registradas) | Permitido apenas na base demonstrativa/estabilização F1 | **Proibido reutilizar** marca/rótulos Fizzi no Site 01 comercial; criar rótulos originais em pt-BR |
| **Imagem Mobile Fallback** | `public/images/all-cans-bunched.png` (1603×1791 px) | 2.091.717 B (~2,0 MB) | `referencias/fizzi/recursos/all-cans-bunched.png` (assets públicos do curso Fizzi) | Conteúdo promocional do curso Fizzi (`Apache-2.0` do projeto de exemplo, marca Fizzi) | Permitido apenas na base demonstrativa/estabilização F1 | **Substituir** por render autoral das latas da marca própria do Site 01 |
| **HDRIs (IBL)** | `public/hdr/lobby.hdr` (24.759 B), `public/hdr/field.hdr` (25.680 B) | 24,7 KB + 25,6 KB | `prismicio-community/course-fizzi-next` (SHA-256 idêntico) — HDRIs de ambiente no estilo Poly Haven / Drei presets (`st_fagans_interior` etc.) | **Apache-2.0** (via repo Fizzi; origem Poly Haven típica **CC0-1.0**) | Permitido sem restrições | Permitido ou substituível por HDRIs CC0 da `biblioteca-3d/` |
| **Nuvens (VFX runtime)** | `cloud.png` (carregado por `@react-three/drei` `<Clouds>` de `pmndrs/drei-assets`) | 92.279 B (~90,1 KB), SHA-256 `61556B38...F85EE` | `pmndrs/drei-assets` (`9225a9f1...`) | **CC0-1.0 Universal (Domínio Público)** | Internalizado em `public/textures/cloud.png` para execução 100% offline | Permitido (CC0-1.0) |
| **Fonte Tipográfica** | `public/fonts/Alpino-Variable.woff` (33.668 B) + `.woff2` (44.544 B) | 33,6 KB + 44,5 KB | **Indian Type Foundry (ITF)** — Designers: Jérémie Hornus, Alisa Nowak (inspeção direta da tabela `name` do `.woff`) | **ITF Free Font License / Fontshare Terms** (`https://fontshare.com/terms`) — **NÃO é Apache-2.0** | Uso gratuito permitido; exige **crédito explícito à ITF / Alpino Variable** em créditos de design/produção (`nameID=13`) | Em produção comercial: manter crédito à ITF/Fontshare ou substituir por fonte **SIL OFL 1.1** (Google Fonts) |
| **Decodificadores Draco** | `public/draco/draco_decoder.js`, `.wasm`, `draco_encoder.js`, `draco_wasm_wrapper.js` | 1,71 MB total | Google Draco (`three/examples/jsm/libs/draco/gltf/`) | **Apache-2.0** | Permitido | Permitido (Apache-2.0) |
| **Áudio** | *(nenhum arquivo de áudio no projeto)* | 0 B | N/A | N/A | N/A | Se houver áudio no Site 01+, verificar licença CC0/CC-BY antes |
| **Ícone / Logos SVG** | `src/app/icon.svg`, `src/components/FizziLogo.tsx`, `src/components/CircleText.tsx` | Inline SVG/TSX | `prismicio-community/course-fizzi-next` | **Apache-2.0** (código) / marca fictícia Fizzi | Permitido apenas na base demonstrativa F1 | Substituir por identidade visual original no Site 01 (ADR-0026) |

## 2. Dependências de Software Principais (`package.json`)

| Pacote | Versão | Licença |
|---|---|---|
| `next`, `react`, `react-dom` | `14.2.35`, `18.3.1` | **MIT** |
| `three`, `@react-three/fiber`, `@react-three/drei` | `0.167.1`, `8.17.6`, `9.111.3` | **MIT** |
| `zustand`, `clsx`, `tailwindcss` | `4.5.5`, `2.1.1`, `3.4.10` | **MIT** |
| `@prismicio/*` | `7.11.0`, `1.6.0`, `2.8.0` | **Apache-2.0** |
| `gsap`, `@gsap/react` | `3.12.5`, `2.1.1` | **Standard GreenSock License** (gratuito para sites comerciais padrão sem revenda em ferramentas pagas) |

## 3. Conclusões para Governança (`ERR-0044`)
1. **Descoberta importante na tabela `name` de `Alpino-Variable.woff`**: a fonte pertence à **Indian Type Foundry (Fontshare)** sob termos próprios (`https://fontshare.com/terms`) que exigem atribuição à ITF e ao nome da fonte, não estando coberta pela Apache-2.0 do Fizzi.
2. **Separação obrigatória antes da F3**: nenhum texto, rótulo, logo (`FizziLogo`) ou imagem da marca **Fizzi** pode ser reutilizado no Site 01 autoral.
3. **Preservação de atribuição**: o arquivo `D:\REA SITES\premium-react-engine\LICENSE` (Apache-2.0 da Prismic) permanece preservado integralmente na base.
