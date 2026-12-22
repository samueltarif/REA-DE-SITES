# 03 — Benchmark de Fontes e Plataformas 3D

## 1. Critérios de avaliação (Orçamento R$ 0,00)

Todas as plataformas foram verificadas por sondagem automatizada real (`fetch_sources.py` -> `D:\REA SITES\docs\missao-03-1a-asset-research\evidencias\candidatos\pesquisa-completa.json`), avaliando código HTTP público, exigência de login/OAuth, proteção anti-bot, licença padrão, formatos nativos e adequação para uso comercial interativo em WebGL.

## 2. Matriz comparativa real observada

| Plataforma / Fonte | Segmento | HTTP Probe | Cadastro | Anti-bot / Bloqueio | Licença dominante | Formatos principais | Viabilidade R$ 0,00 |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **Poly Haven API** (`api.polyhaven.com`) | Artístico, PBR, HDRI | `200` | Não | Nenhum | CC0 1.0 Universal | `.blend`, `.gltf`, `.hdr`, 2K JPG/PNG | **Excelente** |
| **ambientCG API v2** (`ambientcg.com`) | PBR e VFX/Gelo | `200` | Não | Nenhum | CC0 1.0 Universal | ZIP (2K/4K JPG/PNG) | **Excelente** |
| **Generant CAD** (`generant.com/cad-models.html`) | CAD Fabricante | `200` | Não | Nenhum | Uso técnico fabricante (`SOMENTE_ESTUDO`) | `.STEP`, `.GLB` (420 modelos indexados) | **Alta p/ estudo e pipeline** |
| **WIKA 3D** (`wika.com/pt-br/dados_3d.WIKA`) | CAD Fabricante | `200` | CADENAS / Config. | Configurador interativo | Proprietário fabricante | CAD via portal | Manual sob demanda |
| **HEROSE** (`herose.com/de/`) | CAD Fabricante | `200` | Solicitação técnica | Portal VIS | Proprietário fabricante | Solicitação | Manual |
| **Festo / SMC** | CAD Fabricante | `200` | Parcial por part number | Baixo | Termos fabricante | `STEP` / `IGES` | Seleção manual p/ part number |
| **Swagelok / McMaster-Carr** | CAD Fabricante | `200` | Variável / web check | Proteção web (McMaster) | Uso técnico restrito | `STEP` | Restrito a estudo/consulta |
| **Parker Hannifin** | CAD Fabricante | `403` | Sim | Bloqueio automatizado | Proprietário fabricante | `STEP` | Inviável sem conta manual |
| **TraceParts / 3Dfindit** | Biblioteca CAD | `403` | Sim (conta + termos) | Login/cookies CADENAS | Depende do fornecedor | `STEP`, `IGES` | Somente download manual com conta |
| **GrabCAD Library** | Biblioteca CAD | `403` | Sim (conta) | Bloqueio sem sessão | Depende do autor | `STEP`, `IGES`, `SLDPRT` | Download manual c/ revisão jurídica |
| **Fab (Epic Games)** | Artístico | `200` | Conta Epic | Verificação por item | Standard / CC / pago | `GLTF`, `FBX`, `BLEND` | Manual por item gratuito |
| **CGTrader Free** | Artístico | `202` | Sim | Challenge/sessão | Royalty Free / Editorial | `FBX`, `OBJ`, `BLEND` | Manual; validar licença por item |
| **TurboSquid Free** | Artístico | `403` | Sim | Anti-bot HTTP | Editorial / Royalty Free | `FBX`, `OBJ` | Cuidado com itens "Editorial Only" |
| **BlenderKit** | Artístico / PBR | `200` | API autenticada | Queue cliente | CC0 / Royalty Free | `.blend` | Útil via add-on autenticado no Blender |
| **Sketchfab Free** | Artístico | `200` | Login / OAuth | Download autenticado | CC-BY / CC0 misto | `GLTF`, `USDZ` | Excelente com atribuição (CC-BY) ou CC0 |
| **ShareTextures** | PBR / Artístico | `200` | Não | Nenhum | CC0 1.0 | Texturas PBR | Alternativa CC0 complementar |
| **3DTextures.me** | PBR / VFX | `403` | Não | Bloqueio user-agent HTTP | CC0 1.0 | PNG | Download via navegador |
| **Poliigon / Superhive** | PBR / Artístico | `200` | Sim / Pago | Majoritariamente pago | Comercial pago | `.blend`, texturas | Fora do orçamento (apenas amostras) |

## 3. Achados operacionais

1. Para aquisição **autônoma, gratuita, rastreável e juridicamente limpa para WebGL comercial**, **Poly Haven + ambientCG** lideram com folga absoluta: APIs JSON públicas sem CAPTCHA/login, hashes/tamanhos estáveis e licença **CC0 1.0 Universal** (`COMERCIAL_WEB_APROVADO`).
2. Entre fabricantes industriais sem login, **Generant** destacou-se ao expor `420` links diretos `.STEP` + `.GLB` sem formulário nem anti-bot, porém sem licença explícita de redistribuição 3D pública (`SOMENTE_ESTUDO`).
3. Agregadores CAD populares (**TraceParts**, **3Dfindit**, **GrabCAD**) retornaram `403` para automação anônima por exigirem conta gratuita ou cookies de sessão; conforme regra da missão, nenhum bloqueio ou login foi contornado.
