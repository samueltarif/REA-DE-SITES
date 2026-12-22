"""Testes 7-12: banco de erros (registro, correção, reabertura, reincidência)."""
import unittest

import fixture
from memcli import errors_db


class ErrorDbTests(unittest.TestCase):
    def setUp(self):
        self.base, self.root = fixture.make_root()

    def tearDown(self):
        fixture.cleanup(self.base)

    def test_07_registro_de_erro(self):
        rec = errors_db.add(self.root, fixture.AG, "Câmera longe", "camera", "P1", "produto pequeno",
                            ["docs/relatorio.md"], tags=["camera"])
        self.assertEqual(rec["id"], "ERR-0002")
        self.assertEqual(rec["status"], "ABERTO")
        self.assertEqual(rec["recurrenceCount"], 0)

    def test_08_correcao_exige_evidencia_e_proposta_nao_corrige(self):
        errors_db.propose(self.root, "ERR-0001", fixture.AG, "trocar ordem")
        self.assertEqual(errors_db.get_error(self.root, "ERR-0001")["status"], "ABERTO")
        with self.assertRaises(errors_db.ErrorDbError):
            errors_db.solve(self.root, "ERR-0001", fixture.AG, "trocar ordem", [])
        rec = errors_db.solve(self.root, "ERR-0001", fixture.AG, "ordem trocada",
                              ["docs/relatorio.md"], ["TST-0001"])
        self.assertEqual(rec["status"], "CORRIGIDO")
        self.assertTrue(rec["fixEvidence"])

    def test_09_reabertura_preserva_solucao_anterior(self):
        errors_db.solve(self.root, "ERR-0001", fixture.AG, "ordem trocada", ["docs/relatorio.md"])
        rec = errors_db.reopen(self.root, "ERR-0001", fixture.AG, "voltou após exportação")
        self.assertEqual(rec["status"], "REABERTO")
        self.assertEqual(rec["reopenHistory"][-1]["previousFix"], "ordem trocada")
        self.assertEqual(rec["appliedFix"], "ordem trocada")

    def test_10_contagem_de_reincidencia(self):
        errors_db.new_occurrence(self.root, "ERR-0001", fixture.AG, "de novo")
        rec = errors_db.new_occurrence(self.root, "ERR-0001", fixture.AG, "e de novo")
        self.assertEqual(rec["recurrenceCount"], 2)
        self.assertEqual(len(rec["occurrences"]), 3)

    def test_10b_sintoma_igual_causa_diferente_cria_vinculado(self):
        rec = errors_db.new_occurrence(self.root, "ERR-0001", fixture.AG, "outra causa", same_cause=False,
                                       evidence=["docs/relatorio.md"])
        self.assertNotEqual(rec["id"], "ERR-0001")
        self.assertIn("ERR-0001", rec["relatedErrors"])
        self.assertEqual(errors_db.get_error(self.root, "ERR-0001")["recurrenceCount"], 0)

    def test_11_associacao_de_teste_preventivo(self):
        rec = errors_db.link_test(self.root, "ERR-0001", "TST-0001", fixture.AG)
        self.assertIn("TST-0001", rec["regressionTests"])
        with self.assertRaises(errors_db.ErrorDbError):
            errors_db.link_test(self.root, "ERR-0001", "TST-9999", fixture.AG)

    def test_12_recuperacao_por_categoria_e_tag(self):
        errors_db.add(self.root, fixture.AG, "Câmera longe", "camera", "P1", "x", ["docs/relatorio.md"])
        self.assertEqual([e["id"] for e in errors_db.filter_errors(self.root, tag="pbr")], ["ERR-0001"])
        self.assertEqual(len(errors_db.filter_errors(self.root, category="camera")), 1)
        self.assertEqual(len(errors_db.filter_errors(self.root, open_only=True)), 2)
        self.assertEqual(len(errors_db.filter_errors(self.root, severity="P0")), 1)


if __name__ == "__main__":
    unittest.main()
