"""Testes 6, 15-18, 20 e regras de governança do validador."""
import json
import unittest

import fixture
from memcli import build, config, store, validate


def fails(root, check=None):
    return [r for r in validate.run(root) if r["status"] == "FAIL" and (not check or r["check"] == check)]


class ValidateTests(unittest.TestCase):
    def setUp(self):
        self.base, self.root = fixture.make_root()
        build.run(self.root)

    def tearDown(self):
        fixture.cleanup(self.base)

    def test_base_ficticia_sem_falhas(self):
        self.assertEqual(fails(self.root), [])

    def test_06_preservacao_de_requisitos_obrigatorios(self):
        path = store.record_path(self.root, "requirements", "REQ-ACAI")
        rec = json.loads(path.read_text(encoding="utf-8"))
        rec["items"] = rec["items"][:-1]
        store.atomic_write_json(path, rec)
        self.assertTrue(fails(self.root, "requisitos"))

    def test_15_ids_duplicados(self):
        rec = store.get(self.root, "errors", "ERR-0001")
        store.atomic_write_json(config.collection_dir(self.root, "errors") / "copia.json", rec)
        self.assertTrue(fails(self.root, "ids"))

    def test_16_documento_ausente(self):
        (self.root / "15-PROTOCOLO-DE-APROVACAO.md").unlink()
        self.assertTrue(fails(self.root, "documentos"))

    def test_17_json_corrompido(self):
        store.record_path(self.root, "errors", "ERR-0001").write_text("{quebrado", encoding="utf-8")
        self.assertTrue(fails(self.root, "json"))

    def test_18_link_quebrado(self):
        (self.root / "11-REGRAS-DE-DESENVOLVIMENTO.md").write_text("[x](nao-existe.md)\n", encoding="utf-8")
        self.assertTrue(fails(self.root, "links"))

    def test_18b_referencia_quebrada_entre_registros(self):
        rec = store.get(self.root, "missions", "M-T2")
        rec["dependencies"] = ["M-INEXISTENTE"]
        store.atomic_write_json(store.record_path(self.root, "missions", "M-T2"), rec)
        self.assertTrue(fails(self.root, "referencias"))

    def test_20_contexto_desatualizado(self):
        store.save(self.root, "missions", fixture.mission("M-T3", 3), fixture.AG)
        checks = {r["check"] for r in validate.run(self.root) if r["status"] == "WARN"}
        self.assertIn("contexto-desatualizado", checks)
        self.assertIn("consolidacao", checks)

    def test_aprovacao_ficticia_detectada(self):
        fixture.put(self.root, "approvals", {"id": "APR-0009", "mission": "M-T2", "scope": "VISUAL",
                                             "decision": "APROVADO", "date": "2026-12-16",
                                             "approver": "Claude Code", "evidence": "x",
                                             "recordedBy": "Claude Code"})
        self.assertTrue(fails(self.root, "aprovacao"))

    def test_missao_aprovada_sem_registro(self):
        rec = store.get(self.root, "missions", "M-T2")
        rec["state"] = "APROVADA"
        store.atomic_write_json(store.record_path(self.root, "missions", "M-T2"), rec)
        self.assertTrue(fails(self.root, "missao-aprovacao"))

    def test_proxima_missao_inconsistente(self):
        path = config.data_dir(self.root) / "project.json"
        proj = json.loads(path.read_text(encoding="utf-8"))
        proj["declaredNextMission"] = "M-T1"
        store.atomic_write_json(path, proj)
        self.assertTrue(fails(self.root, "proxima-missao"))

    def test_erro_corrigido_sem_evidencia_e_reincidencia(self):
        rec = store.get(self.root, "errors", "ERR-0001")
        rec.update(status="CORRIGIDO", recurrenceCount=3)
        store.atomic_write_json(store.record_path(self.root, "errors", "ERR-0001"), rec)
        checks = {r["check"] for r in validate.run(self.root) if r["status"] == "FAIL"}
        self.assertTrue({"erros-correcao", "erros-reincidencia"} <= checks)

    def test_agentes_concorrentes_no_mesmo_escopo(self):
        for i, ag in ((1, "A"), (2, "B")):
            fixture.put(self.root, "work", {"id": f"WRK-000{i}", "agent": ag, "mission": "M-T1",
                                            "status": "ATIVO", "authorizedPaths": ["PROJECT-MEMORY/"]})
        warns = [r for r in validate.run(self.root) if r["check"] == "agentes"]
        self.assertEqual(warns[0]["status"], "WARN")


if __name__ == "__main__":
    unittest.main()
