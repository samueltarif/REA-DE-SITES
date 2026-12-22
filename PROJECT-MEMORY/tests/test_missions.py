"""Testes 1-5, 32 e 35: missões, transições e aprovações por escopo."""
import unittest

import fixture
from memcli import approvals, missions, review, states, store


class MissionTests(unittest.TestCase):
    def setUp(self):
        self.base, self.root = fixture.make_root()

    def tearDown(self):
        fixture.cleanup(self.base)

    def test_01_criacao_de_registro_de_missao(self):
        rec = store.save(self.root, "missions", fixture.mission("M-T9", 9), fixture.AG)
        self.assertEqual(rec["rev"], 1)
        self.assertEqual(missions.get_mission(self.root, "M-T9")["state"], "PLANEJADA")

    def test_02_transicao_valida(self):
        rec = missions.transition(self.root, "M-T1", "AGUARDANDO_VALIDACAO", fixture.AG,
                                  evidence=["docs/relatorio.md"])
        self.assertEqual(rec["state"], "AGUARDANDO_VALIDACAO")
        self.assertEqual(rec["stateHistory"][-1]["from"], "EM_EXECUCAO")

    def test_03_transicao_invalida(self):
        with self.assertRaises(states.TransitionError):
            missions.transition(self.root, "M-T2", "APROVADA", fixture.AG)

    def test_04_aprovacao_sem_evidencia_recusada(self):
        with self.assertRaises(approvals.ApprovalError):
            approvals.record(self.root, "M-T2", "INICIO", "APROVADO", "", fixture.AG)
        with self.assertRaises(approvals.ApprovalError):
            approvals.record(self.root, "M-T2", "INICIO", "APROVADO", "ok", fixture.AG)
        with self.assertRaises(approvals.ApprovalError):
            approvals.record(self.root, "M-T2", "INICIO", "APROVADO",
                             "evidência longa o suficiente aqui", fixture.AG, approver="Claude Code")

    def test_05_solicitacao_de_revisao_humana(self):
        rec = missions.finish(self.root, "M-T1", fixture.AG, ["docs/relatorio.md"], "feito")
        self.assertEqual(rec["state"], "AGUARDANDO_REVISAO_HUMANA")
        text, path = review.request(self.root, "M-T1", fixture.AG)
        self.assertIn("foi concluída tecnicamente", text)
        self.assertTrue(path.exists())
        self.assertFalse(store.load_all(self.root, "approvals")[1:], "pedido não cria aprovação")
        plan_text, _ = review.request(self.root, "M-T2", fixture.AG)
        self.assertIn("chegamos à Missão M-T2", plan_text)
        self.assertEqual(missions.get_mission(self.root, "M-T2")["state"], "AGUARDANDO_REVISAO_DO_PLANO")

    def test_05b_conclusao_sem_evidencia_recusada(self):
        with self.assertRaises(states.TransitionError):
            missions.finish(self.root, "M-T1", fixture.AG, [], "")

    def test_32_bloqueio_de_avanco_indevido(self):
        with self.assertRaises(states.TransitionError):
            missions.start(self.root, "M-T2", fixture.AG)
        self.assertEqual(missions.get_mission(self.root, "M-T2")["state"], "PLANEJADA")
        self.assertEqual(missions.computed_next(self.root)["id"], "M-T2")

    def test_35_aprovacoes_separadas_por_escopo(self):
        approvals.record(self.root, "M-T2", "VISUAL", "APROVADO",
                         "Mensagem fictícia: aprovo o visual da M-T2", fixture.AG)
        with self.assertRaises(states.TransitionError):
            missions.start(self.root, "M-T2", fixture.AG)
        status = approvals.scopes_status(self.root, "M-T2")
        self.assertEqual(status["VISUAL"], "APROVADO")
        self.assertEqual(status["INICIO"], "NAO_REGISTRADA")
        approvals.record(self.root, "M-T2", "INICIO", "APROVADO",
                         "Mensagem fictícia: autorizo iniciar a M-T2", fixture.AG)
        self.assertEqual(missions.start(self.root, "M-T2", fixture.AG)["state"], "EM_EXECUCAO")

    def test_validacao_ia_nao_e_aprovacao(self):
        approvals.record_validation(self.root, "M-T1", "Claude Code", "PASS", ["docs/relatorio.md"], "ok")
        self.assertFalse(missions.has_approved(self.root, "M-T1", ("VISUAL",)))


if __name__ == "__main__":
    unittest.main()
