# 01 — Reprodução Controlada do Problema (Blender 5.3.1)

## 1. Metodologia e isolamento do teste

Para comprovar a causa raiz sem depender apenas do diagnóstico prévio, foi criado o script [`test_pbr_colorspace_bug.py`](file:///D:/REA%20SITES/3d-toolchain/scripts/validation/test_pbr_colorspace_bug.py), executado no Blender `5.3.1` (`--background --factory-startup --disable-autoexec`) **antes de corrigir `pbr_metals.py`**.

O experimento monitorou os canais **R, G, B, A** (média, desvio padrão, mínimo, máximo, `% pixels RGB = 0`, cores distintas e hash SHA-256) em **4 estágios** consecutivos:
1. Após escrita em memória (`pixels.foreach_set`).
2. Imediatamente após configuração de `colorspace_settings.name` (`Non-Color` ou `sRGB`).
3. Após gravação PNG em disco, remoção da memória (`bpy.data.images.remove`) e recarregamento (`bpy.data.images.load`).
4. Após exportação glTF 2.0 (`.glb`), extração binária do buffer PNG embutido e inspeção dos pixels extraídos.

## 2. Resultados medidos (`testes/reproducao-bug.json`)

| Caso Testado | `alpha` | Espaço | Média pós `foreach_set` | Média pós `colorspace` | PNG Recarregado | Extraído do GLB | `% Preto GLB` |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `_save_array_png` original (`pbr_metals.py`) | `True` | `Non-Color` | — | — | `[0.0, 0.0, 0.0, 1.0]` | — | **100,0%** |
| Escrita **ANTES** do `colorspace` | `True` | `Non-Color` | `[0.498, 0.498, 0.9927, 1.0]` | **`[0.0, 0.0, 0.0, 1.0]`** | `[0.0, 0.0, 0.0, 1.0]` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** |
| Escrita **DEPOIS** do `colorspace` | `True` | `Non-Color` | `[0.498, 0.498, 0.9927, 1.0]` | `[0.0, 0.0, 0.0, 1.0]` *(vazio antes)* | `[0.498, 0.498, 0.9927, 1.0]` | `[0.498, 0.498, 0.9927, 1.0]` | **0,0%** |
| Escrita **DEPOIS** do `colorspace` | `False` | `Non-Color` | `[0.498, 0.498, 0.9927, 1.0]` | `[0.0, 0.0, 0.0, 1.0]` *(vazio antes)* | `[0.498, 0.498, 0.9927, 1.0]` | `[0.498, 0.498, 0.9927, 1.0]` | **0,0%** |
| Escrita **ANTES** do `colorspace` | `True` | `sRGB` | `[0.373, 0.373, 0.373, 1.0]` | **`[0.0, 0.0, 0.0, 1.0]`** | `[0.0, 0.0, 0.0, 1.0]` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** |
| Escrita **DEPOIS** do `colorspace` | `True` | `sRGB` | `[0.373, 0.373, 0.373, 1.0]` | `[0.0, 0.0, 0.0, 1.0]` *(vazio antes)* | `[0.373, 0.373, 0.373, 1.0]` | `[0.373, 0.373, 0.373, 1.0]` | **0,0%** |
| Roughness `Non-Color` **DEPOIS** | `False` | `Non-Color` | `[0.373, 0.373, 0.373, 1.0]` | `[0.0, 0.0, 0.0, 1.0]` *(vazio antes)* | `[0.373, 0.373, 0.373, 1.0]` | `[0.373, 0.373, 0.373, 1.0]` | **0,0%** |

## 3. Conclusão diagnóstica inequívoca

- **Onde os dados são perdidos**: exclusivamente na linha `img.colorspace_settings.name = colorspace` quando executada **após** `img.pixels.foreach_set(...)` — tanto para `Non-Color` quanto para `sRGB` (`afterWrite` preserva `1.441` cores RGB com desvio padrão `[0.0519, 0.0494, 0.0054]`; imediatamente após a troca de `colorspace`, o buffer cai para `1` única cor `[0.0, 0.0, 0.0, 1.0]`).
- **Não é falha de gravação PNG, carregamento ou exportação glTF**: quando a ordem é invertida (`colorspace` antes de `foreach_set`), tanto a recarga do PNG em disco quanto os bytes extraídos diretamente do GLB preservam os mesmos valores `[0.498, 0.498, 0.9927, 1.0]` e `std` originais.
- **Teste de regressão antes da correção** ([`regressao-antes-falha.txt`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/testes/regressao-antes-falha.txt)): falhou com `AssertionError: 100.0 not less than 1.0 : Mat_Inox_Usinado:roughness está preto (100.0%)`.
