"""Simulação de interrupção no meio de uma missão, com dados ISOLADOS: copia a
memória para uma pasta temporária, executa uma missão fictícia até a metade,
registra um checkpoint, altera arquivos depois dele, simula a queda do processo
(temporário de gravação + trava órfã) e verifica se um agente novo, lendo só o
disco, recupera o estado e o ponto exato de retomada. Nunca toca a memória real."""
from __future__ import annotations

import os
import shutil
import tempfile
from pathlib import Path

from . import build, checkpoints, config, store, work

AGENT_A, AGENT_B = "IA Simulada A", "IA Simulada B (sem histórico)"
MISSION = "M-SIM.INTERRUPCAO"
SCENARIOS = ("limite de tokens", "limite de utilização", "encerramento inesperado",
             "troca de inteligência artificial", "reinicialização do computador",
             "perda de contexto", "falha de execução")


def _isolated_copy(root: Path) -> tuple[Path, Path, Path]:
    base = Path(tempfile.mkdtemp(prefix="REA SITES simulacao interrupcao "))
    workspace = base / "workspace isolado"
    target = workspace / "PROJECT-MEMORY"
    shutil.copytree(root, target, ignore=shutil.ignore_patterns("exports", "__pycache__", "*.tmp",
                                                                ".memory.lock"))
    (workspace / "docs").mkdir(parents=True, exist_ok=True)
    return base, workspace, target


def _seed_mission(root: Path) -> None:
    store.save(root, "missions", {
        "id": MISSION, "title": "Missão fictícia de simulação de interrupção", "order": 99,
        "state": "EM_EXECUCAO", "objective": "simulação isolada", "sourceLevel": "TESTE",
        "agents": [AGENT_A], "historical": True, "evidence": [], "dependencies": []}, AGENT_A)


def run(root: Path) -> dict:
    base, workspace, mem = _isolated_copy(root)
    os.environ[config.ENV_WORKSPACE] = str(workspace)
    try:
        _seed_mission(mem)
        sim = workspace / "sim"
        sim.mkdir()
        target = sim / "etapa.txt"
        target.write_text("etapa 1 concluída\netapa 2 concluída\n", encoding="utf-8")
        wrk = work.start(mem, AGENT_A, MISSION, ["sim/"], "simulação")
        ckp = checkpoints.save(
            mem, AGENT_A, MISSION, "etapa 2 de 4 concluída",
            "executar a etapa 3: gerar sim/etapa.txt linha 3 e rodar o teste T-3",
            done=["etapa 1", "etapa 2"], pending=["etapa 3", "etapa 4", "relatório final"],
            tests=["T-2 PASS (fictício)"], files=["sim/etapa.txt"], workspace=workspace)
        build.run(mem)
        target.write_text(target.read_text(encoding="utf-8") + "etapa 3 PARCIAL\n", encoding="utf-8")
        try:
            store.atomic_write_json(mem / "data" / "missoes" / "x.json", {"id": "x"},
                                    crash_after_temp=True)
        except store.MemoryError_:
            pass
        (mem / "data" / ".memory.lock").write_text('{"agent": "IA Simulada A"}', encoding="utf-8")
        rep = checkpoints.resume_report(mem, None, workspace)
        text = checkpoints.render_resume(rep)
        current = (mem / "CHECKPOINT-ATUAL.md").read_text(encoding="utf-8")
        checks = [
            ("missão identificada sem informar --mission", rep["mission"] == MISSION),
            ("último checkpoint identificado", (rep["checkpoint"] or {}).get("id") == ckp["id"]),
            ("ponto exato de retomada recuperado", "etapa 3" in (rep["checkpoint"] or {}).get("resumePoint", "")),
            ("pendências recuperadas", "etapa 4" in (rep["checkpoint"] or {}).get("pending", [])),
            ("testes recuperados", bool((rep["checkpoint"] or {}).get("tests"))),
            ("alteração posterior ao checkpoint detectada", "sim/etapa.txt" in rep["changedSince"]),
            ("trabalho ativo do agente anterior listado", any(w["id"] == wrk["id"] for w in rep["activeWork"])),
            ("sinais de queda detectados (temporário e trava)", len(rep["crashSigns"]) >= 2),
            ("CHECKPOINT-ATUAL.md contém o ponto de retomada", "etapa 3" in current),
        ]
        return {"isolatedDir": str(base), "checks": checks, "report": text,
                "passed": sum(ok for _, ok in checks), "total": len(checks)}
    finally:
        os.environ.pop(config.ENV_WORKSPACE, None)
        shutil.rmtree(base, ignore_errors=True)


def render(res: dict) -> str:
    lines = ["# Simulação de interrupção no meio de uma missão (dados isolados)", "",
             f"Cenários cobertos pelo mesmo mecanismo: {', '.join(SCENARIOS)}. Em todos, o processo "
             "do agente termina e o próximo agente só conta com o disco.", "",
             f"Resultado: **{res['passed']}/{res['total']}** verificações.", "",
             "| Verificação | Resultado |", "|---|---|"]
    lines += [f"| {name} | {'PASS' if ok else 'FAIL'} |" for name, ok in res["checks"]]
    lines += ["", "## Saída que o agente B (sem histórico) recebeu", "", "```text", res["report"], "```",
              "", "A pasta temporária foi removida ao final; a memória real não foi alterada."]
    return "\n".join(lines) + "\n"
