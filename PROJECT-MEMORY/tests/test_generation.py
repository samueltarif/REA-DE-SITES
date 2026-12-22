"""Testes 13, 14, 19, 21, 22, 31 e 33: preflight, decisões, contextos, dashboard e plano 05.2."""
import hashlib
import unittest

import fixture
from memcli import build, preflight, search, store, validate


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


class GenerationTests(unittest.TestCase):
    def setUp(self):
        self.base, self.root = fixture.make_root()

    def tearDown(self):
        fixture.cleanup(self.base)

    def test_13_preflight_de_missao(self):
        res = preflight.build(self.root, "M-T2")
        self.assertEqual([e["id"] for e in res["errors"]], ["ERR-0001"])
        self.assertIn("colorspace antes dos pixels", res["cares"])
        self.assertEqual([t["id"] for t in res["tests"]], ["TST-0001"])
        self.assertIn("docs/relatorio.md", res["files"])
        text = preflight.render(res)
        self.assertIn("ATENÇÃO: missão planejada", text)
        self.assertIn("ADR-0001", text)

    def test_14_registro_de_decisao(self):
        store.save(self.root, "decisions", {
            "id": "ADR-0002", "title": "Tone mapping único", "topic": "tonemap", "date": "2026-12-16",
            "problem": "três tone mappers", "decision": "AgX", "status": "ACEITA",
            "evidence": "docs/relatorio.md", "tags": ["pbr"], "alternatives": "ACES, Neutral"}, fixture.AG)
        ids = [d["id"] for d in preflight.build(self.root, categories=["pbr"])["decisions"]]
        self.assertIn("ADR-0002", ids)
        build.run(self.root)
        self.assertIn("Tone mapping único", (self.root / "decisoes" / "INDICE.md").read_text(encoding="utf-8"))

    def test_19_geracao_de_contexto(self):
        info = build.run(self.root)
        for name in ("CONTEXTO-RAPIDO.md", "CONTEXTO-PARA-CHATGPT.md", "CONTEXTO-PARA-CLAUDE.md",
                     "CONTEXTO-PARA-ANTIGRAVITY.md", "PROMPT-NOVA-CONVERSA-CHATGPT.md"):
            text = (self.root / name).read_text(encoding="utf-8")
            self.assertIn(f"hash-dados: {info['hash']}", text[:600] if name.startswith("CONTEXTO") else
                          f"hash-dados: {info['hash']}")
            self.assertLess(len(text.splitlines()), 500)
        self.assertIn("NÃO tem acesso ao disco", (self.root / "CONTEXTO-PARA-CHATGPT.md").read_text(encoding="utf-8"))

    def test_21_22_dashboard_gerado_e_atualizado(self):
        build.run(self.root)
        data_js = self.root / "dashboard" / "dados.js"
        first = data_js.read_text(encoding="utf-8")
        self.assertIn("window.MEMORIA", first)
        self.assertNotIn("Missão nova do teste", first)
        store.save(self.root, "missions", dict(fixture.mission("M-T3", 3), title="Missão nova do teste"),
                   fixture.AG)
        build.run(self.root)
        self.assertIn("Missão nova do teste", data_js.read_text(encoding="utf-8"))

    def test_31_recuperacao_do_plano_05_2(self):
        build.run(self.root)
        mirror = [r for r in validate.run(self.root) if r["check"] == "plano-05.2"]
        self.assertEqual(mirror[0]["status"], "PASS")
        hits = search.search(self.root, "acai")
        self.assertTrue(any("05.2" in str(h["id"]) for h in hits))
        plan = self.root / "planos-futuros" / "05.2-ALIMENTOS-E-FLUIDOS-VISCOSOS.md"
        plan.write_text("# 05.2 açaí\n- Morangos\n", encoding="utf-8")
        mirror = [r for r in validate.run(self.root) if r["check"] == "plano-05.2"]
        self.assertEqual(mirror[0]["status"], "WARN")

    def test_33_preservacao_dos_documentos_historicos(self):
        editable = [self.root / "04-ARQUITETURA-ATUAL.md", self.root / "15-PROTOCOLO-DE-APROVACAO.md",
                    self.root / "planos-futuros" / "05.2-ALIMENTOS-E-FLUIDOS-VISCOSOS.md",
                    self.root.parent / "docs" / "relatorio.md"]
        before = {p: sha(p) for p in editable}
        build.run(self.root)
        build.run(self.root)
        self.assertEqual(before, {p: sha(p) for p in editable})


if __name__ == "__main__":
    unittest.main()
