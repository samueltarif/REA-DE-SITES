"""Simulação de perda total de contexto: usa SOMENTE o pacote portátil extraído
num diretório isolado e verifica se os fatos essenciais são recuperáveis.
Não garante o comportamento de nenhum modelo de IA futuro; prova presença e
recuperabilidade da informação."""
from __future__ import annotations

import shutil
import tempfile
import zipfile
from pathlib import Path

from .search import fold

# (fato, arquivo de nível 1/2 onde deve estar, termos que precisam aparecer)
FACTS = (
    ("Nome do projeto", "CONTEXTO-RAPIDO.md", ["REA SITES", "Premium 3D Studio"]),
    ("Objetivo comercial", "CONTEXTO-PARA-CHATGPT.md", ["vender sites"]),
    ("Responsável humano", "CONTEXTO-RAPIDO.md", ["Samuel Tarif"]),
    ("Ferramentas utilizadas", "05-FERRAMENTAS-E-MCPS.md", ["Blender 5.3.1", "FreeCAD 26.3", "Three.js"]),
    ("Estado atual", "07-ESTADO-ATUAL.md", ["Missões em andamento"]),
    ("Missões concluídas tecnicamente", "CONTEXTO-PARA-CHATGPT.md", ["concluída tecnicamente"]),
    ("Missões em andamento", "CONTEXTO-RAPIDO.md", ["M-03.1B.2"]),
    ("Aprovações pendentes", "CONTEXTO-RAPIDO.md", ["Aprovações humanas pendentes"]),
    ("Próxima missão", "13-PROXIMA-MISSAO.md", ["Próxima no roadmap"]),
    ("Erros críticos", "CONTEXTO-RAPIDO.md", ["ERR-0001"]),
    ("Soluções existentes", "erros-e-solucoes/ERR-0001.md", ["Solução aplicada"]),
    ("Requisitos de líquidos e gases", "02-REQUISITOS-OBRIGATORIOS.md", ["Escoamento de água", "Vapor"]),
    ("Referência Calibre", "03-REFERENCIAS-VISUAIS.md", ["lumette.ai/kits/calibre"]),
    ("Referência Sola", "03-REFERENCIAS-VISUAIS.md", ["lumette.ai/kits/sola"]),
    ("Missão de alimentos e açaí", "planos-futuros/05.2-ALIMENTOS-E-FLUIDOS-VISCOSOS.md",
     ["açaí", "Leite condensado escorrendo"]),
    ("Regras de arquitetura", "11-REGRAS-DE-DESENVOLVIMENTO.md", ["200 linhas", "500 linhas"]),
    ("Restrições financeiras", "CONTEXTO-RAPIDO.md", ["R$ 0,00"]),
    ("Divisão de responsabilidades", "10-RESPONSABILIDADES-IAS.md", ["Antigravity", "ChatGPT", "Claude Code"]),
    ("Procedimento de continuação", "00-LEIA-PRIMEIRO.md", ["preflight"]),
)


# Entrada de uma IA genérica sem histórico: tudo deve estar num ÚNICO arquivo universal.
UNIVERSAL = "CONTEXTO-UNIVERSAL-IA.md"
UNIVERSAL_FACTS = tuple((fact, UNIVERSAL, terms) for fact, terms in (
    ("IA genérica: objetivo comercial", ["Objetivo comercial", "vender sites"]),
    ("IA genérica: arquitetura atual", ["Arquitetura atual", "premium-react-engine", "Next.js"]),
    ("IA genérica: estado das missões", ["Estado das missões", "M-03.1C", "M-00.1A"]),
    ("IA genérica: erros conhecidos", ["Erros conhecidos", "ERR-0001"]),
    ("IA genérica: direção artística", ["Direção artística", "Objetivos artísticos permanentes"]),
    ("IA genérica: planejamento dos sites", ["Site 01", "Site 04", "açaí"]),
    ("IA genérica: restrições", ["Restrições", "R$ 0,00", "200 linhas"]),
    ("IA genérica: último checkpoint", ["Último checkpoint", "CKP-"]),
    ("IA genérica: próximo passo autorizado", ["Próximo passo autorizado"]),
))


def check_facts(restored: Path, facts=FACTS + UNIVERSAL_FACTS) -> list[dict]:
    rows = []
    for fact, rel, terms in facts:
        path = restored / rel
        if not path.exists():
            rows.append({"fact": fact, "file": rel, "status": "AUSENTE", "missing": terms})
            continue
        text = fold(path.read_text(encoding="utf-8"))
        missing = [t for t in terms if fold(t) not in text]
        rows.append({"fact": fact, "file": rel, "status": "RECUPERADO" if not missing else "PARCIAL",
                     "missing": missing})
    return rows


def simulate(zip_path: Path) -> dict:
    from . import validate
    base = Path(tempfile.mkdtemp(prefix="REA SITES simulacao perda "))
    try:
        with zipfile.ZipFile(zip_path) as zf:
            zf.extractall(base)
        restored = base / "PROJECT-MEMORY"
        facts = check_facts(restored)
        results = validate.run(restored, workspace=base)
        return {"isolatedDir": str(base), "facts": facts,
                "recovered": sum(f["status"] == "RECUPERADO" for f in facts), "total": len(facts),
                "validation": validate.summarize(results),
                "inconsistencies": [r for r in results if r["status"] in ("FAIL", "WARN")]}
    finally:
        shutil.rmtree(base, ignore_errors=True)


def render(result: dict, zip_name: str) -> str:
    lines = ["# Simulação de perda total de contexto", "",
             f"Pacote usado: `{zip_name}` (extraído em diretório temporário isolado, removido ao final).",
             f"Fatos recuperados: **{result['recovered']}/{result['total']}**.",
             f"Validação no ambiente isolado: {result['validation']}", "",
             "| Fato | Arquivo | Situação | Termos ausentes |", "|---|---|---|---|"]
    for f in result["facts"]:
        lines.append(f"| {f['fact']} | `{f['file']}` | {f['status']} | {', '.join(f['missing']) or '—'} |")
    lines += ["", "## Inconsistências e avisos no ambiente isolado"]
    lines += [f"- [{r['status']}] {r['check']}: {r['detail']}" for r in result["inconsistencies"]] or ["- nenhuma"]
    lines += ["", "Limite: a simulação prova que a informação está presente e localizável; "
              "não garante como qualquer modelo de IA futuro a interpretará."]
    return "\n".join(lines) + "\n"
