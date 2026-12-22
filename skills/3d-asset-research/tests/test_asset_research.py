"""Unit tests for the 3d-asset-research skill modules and safety constraints."""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parents[1] / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from catalog_schema import (  # noqa: E402
    MAX_BUDGET_BYTES,
    AssetRecord,
    can_allocate_bytes,
    catalog_total_bytes,
    export_catalog,
    find_duplicate_by_hash,
    is_safe_asset_member,
    sha256_file,
)


def _sample_record(idx: int, sha: str, size: int = 1024) -> AssetRecord:
    return AssetRecord(
        id=f"test-{idx}",
        nome=f"Asset {idx}",
        categoria="Teste",
        fabricante="Tester",
        autor="Unit",
        plataforma="Local",
        url_pagina="https://example.org",
        licenca="CC0",
        url_licenca="https://creativecommons.org/publicdomain/zero/1.0/",
        classificacao_licenca="COMERCIAL_WEB_APROVADO",
        atribuicao_necessaria=False,
        permissao_comercial="Sim",
        permissao_webgl_interativo="Sim",
        data_aquisicao="2026-12-16T00:00:00Z",
        formato="GLB",
        tamanho_bytes=size,
        sha256=sha,
    )


class AssetResearchTests(unittest.TestCase):
    def test_blocks_unsafe_extensions_and_path_traversal(self) -> None:
        self.assertFalse(is_safe_asset_member("setup.exe"))
        self.assertFalse(is_safe_asset_member("payload.bat"))
        self.assertFalse(is_safe_asset_member("autorun.py"))
        self.assertFalse(is_safe_asset_member("../../etc/passwd"))
        self.assertTrue(is_safe_asset_member("textures/brass_diff_2k.png"))
        self.assertTrue(is_safe_asset_member("cad/4GDR-500B.STEP"))

    def test_sha256_dedup_and_disk_budget(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "dummy.glb"
            f.write_bytes(b"glTF-dummy-payload")
            digest = sha256_file(f)
            self.assertEqual(len(digest), 64)

            records = [_sample_record(1, digest, 2_000_000_000), _sample_record(2, digest, 2_000_000_000)]
            self.assertIsNotNone(find_duplicate_by_hash(records, digest))
            self.assertEqual(catalog_total_bytes(records), 2_000_000_000)
            self.assertTrue(can_allocate_bytes(records, 1_000_000_000))
            self.assertFalse(can_allocate_bytes(records, MAX_BUDGET_BYTES))

    def test_export_json_and_csv(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            recs = [_sample_record(1, "a" * 64, 5000)]
            jp, cp = export_catalog(recs, out)
            self.assertTrue(jp.exists())
            self.assertTrue(cp.exists())
            parsed = json.loads(jp.read_text(encoding="utf-8"))
            self.assertEqual(parsed["totalAssets"], 1)
            self.assertIn("COMERCIAL_WEB_APROVADO", cp.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
