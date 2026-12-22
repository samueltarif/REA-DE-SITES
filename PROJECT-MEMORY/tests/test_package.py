"""Testes 23-25 e 30: pacote portátil, hashes, recuperação isolada, exclusão de sensíveis."""
import json
import unittest
import zipfile

import fixture
from memcli import build, package, recovery


class PackageTests(unittest.TestCase):
    def setUp(self):
        self.base, self.root = fixture.make_root()
        (self.root / "segredo.env").write_text("TOKEN=nao-deve-sair", encoding="utf-8")
        (self.root / "api_token.txt").write_text("x", encoding="utf-8")
        (self.root / "modelo.glb").write_bytes(b"glTF")
        build.run(self.root)
        self.zip = package.export(self.root, stamp="2026-12-16-0000")

    def tearDown(self):
        fixture.cleanup(self.base)

    def test_23_exportacao_do_pacote(self):
        self.assertEqual(self.zip.name, "REA-SITES-CONTEXTO-2026-12-16-0000.zip")
        with zipfile.ZipFile(self.zip) as zf:
            names = zf.namelist()
        self.assertIn("PROJECT-MEMORY/MANIFESTO.json", names)
        self.assertIn("PROJECT-MEMORY/CONTEXTO-PARA-CHATGPT.md", names)
        self.assertTrue(self.zip.with_name(self.zip.name + ".sha256").exists())

    def test_24_integridade_de_hashes(self):
        self.assertTrue(package.verify(self.zip)["ok"])
        tampered = self.zip.with_name("adulterado.zip")
        with zipfile.ZipFile(self.zip) as src, zipfile.ZipFile(tampered, "w") as dst:
            for item in src.infolist():
                data = src.read(item)
                if item.filename.endswith("CONTEXTO-RAPIDO.md"):
                    data += b"\nalterado"
                dst.writestr(item, data)
        res = package.verify(tampered)
        self.assertFalse(res["ok"])
        self.assertTrue(any("hash divergente" in p for p in res["problems"]))

    def test_25_recuperacao_isolada(self):
        res = package.restore_test(self.zip)
        self.assertTrue(res["integrity"]["ok"])
        self.assertTrue(res["dataHashMatches"])
        self.assertEqual(res["validation"]["FAIL"], 0, res["fails"])
        self.assertNotEqual(res["location"], str(self.root))

    def test_30_exclusao_de_arquivos_sensiveis(self):
        with zipfile.ZipFile(self.zip) as zf:
            names = " ".join(zf.namelist())
            manifest = json.loads(zf.read("PROJECT-MEMORY/MANIFESTO.json"))
        for bad in ("segredo.env", "api_token.txt", "modelo.glb", "exports/"):
            self.assertNotIn(bad, names)
        skipped = {s["path"] for s in manifest["skipped"]}
        self.assertTrue({"segredo.env", "api_token.txt", "modelo.glb"} <= skipped)

    def test_simulacao_de_perda_de_contexto_roda_isolada(self):
        res = recovery.simulate(self.zip)
        self.assertEqual(res["total"], len(recovery.FACTS) + len(recovery.UNIVERSAL_FACTS))
        self.assertTrue(res["facts"])


if __name__ == "__main__":
    unittest.main()
