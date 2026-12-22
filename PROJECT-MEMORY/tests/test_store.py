"""Testes 26-29 e 34: concorrência, interrupção, versões, consumo e espaços no caminho."""
import json
import os
import time
import unittest

import fixture
from memcli import config, consumption, store, validate, work


class StoreTests(unittest.TestCase):
    def setUp(self):
        self.base, self.root = fixture.make_root()

    def tearDown(self):
        fixture.cleanup(self.base)

    def test_26_conflito_de_escrita_detectado(self):
        a = store.get(self.root, "missions", "M-T2")
        b = store.get(self.root, "missions", "M-T2")
        a["notes"] = "agente A"
        store.save(self.root, "missions", a, "A", expected_rev=a["rev"])
        b["notes"] = "agente B"
        with self.assertRaises(store.ConflictError):
            store.save(self.root, "missions", b, "B", expected_rev=b["rev"])
        self.assertEqual(store.get(self.root, "missions", "M-T2")["notes"], "agente A")

    def test_26b_trava_ocupada_e_trava_abandonada(self):
        with store.write_lock(self.root, "A"):
            with self.assertRaises(store.LockBusyError):
                with store.write_lock(self.root, "B", wait=0.3):
                    pass
        lock = config.data_dir(self.root) / ".memory.lock"
        lock.write_text(json.dumps({"epoch": time.time() - 10_000}), encoding="utf-8")
        with store.write_lock(self.root, "C", wait=0.3):
            pass  # trava abandonada é recuperada, sem bloqueio permanente
        self.assertFalse(lock.exists())

    def test_26c_escopo_de_trabalho_sobreposto(self):
        work.start(self.root, "Antigravity", "M-T1", ["docs/"])
        with self.assertRaises(work.WorkConflict):
            work.start(self.root, "Claude Code", "M-T1", ["docs/sub/"])

    def test_27_interrupcao_durante_gravacao(self):
        path = store.record_path(self.root, "errors", "ERR-0001")
        before = path.read_text(encoding="utf-8")
        with self.assertRaises(store.MemoryError_):
            store.atomic_write_json(path, {"id": "ERR-0001", "parcial": True}, crash_after_temp=True)
        self.assertEqual(path.read_text(encoding="utf-8"), before)
        residue = [r for r in validate.run(self.root) if r["check"] == "residuos"]
        self.assertEqual(residue[0]["status"], "WARN")

    def test_28_preservacao_de_versoes_anteriores(self):
        rec = store.get(self.root, "errors", "ERR-0001")
        rec["title"] = "título novo"
        store.save(self.root, "errors", rec, fixture.AG, expected_rev=1)
        old = config.data_dir(self.root) / ".versions" / "errors" / "ERR-0001.r1.json"
        self.assertEqual(json.loads(old.read_text(encoding="utf-8"))["title"], "Normal map preto")
        self.assertEqual(store.get(self.root, "errors", "ERR-0001")["rev"], 2)

    def test_29_renovacao_de_janela_de_consumo(self):
        m = lambda v, w: [{"name": "sessao", "value": v, "unit": "PERCENT", "windowId": w}]
        consumption.add(self.root, fixture.AG, "Claude", "2026-12-16T10:00", m(10, "A"), "teste")
        consumption.add(self.root, fixture.AG, "Claude", "2026-12-16T11:00", m(40, "A"), "teste")
        consumption.add(self.root, fixture.AG, "Claude", "2026-12-16T16:00", m(5, "B"), "teste")
        consumption.add(self.root, fixture.AG, "Claude", "2026-12-16T17:00", m(9, None), "teste")
        rows = consumption.deltas(next(iter(consumption.series(self.root).values())))
        self.assertEqual(rows[1]["delta"], 30)
        self.assertIsNone(rows[2]["delta"])  # janela renovada: nada de subtração indevida
        self.assertIsNone(rows[3]["delta"])  # janela desconhecida
        with self.assertRaises(ValueError):
            consumption.add(self.root, fixture.AG, "x", "2026-12-16", [{"name": "a", "value": 1,
                                                                        "unit": "REAIS?"}], "t")

    def test_34_caminhos_com_espacos(self):
        self.assertIn(" ", str(self.root))
        os.environ[config.ENV_ROOT] = str(self.root)
        try:
            self.assertEqual(config.memory_root(), self.root.resolve())
            self.assertTrue(store.get(self.root, "missions", "M-T1"))
        finally:
            os.environ.pop(config.ENV_ROOT, None)


if __name__ == "__main__":
    unittest.main()
