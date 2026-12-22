# 09 — Classificação Jurídica e de Licenças dos Recursos 3D

Regra central da missão: **download gratuito (`R$ 0,00`) não equivale automaticamente a autorização comercial em WebGL**. Cada item do catálogo recebeu uma das 5 classes definidas em `D:\REA SITES\skills\3d-asset-research\scripts\catalog_schema.py`.

## 1. Taxonomia adotada

| Classe | Significado Operacional | Pode publicar em WebGL comercial? | Quantidade no catálogo atual (`45` itens) |
| :--- | :--- | :--- | :---: |
| `COMERCIAL_WEB_APROVADO` | CC0 1.0 Universal, Domínio Público, MIT ou Apache-2.0 sem restrições comerciais | **Sim** (com ressalva de marcas registradas visíveis) | **33** |
| `ATRIBUICAO_NECESSARIA` | CC-BY 4.0 ou equivalente exigindo crédito explícito ao autor na página/site | **Sim, com atribuição** | **0** |
| `SOMENTE_ESTUDO` | CAD oficial de fabricante ou autor sem cláusula pública autorizando publicação WebGL | **Não** (apenas P&D interno e referência dimensional) | **12** |
| `LICENCA_PENDENTE` | Página ou arquivo sem texto conclusivo de licença | **Não** (aguarda validação jurídica) | **0** |
| `UTILIZACAO_RESTRITA` | Proíbe distribuição interativa em web/3D, exige assinatura paga ou marca proteção editorial | **Não** | **0** |

## 2. Distribuição real no catálogo consolidado (`45` assets)

1. **33 assets `COMERCIAL_WEB_APROVADO` (CC0 1.0 Universal)**:
   - `8` entradas de modelos artísticos **Poly Haven** (`Camera_01`, `brass_blowtorch`, `bench_vice_01`, `alarm_clock_01`, cada um em `.blend` + `.gltf`).
   - `6` HDRIs **Poly Haven** 2K (`.hdr`).
   - `16` conjuntos PBR **ambientCG** 2K-JPG (`Metal049A`, `Metal032`, `Metal009`, `Metal038`, `Metal007`, `Metal048A`, `Metal008`, `Metal047B`, `Metal055A`, `Metal012`, `PaintedMetal004`, `Metal027`, `Rubber004`, `Rubber001`, `Plastic013A`, `Plastic010`).
   - `3` conjuntos VFX **ambientCG** 2K-JPG (`Ice003`, `Ice002`, `Snow014`).
2. **12 assets `SOMENTE_ESTUDO` (Generant Engineering)**:
   - `6` arquivos `.STEP` + `6` `.GLB` (`4GDR-500B`, `4GDR-1000B`, `CRV-500B`, `CRV-4`, `PMV-2F`, `CV-375`).
   - Baixados legitimamente de `https://www.generant.com/cad-models.html` sem contorno de login, mas classificados como `SOMENTE_ESTUDO` porque arquivos CAD de fabricantes tipicamente servem à engenharia de aplicação/integração de clientes e não autorizam implicitamente redistribuição pública em websites comerciais de terceiros sem anuência formal.

## 3. Ressalvas críticas de propriedade intelectual (Trademark & Copyright)

- **Poly Haven `Camera_01` (`COMERCIAL_WEB_APROVADO` em CC0 com ressalva de marca)**: a inspeção visual das texturas (`exp1-final-macro.png`) comprova gravações literais **`LEICA`**, **`SUMMILUX-M`** e **`WETZLAR`** na objetiva e no corpo. Embora a geometria e as texturas estejam publicadas em **CC0**, a exposição dessas marcas em vitrine comercial pode violar direitos marcários (*trademark*). Para uso comercial em produção de cliente, a textura/inscrição deverá ser editada para remover logotipos de terceiros; para fins deste estudo interno de P&D e benchmark de renderização, a fidelidade original foi preservada e documentada.
- **Válvula demonstrativa (`valve-demo.blend`)**: modelo demonstrativo autoral interno da Missão 03 com novos materiais CC0 aplicados exclusivamente em cópia isolada (`exp3-valve-upgraded.blend`).
- **Nenhum script externo foi executado**: todos os `.blend` baixados passaram por `--factory-startup --disable-autoexec`.
