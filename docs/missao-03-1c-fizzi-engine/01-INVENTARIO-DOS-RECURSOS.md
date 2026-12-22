# 01 — Inventário dos Recursos e Referências Oficiais

## 1. Repositórios Oficiais Clonados

| Projeto | Origem Oficial | Destino Local (Intacto) | Commit Verificado | Licença |
|---|---|---|---|---|
| **Fizzi** (`course-fizzi-next`) | `https://github.com/prismicio-community/course-fizzi-next.git` | `D:\REA SITES\referencias\fizzi\original` | `0f55a83a499c0c1b95c8f819f103d82de007e555` (`main`) | `Apache-2.0` |
| **Suburbia** (`suburbia`) | `https://github.com/prismicio-community/suburbia.git` | `D:\REA SITES\referencias\suburbia\original` | `4a09e672e9b4fbf02428ddaf705e3458a9946131` (`main`) | `Apache-2.0` / Prismic course repo |

## 2. Recursos Públicos Inspecionados

- **Curso oficial Fizzi**: `https://prismic.io/courses/fizzi-3d-website` (lido via `fetch`; documenta uso explícito de Tailwind v3 + Prismic + R3F + GSAP).
- **Endpoint público de leitura Fizzi Prismic**: `https://fizzi.cdn.prismic.io/api/v2` -> salvo em `D:\REA SITES\referencias\fizzi\recursos\fizzi-public-home.json` (`245` linhas) + imagem mobile oficial `all-cans-bunched.png` (`2.091.717` bytes, SHA-256 `9b9d16fb...af794a49`) salva em `referencias/fizzi/recursos/all-cans-bunched.png` e `premium-react-engine/public/images/all-cans-bunched.png`.
- **Figma do Fizzi (`https://fig.page/fizzi`)**:
  - Redirecionou via Playwright para `https://www.figma.com/pt-br/comunidade/file/1408225426877500890/fizzi-soda-site-design-next-js-prismic-course`.
  - Acesso via `fetch` direto retornou `403` CloudFront; via Playwright exibiu a página pública da comunidade Figma sem autenticação (screenshot em [figma-fizzi-community.png](file:///D:/REA%20SITES/docs/missao-03-1c-fizzi-engine/evidencias/figma-fizzi-community.png)). Não foi realizado login ou download automatizado por exigência de autenticação.
- **Referências Lumette (`Stamen` e `Shoyu`)**: Verificado que `D:\REA SITES\referencias\` contém apenas `fizzi`, `suburbia` e `README.md`. Os kits `Stamen` e `Shoyu` não existem localmente no workspace e não foram obtidos sem licença.

## 3. Inventário de Assets Públicos do `premium-react-engine` (`public/`)

Catálogo completo com hashes SHA-256 em [inventario-assets.json](file:///D:/REA%20SITES/docs/missao-03-1c-fizzi-engine/inventario-assets.json):
- Modelo 3D: `Soda-can.gltf` (`3.393` B) + `Soda-can.bin` (`91.332` B, `KHR_draco_mesh_compression`).
- Decoders Draco locais (copiados de `three/examples/jsm/libs/draco/gltf/`): `draco_decoder.js` (`512.465` B), `draco_decoder.wasm` (`192.420` B), `draco_wasm_wrapper.js` (`58.456` B), `draco_encoder.js` (`954.360` B).
- Ambientes HDRI: `lobby.hdr` (`24.759` B), `field.hdr` (`25.680` B).
- Rótulos PBR sRGB: `cherry.png` (`90.789` B), `grape.png` (`86.876` B), `lemon-lime.png` (`94.959` B), `strawberry.png` (`88.421` B), `watermelon.png` (`88.979` B).
- Fonte variável local: `Alpino-Variable.woff` (`33.668` B) e `Alpino-Variable.woff2` (`44.544` B).
- Imagem mobile offline: `images/all-cans-bunched.png` (`2.091.717` B).
