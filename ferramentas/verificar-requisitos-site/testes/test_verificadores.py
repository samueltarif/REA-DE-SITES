"""Testes dos verificadores dos requisitos universais (pt-BR e assinatura), sobre sites fictícios."""
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOL = HERE.parent
sys.path.insert(0, str(TOOL))
import verificar_estatico as ve  # noqa: E402

FIX = HERE / "fixtures"
PLAYWRIGHT = HERE.parents[2] / "premium-web-lab/node_modules/playwright"


def status(rep, req_prefix):
    return [r["status"] for r in rep["resultados"] if r["requisito"].startswith(req_prefix)]


class EstaticoTests(unittest.TestCase):
    def test_site_conforme_passa(self):
        rep = ve.run(FIX / "site-ok")
        self.assertEqual(rep["status"], "PASS", rep)

    def test_idioma_ingles_e_sem_assinatura_falham(self):
        rep = ve.run(FIX / "site-falha")
        self.assertEqual(rep["status"], "FAIL")
        self.assertEqual(status(rep, "REQ-IDI-02"), ["FAIL"])
        self.assertEqual(status(rep, "REQ-ASS-01"), ["FAIL"])
        self.assertEqual(status(rep, "REQ-IDI-01"), ["WARN"])  # "Buy now", en_US
        self.assertIn("en_US", [r for r in rep["resultados"] if r["requisito"].startswith("REQ-IDI-01")][0]["detalhe"])

    def test_assinatura_fora_do_rodape_falha(self):
        rep = ve.run(FIX / "site-fora-do-rodape")
        self.assertEqual(status(rep, "REQ-ASS-02"), ["FAIL"])

    def test_componente_Html_do_drei_nao_e_documento(self):
        tmp = FIX.parent / "_tmp_html_component"
        tmp.mkdir(exist_ok=True)
        try:
            (tmp / "layout.tsx").write_text('<html lang="pt-BR"><body/></html>', encoding="utf-8")
            (tmp / "Hotspot.tsx").write_text("<Html center><span>Válvula</span></Html>", encoding="utf-8")
            self.assertEqual(ve.check_lang({p: p.read_text(encoding="utf-8") for p in tmp.iterdir()})["status"], "PASS")
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    def test_cli_retorna_1_em_falha(self):
        self.assertEqual(ve.main([str(FIX / "site-falha")]), 1)
        self.assertEqual(ve.main([str(FIX / "site-ok")]), 0)


@unittest.skipUnless(shutil.which("node") and PLAYWRIGHT.exists(), "node ou Playwright indisponível")
class ExecucaoTests(unittest.TestCase):
    def run_tool(self, name):
        url = (FIX / name / "index.html").resolve().as_uri()
        return subprocess.run(["node", str(TOOL / "verificar_execucao.mjs"), url],
                              capture_output=True, text=True, encoding="utf-8", timeout=180)

    def test_execucao_site_conforme(self):
        res = self.run_tool("site-ok")
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)
        self.assertEqual(res.stdout.count("[PASS]"), 10, res.stdout)

    def test_execucao_site_falha(self):
        res = self.run_tool("site-falha")
        self.assertEqual(res.returncode, 1, res.stdout + res.stderr)
        self.assertIn('lang="en"', res.stdout)

    def test_execucao_assinatura_ilegivel(self):
        res = self.run_tool("site-ilegivel")
        self.assertEqual(res.returncode, 1, res.stdout + res.stderr)
        self.assertIn("[FAIL] celular REQ-ASS-04", res.stdout)


if __name__ == "__main__":
    unittest.main()
