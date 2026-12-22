"""Testes da M-00.1B: requisitos universais (pt-BR e assinatura) e aceite de decisões/referências
por Samuel. Usa memória FICTÍCIA isolada (fixture)."""
import unittest

import fixture
from memcli import build, config, samuel_records, site_reqs, store, validate

SIG = site_reqs.SIGNATURE


def seed_universal(root, workspace):
    store.save(root, "requirements", {"id": "REQ-IDI", "title": "Idioma pt-BR", "category": "IDI", "items": [
        {"id": "REQ-IDI-01", "text": "Todo site em pt-BR", "mandatory": True}]}, fixture.AG)
    store.save(root, "requirements", {"id": "REQ-ASS", "title": "Assinatura", "category": "ASS", "items": [
        {"id": "REQ-ASS-01", "text": f"Assinatura \"{SIG}\"", "mandatory": True}]}, fixture.AG)
    path = config.data_dir(root) / "requisitos-baseline.json"
    base = store.read_json(path) if path.exists() else {"mandatory": []}
    base["mandatory"] += ["REQ-IDI-01", "REQ-ASS-01"]
    store.atomic_write_json(path, base)
    proj_path = config.data_dir(root) / "project.json"
    proj = store.read_json(proj_path)
    proj["universalSiteRequirements"] = {"language": "pt-BR", "signature": SIG, "languageRule": "tudo em pt-BR",
                                         "signatureRule": "no rodapé", "evidence": "teste"}
    store.atomic_write_json(proj_path, proj)
    for name in site_reqs.HAND_DOCS:
        (root / name).write_text(f"pt-BR e \"{SIG}\"\n", encoding="utf-8")
    for name in site_reqs.WORKSPACE_DOCS:
        (workspace / name).parent.mkdir(parents=True, exist_ok=True)
        (workspace / name).write_text(f"pt-BR e \"{SIG}\"\n", encoding="utf-8")


class UniversalTests(unittest.TestCase):
    def setUp(self):
        self.base, self.root = fixture.make_root()
        self.ws = self.root.parent

    def tearDown(self):
        fixture.cleanup(self.base)

    def results(self):
        return [r for r in validate.run(self.root, self.ws) if r["check"] == "requisitos-universais"]

    def test_nao_aplicavel_antes_do_registro(self):
        self.assertEqual([r["status"] for r in self.results()], ["NOT_APPLICABLE"])

    def test_contextos_gerados_trazem_idioma_e_assinatura(self):
        seed_universal(self.root, self.ws)
        build.run(self.root)
        for name in site_reqs.GENERATED_DOCS:
            text = (self.root / name).read_text(encoding="utf-8")
            self.assertIn(SIG, text, name)
            self.assertIn("pt-BR", text, name)
        self.assertEqual([r["status"] for r in self.results()], ["PASS"])

    def test_remocao_da_assinatura_e_detectada(self):
        seed_universal(self.root, self.ws)
        build.run(self.root)
        (self.ws / "AGENTS.md").write_text("regras sem a assinatura\n", encoding="utf-8")
        proj_path = config.data_dir(self.root) / "project.json"
        proj = store.read_json(proj_path)
        proj["universalSiteRequirements"]["signature"] = "Design por outro"
        store.atomic_write_json(proj_path, proj)
        details = " ".join(r["detail"] for r in self.results() if r["status"] == "FAIL")
        self.assertIn("AGENTS.md", details)
        self.assertIn("project.json", details)

    def test_pacote_sem_workspace_nao_falha(self):
        seed_universal(self.root, self.ws)
        build.run(self.root)
        (self.ws / "AGENTS.md").unlink()
        statuses = sorted({r["status"] for r in self.results()})
        self.assertEqual(statuses, ["NOT_VERIFIED", "PASS"])

    def test_remocao_do_grupo_falha_no_baseline(self):
        seed_universal(self.root, self.ws)
        build.run(self.root)
        store.record_path(self.root, "requirements", "REQ-ASS").unlink()
        failed = [r for r in validate.run(self.root, self.ws) if r["status"] == "FAIL"]
        self.assertTrue(any("REQ-ASS-01" in r["detail"] for r in failed))
        self.assertTrue(any(r["check"] == "requisitos-universais" for r in failed))

    def test_aceite_de_decisao_exige_aprovacao_de_samuel(self):
        store.save(self.root, "decisions", {"id": "ADR-0009", "date": "2026-12-17", "problem": "p",
                                            "decision": "d", "status": "PROPOSTA", "evidence": "proposta de IA"},
                   fixture.AG)
        with self.assertRaises(samuel_records.SamuelRecordError):
            samuel_records.decision_accept(self.root, fixture.AG, "ADR-0009", "APR-9999", "evidência literal longa")
        store.save(self.root, "approvals", {"id": "APR-0100", "mission": "M-T1", "scope": "PLANEJAMENTO",
                                            "decision": "APROVADO", "date": "2026-12-17", "approver": "Samuel Tarif",
                                            "evidence": "mensagem literal de Samuel", "recordedBy": fixture.AG},
                   fixture.AG)
        rec = samuel_records.decision_accept(self.root, fixture.AG, "ADR-0009", "APR-0100",
                                             "mensagem literal de Samuel", decision="nova")
        self.assertEqual((rec["status"], rec["owner"], rec["decision"]), ("ACEITA", "Samuel Tarif", "nova"))
        self.assertEqual(rec["previous"]["status"], "PROPOSTA")
        ref = samuel_records.reference_approve(self.root, fixture.AG, None, "APR-0100", "mensagem literal de Samuel",
                                               name="Ref", url="https://exemplo.invalid")
        self.assertEqual(ref["status"], "APROVADA_PELO_USUARIO")


if __name__ == "__main__":
    unittest.main()
