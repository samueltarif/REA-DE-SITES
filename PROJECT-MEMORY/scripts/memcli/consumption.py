"""Controle de consumo das IAs (registros manuais; nenhuma API de cobrança é acessada).

Regras: só calcula diferença entre observações da MESMA janela identificada;
porcentagem de franquia nunca é convertida em valor financeiro."""
from __future__ import annotations

from pathlib import Path

from . import store


def add(root: Path, agent: str, platform: str, observed_at: str, metrics: list[dict],
        source: str, mission: str | None = None, plan: str | None = None,
        notes: str = "") -> dict:
    for m in metrics:
        if m.get("unit") not in ("PERCENT", "USD", "BRL", "TOKENS", "CREDITOS"):
            raise ValueError(f"unidade inválida em {m}")
    rec = {"id": store.next_id(root, "consumption"), "platform": platform, "plan": plan,
           "mission": mission, "observedAt": observed_at, "metrics": metrics,
           "source": source, "notes": notes, "financialCostConfirmed": None}
    return store.save(root, "consumption", rec, agent, action="CONSUMPTION_ADD",
                      summary=f"{rec['id']} {platform}")


def series(root: Path) -> dict[str, list[tuple[dict, dict]]]:
    recs = sorted(store.load_all(root, "consumption"), key=lambda r: (r["observedAt"], r["id"]))
    out: dict[str, list[tuple[dict, dict]]] = {}
    for rec in recs:
        for metric in rec["metrics"]:
            key = f"{rec['platform']} · {metric['name']} ({metric['unit']})"
            out.setdefault(key, []).append((rec, metric))
    return out


def deltas(points: list[tuple[dict, dict]]) -> list[dict]:
    rows = []
    for i, (rec, metric) in enumerate(points):
        row = {"id": rec["id"], "at": rec["observedAt"], "value": metric["value"],
               "window": metric.get("windowId"), "label": rec.get("notes", "")}
        if i == 0:
            row["delta"] = None
            row["deltaNote"] = "primeira observação"
        else:
            prev = points[i - 1][1]
            same = metric.get("windowId") and metric.get("windowId") == prev.get("windowId")
            if same:
                row["delta"] = round(float(metric["value"]) - float(prev["value"]), 4)
                row["deltaNote"] = "mesma janela"
            else:
                row["delta"] = None
                row["deltaNote"] = "janela diferente ou não identificada: diferença não calculada"
        rows.append(row)
    return rows


def report(root: Path) -> str:
    lines = ["CONSUMO DAS IAs (observações registradas manualmente)",
             "Diferenças só são calculadas dentro da mesma janela identificada.",
             "Percentual de franquia NÃO é valor financeiro; nada é atribuído "
             "automaticamente a uma missão quando houve atividades simultâneas.", ""]
    for key, points in series(root).items():
        lines.append(key)
        for row in deltas(points):
            delta = "—" if row["delta"] is None else f"{row['delta']:+g}"
            lines.append(f"  {row['id']} {row['at']}: {row['value']}  Δ {delta} "
                         f"({row['deltaNote']}) {row['label']}")
        lines.append("")
    limits = [m for r in store.load_all(root, "consumption") for m in r["metrics"]
              if m.get("limit")]
    if limits:
        lines.append("Limites observados (podem mudar):")
        for m in limits:
            lines.append(f"  - {m['name']}: {m['limit']}")
    return "\n".join(lines)
