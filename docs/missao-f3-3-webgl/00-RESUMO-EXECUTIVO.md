# M-F3.3 — Resumo Executivo: Preparação WebGL e Laboratório Interativo `/lab/vitaminas`

**Projeto:** REA SITES — Premium 3D Studio · **Produto:** S. Tarif — Vitaminas em Gomas (Identidade A + contraste B)  
**Responsável:** Samuel Tarif · **Executor:** Antigravity  
**Orçamento adicional utilizado:** R$ 0,00 · **Estado da F3.4:** NÃO iniciada

---

## 1. Como Abrir e Testar Agora no Navegador (Comando e URL)

No PowerShell, a partir da pasta do motor React/R3F:

```powershell
cd "D:\REA SITES\premium-react-engine"
npm run start -- -H 127.0.0.1 -p 3133
```

Depois, abra no navegador: **`http://127.0.0.1:3133/lab/vitaminas`**  
*(Obs.: usou-se a porta `3133` porque a porta `3100` encontrava-se ocupada localmente por outro processo; para encerrar ao terminar, use `Ctrl+C`.)*

---

## 2. Checklist dos 16 Entregáveis Solicitados na M-F3.3

| # | Entregável | Status / Evidência Verificada |
|---|---|---|
| 1 | Modelos GLB produzidos | `experimentos-3d/f3-3-webgl/glb/s-tarif-{master-web,desktop,mobile}.glb` e cópia em `premium-react-engine/public/models/s-tarif/` |
| 2 | Variantes Desktop e Mobile | Desktop: **1,50 MB** (71.355 tris, WebP) · Mobile: **1,13 MB** (54.377 tris, 46 gomas distribuídas, WebP 1024 px) |
| 3 | Relatórios do `asset-validator` | `docs/missao-f3-3-webgl/relatorios-validator/{master-web-dev,desktop-commercial,mobile-commercial,mobile-balanced}.{json,html}` — todos **EXIT 0 (`APROVADO_COM_RESSALVAS`, 0 FAIL)** |
| 4 | Materiais e texturas | `rotulo_AB_{basecolor,orm,normal}.png` em `public/models/s-tarif/textures/` + mapeamento PBR WebGL em `vitaminasMaterials.ts` + modal visualizador |
| 5 | Laboratório interativo funcional | Rota `/lab/vitaminas` em `premium-react-engine`: giro livre/toque, zoom, reset, 3 HDRIs CC0 locais, 8 câmeras, troca `Master/Desktop/Mobile`, wireframe, inspetor por componente, 4 testes de pivô e qualidade `Auto/Econômico/Alto/Ultra` |
| 6 | URL local para teste | `http://127.0.0.1:3133/lab/vitaminas` |
| 7 | Comando de inicialização | `cd "D:\REA SITES\premium-react-engine"; npm run start -- -H 127.0.0.1 -p 3133` |
| 8 | Comparativo Blender × navegador | `docs/missao-f3-3-webgl/comparativos/comp-{01..09}.png` e análise em `03-COMPARATIVO-BLENDER-VS-WEBGL-E-DESEMPENHO.md` |
| 9 | Capturas Desktop e Mobile | 6 resoluções verificadas em `docs/missao-f3-3-webgl/capturas/vp-*.png` (`1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`, `360×800`) |
| 10 | Vídeo curto das interações | `docs/missao-f3-3-webgl/capturas/demo-interacao-lab-vitaminas.webm` |
| 11 | Relatório de desempenho | `03-COMPARATIVO-BLENDER-VS-WEBGL-E-DESEMPENHO.md` e `desempenho_browser.json` (`39–60 FPS` em GPU física Intel UHD D3D11) |
| 12 | Problemas encontrados e soluções | Documentados em `03-COMPARATIVO-BLENDER-VS-WEBGL-E-DESEMPENHO.md` (§ 4) e registrados na `PROJECT-MEMORY` |
| 13 | Arquivos e componentes reutilizáveis | Listados na Seção 3 abaixo (todos `<= 200` linhas por arquivo de lógica) |
| 14 | Pendências técnicas e artísticas | Listadas na Seção 4 abaixo |
| 15 | Atualização da memória permanente | Autorizações `APR-0021`/`APR-0022`, conclusão `M-F3.3`, trabalho `WRK-0014`, checkpoints e erros atualizados via `memoria.cmd` |
| 16 | Backup e validação | `memoria validate` (`0 FAIL`) + `memoria backup` + pacote portátil `galeria.html` e `S-Tarif-F3-3-Entregas-Portatil.zip` |

---

## 3. Arquivos e Componentes Reutilizáveis Criados (Todos `<= 200` Linhas)

- `premium-react-engine/src/app/lab/vitaminas/page.tsx` — página `/lab/vitaminas` full-bleed em `pt-BR` com pausa automática em aba oculta (`visibilitychange`) e rodapé obrigatório `"Design e desenvolvimento por S. Tarif"`.
- `premium-react-engine/src/components/lab-vitaminas/vitaminasConfig.ts` — catálogo de variantes, 3 HDRIs CC0 locais (`/hdr/*.hdr`), 8 câmeras e texturas PBR.
- `premium-react-engine/src/components/lab-vitaminas/vitaminasMaterials.ts` — upgrade PBR `MeshPhysicalMaterial` para vidro, cromo, gomas rubi, água, rótulo e frutas (`vertexColors`), filtragem por componente e descarte controlado de materiais.
- `premium-react-engine/src/components/lab-vitaminas/VitaminasModel.tsx` — carregador glTF com clonagem segura, pré-compilação `compileAsync` e animação amortecida dos pivôs (`Pivot_Tampa_Rosca`, `Pivot_Rotulo`, `Grupo_Gomas_Internas`, `Grupo_Frutas_Organicas`, `Grupo_Agua_3D`).
- `premium-react-engine/src/components/lab-vitaminas/VitaminasScene.tsx` — `<Canvas>` com névoa contínua lavanda, `<ContactShadows frames={1} />`, `<OrbitControls>` e `WebGLErrorBoundary` próprio (`S. Tarif`).
- `premium-react-engine/src/components/lab-vitaminas/VitaminasControls.tsx`, `VitaminasInspectorControls.tsx`, `VitaminasTexModal.tsx` — painel retrátil de inspeção, telemetria em tempo real e visualizador das texturas PBR.
- Scripts reproduzíveis em `experimentos-3d/f3-3-webgl/scripts/`: `inspect_master.py`, `bake_and_prepare.py`, `export_variants.py`, `capture_lab_vitaminas.mjs`, `render_blender_ab_refs.py`, `build_comparisons.py`, `build_portable_gallery.py`.

---

## 4. Pendências Técnicas e Artísticas (Para Revisão e Próximas Fases)

1. **Aprovação humana da M-F3.3 (Samuel Tarif):** inspeção interativa em `/lab/vitaminas` antes de liberar `F3.4`.
2. **Morangos e frutas com textura UV dedicada (F3.4):** o corte branco de `Morango_Hero_Cortado` usa `Vertex Color` no protótipo; ganhará mapa UV fotográfico e sementes refinadas na F3.4.
3. **Shader de água, gotas e cáusticas WebGL (F3.5):** ampliar realismo especular e microbolhas animadas sem degradar `60 FPS`.
4. **Dimensão NPOT do rótulo (`2048×406` -> `2048×512`) e KTX2 UASTC (F3.7):** eliminar avisos `TEXTURE_NPOT` / `NORMAL_MAP_LOSSY` do `asset-validator` na otimização final.
5. **Teste em aparelho celular físico real (`ERR-0042`):** permanece pendente validação manual de FPS em smartphone real (nesta etapa foi executada emulação mobile `390×844` e `360×800` sobre D3D11).
