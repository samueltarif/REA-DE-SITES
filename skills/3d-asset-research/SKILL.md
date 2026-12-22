---
name: 3d-asset-research
description: Pesquisa autônoma, aquisição gratuita licenciada (R$ 0,00), validação CAD/Blender, classificação de licenças e catalogação SHA-256 de modelos 3D, materiais PBR, HDRIs e recursos VFX.
---

# Skill Permanente: `3d-asset-research`

Compatível com **Antigravity** (descoberta via `.agents\skills.json`) e **Claude Code** (estrutura padrão `SKILL.md` + `scripts/` + `tests/`, sem alterar configurações globais).

## 1. Regras Invioláveis
- **Orçamento**: `R$ 0,00`. Nunca efetuar compras, assinaturas, cadastros automatizados ou bypass de login/CAPTCHA.
- **Segurança em downloads e inspeção**:
  - Rodar Blender sempre com `--factory-startup --disable-autoexec` em cópias isoladas; nunca executar scripts embutidos em `.blend` externos.
  - Quarentena e bloqueio automático para arquivos executáveis ou scripts perigosos (`.exe`, `.msi`, `.bat`, `.cmd`, `.ps1`, `.vbs`, `.dll`, `.scr`, `.py`).
  - Nunca gravar tokens, cookies ou URLs temporárias assinadas nos metadados.
- **Orçamento de disco**: máximo de **5 GB** no catálogo ativo; deduplicação obrigatória via **SHA-256**.

## 2. Classificação Obrigatória de Licenças
- `COMERCIAL_WEB_APROVADO`: CC0 / Domínio Público / MIT / Apache-2.0 com evidência verificada de uso comercial e distribuição WebGL sem restrição.
- `ATRIBUICAO_NECESSARIA`: CC-BY 4.0 ou equivalente que permite WebGL comercial mediante crédito explícito ao autor.
- `SOMENTE_ESTUDO`: download gratuito de fabricante ou autor sem termo explícito autorizando redistribuição interativa em sites comerciais.
- `LICENCA_PENDENTE`: página ou arquivo sem texto de licença conclusivo no pacote.
- `UTILIZACAO_RESTRITA`: proíbe distribuição interativa em web/3D, exige assinatura paga ou marca proteção editorial explícita.

## 3. Fontes e Termos Prioritários
- **CAD Industrial**: Generant (`cad-models.html` - `.STEP`/`.GLB` sem login), WIKA, TraceParts, 3Dfindit, GrabCAD, HEROSE, Swagelok, Parker, Festo, SMC (`STEP`, `IGES`, `FCStd`). Termos: *Ball valve assembly STEP*, *Industrial pressure regulator assembly*, *Bourdon tube pressure gauge STEP*, *Cryogenic valve assembly*.
- **Artísticos / PBR / HDRI / VFX**: Poly Haven API (`api.polyhaven.com/assets`), ambientCG API v2 (`ambientcg.com/api/v2/full_json`), Fab, CGTrader, TurboSquid, BlenderKit, Sketchfab, ShareTextures, Poliigon, 3DTextures.me.

## 4. Pipeline Automatizado (`skills\3d-asset-research\scripts\`)
1. Ler caminhos oficiais em `workspace.config.json`.
2. Pesquisar candidatos:
   ```powershell
   python "skills\3d-asset-research\scripts\fetch_sources.py"
   ```
3. Baixar ativos selecionados com hash SHA-256 e registro de licença:
   ```powershell
   python "skills\3d-asset-research\scripts\download_assets.py"
   ```
4. Inspecionar `.STEP`/`.IGES` no FreeCAD (requer ambiente fora do sandbox Windows):
   ```powershell
   & ".\FreeCAD 26.3\bin\freecadcmd.exe" "skills\3d-asset-research\scripts\inspect_cad_freecad.py"
   ```
5. Inspecionar `.blend`/`.glb`/`.obj` no Blender seguro (`--disable-autoexec`):
   ```powershell
   & ".\blender.exe" --background --factory-startup --disable-autoexec --python "skills\3d-asset-research\scripts\inspect_model_blender.py"
   ```
6. Validar integridade dos scripts:
   ```powershell
   python -m unittest discover -s "skills\3d-asset-research\tests" -v
   ```
