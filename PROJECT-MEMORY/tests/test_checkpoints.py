"""Missão 00.1A: checkpoints, retomada após interrupção, memória universal e registro
controlado de missões/decisões. Somente dados fictícios em pasta temporária."""
import unittest

import fixture
from memcli import build, checkpoints, interruption, recovery, registry, store, work


class CheckpointTests(unittest.TestCase):
    def setUp(self):
        self.base, self.root = fixture.make_root()
        self.ws = self.root.parent

    def tearDown(self):
        fixture.cleanup(self.base)

    def test_checkpoint_registra_estado_e_detecta_alteracao_posterior(self):
        target = self.ws / "docs" / "relatorio.md"
        ckp = checkpoints.save(self.root, fixture.AG, "M-T1", "etapa 1", "fazer a etapa 2",
                               done=["etapa 1"], pending=["etapa 2"], tests=["T1 PASS"],
                               files=["docs/relatorio.md"], workspace=self.ws)
        self.assertTrue(ckp["id"].startswith("CKP-"))
        self.assertEqual(checkpoints.resume_report(self.root, "M-T1", self.ws)["changedSince"], [])
        target.write_text("alterado depois do checkpoint\n", encoding="utf-8")
        rep = checkpoints.resume_report(self.root, "M-T1", self.ws)
        self.assertEqual(rep["changedSince"], ["docs/relatorio.md"])
        self.assertIn("fazer a etapa 2", checkpoints.render_resume(rep))

    def test_evento_do_proprio_checkpoint_nao_conta_como_posterior(self):
        ckp = checkpoints.save(self.root, fixture.AG, "M-T1", "etapa 1", "etapa 2", workspace=self.ws)
        rep = checkpoints.resume_report(self.root, "M-T1", self.ws)
        self.assertNotIn(ckp["id"], [e.get("id") for e in rep["memoryEventsSince"]])

    def test_checkpoint_exige_ponto_de_retomada(self):
        with self.assertRaises(ValueError):
            checkpoints.save(self.root, fixture.AG, "M-T1", "etapa", "  ")

    def test_retomada_identifica_missao_aberta_e_trabalho_ativo(self):
        w = work.start(self.root, fixture.AG, "M-T1", ["docs/"])
        checkpoints.save(self.root, fixture.AG, "M-T1", "etapa 1", "continuar", workspace=self.ws)
        rep = checkpoints.resume_report(self.root, None, self.ws)
        self.assertEqual(rep["mission"], "M-T1")
        self.assertEqual([x["id"] for x in rep["activeWork"]], [w["id"]])
        self.assertTrue(rep["interrupted"])

    def test_simulacao_de_interrupcao_isolada(self):
        before = store.load_meta(self.root)["memoryRevision"]
        res = interruption.run(self.root)
        self.assertEqual(res["passed"], res["total"], interruption.render(res))
        self.assertEqual(store.load_meta(self.root)["memoryRevision"], before)
        self.assertEqual(store.load_all(self.root, "checkpoints"), [])

    def test_contexto_universal_e_checkpoint_atual_gerados(self):
        checkpoints.save(self.root, fixture.AG, "M-T1", "etapa 1", "retomar na etapa 2",
                         workspace=self.ws)
        info = build.run(self.root)
        uni = (self.root / "CONTEXTO-UNIVERSAL-IA.md").read_text(encoding="utf-8")
        for section in ("Objetivo comercial", "Arquitetura atual", "Estado das missões",
                        "Erros conhecidos", "Direção artística", "sites demonstrativos",
                        "Restrições", "Último checkpoint", "Próximo passo autorizado"):
            self.assertIn(section, uni)
        self.assertIn(f"hash-dados: {info['hash']}", uni[:600])
        self.assertLess(len(uni.splitlines()), 500)
        self.assertIn("retomar na etapa 2", (self.root / "CHECKPOINT-ATUAL.md").read_text(encoding="utf-8"))
        self.assertIn("```text", (self.root / "PROMPT-NOVA-SESSAO-UNIVERSAL.md").read_text(encoding="utf-8"))
        rows = recovery.check_facts(self.root, recovery.UNIVERSAL_FACTS)
        self.assertTrue(all(r["status"] != "AUSENTE" for r in rows))

    def test_registro_de_missao_nao_autoriza(self):
        with self.assertRaises(registry.RegistryError):
            registry.mission_register(self.root, fixture.AG, "M-T9", "x", 9, "y", state="AUTORIZADA")
        with self.assertRaises(registry.RegistryError):
            registry.mission_register(self.root, fixture.AG, "M-T9", "x", 9, "y",
                                      state="AGUARDANDO_REVISAO_HUMANA", historical=True)
        rec = registry.mission_register(self.root, fixture.AG, "M-T9", "fora do roadmap", 9, "y",
                                        state="AGUARDANDO_REVISAO_HUMANA", historical=True,
                                        evidence=["docs/relatorio.md"], completed_at="2026-12-16")
        self.assertEqual(rec["authorization"]["status"], "NAO_REGISTRADA")
        self.assertEqual(rec["humanReview"]["status"], "PENDENTE")

    def test_decisao_aceita_exige_samuel(self):
        with self.assertRaises(registry.RegistryError):
            registry.decision_add(self.root, fixture.AG, "t", "tema", "p", "d",
                                  "evidência suficiente de teste", status="ACEITA")
        rec = registry.decision_add(self.root, fixture.AG, "t", "tema", "p", "d",
                                    "evidência suficiente de teste")
        self.assertEqual(rec["status"], "PROPOSTA")


if __name__ == "__main__":
    unittest.main()
