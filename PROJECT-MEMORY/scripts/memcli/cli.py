"""Interface de linha de comando da memória permanente (argparse, stdlib)."""
from __future__ import annotations

import argparse
import sys

from . import commands, commands_ext, commands_universal

AGENT_HELP = "agente que executa (Claude Code, Antigravity, ChatGPT, Samuel Tarif)"


def _sub(parent, name: str, help_: str, func, *args):
    p = parent.add_parser(name, help=help_)
    for spec in args:
        flags, kw = spec
        p.add_argument(*flags, **kw)
    p.set_defaults(func=func)
    return p


def A(*flags, **kw):  # noqa: N802
    return (flags, kw)


def build_parser() -> argparse.ArgumentParser:
    ag = A("--agent", default="Claude Code", help=AGENT_HELP)
    parser = argparse.ArgumentParser(prog="memoria", description="Memória permanente REA SITES")
    sub = parser.add_subparsers(dest="command", required=True)
    _sub(sub, "status", "resumo do estado atual", commands.status)
    _sub(sub, "validate", "verifica integridade", commands.validate,
         A("--verbose", action="store_true"), A("--json", action="store_true"))
    _sub(sub, "summary", "contexto essencial (nível 1)", commands.summary)
    _sub(sub, "roadmap", "roadmap completo", commands.roadmap)
    _sub(sub, "preflight", "consulta preventiva", commands.preflight,
         A("--mission"), A("--category", nargs="*", default=[]))
    _sub(sub, "search", "pesquisa textual", commands.search, A("--query", required=True))
    _sub(sub, "errors", "lista erros", commands.errors, A("--open", action="store_true"),
         A("--tag"), A("--category"), A("--severity"), A("--mission"))
    err = sub.add_parser("error", help="operações em um erro").add_subparsers(dest="op", required=True)
    _sub(err, "show", "ficha do erro", commands.error_show, A("id"))
    _sub(err, "add", "registra erro novo", commands.error_add, ag, A("--title", required=True),
         A("--category", required=True), A("--severity", required=True),
         A("--symptoms", required=True), A("--evidence", nargs="+", required=True),
         A("--classification", default="DEFEITO"), A("--tags", nargs="*", default=[]),
         A("--mission"))
    _sub(err, "occurrence", "nova ocorrência/reincidência", commands.error_occurrence, ag,
         A("id"), A("--note", required=True), A("--different-cause", action="store_true"),
         A("--evidence", nargs="*", default=[]))
    _sub(err, "solve", "registra solução aplicada (exige evidência)", commands.error_solve, ag,
         A("id"), A("--fix", required=True), A("--evidence", nargs="+", required=True),
         A("--test", nargs="*", default=[]), A("--partial", action="store_true"), A("--after"))
    _sub(err, "propose", "registra solução apenas proposta", commands.error_propose, ag,
         A("id"), A("--fix", required=True))
    _sub(err, "reopen", "reabre erro", commands.error_reopen, ag, A("id"),
         A("--reason", required=True))
    _sub(err, "link-test", "associa teste de regressão", commands.error_link_test, ag,
         A("id"), A("test"))
    mis = sub.add_parser("mission", help="operações de missão").add_subparsers(dest="op", required=True)
    _sub(mis, "show", "ficha da missão", commands.mission_show, A("id"))
    _sub(mis, "start", "inicia (exige autorização registrada)", commands.mission_start, ag, A("id"))
    _sub(mis, "finish", "conclusão técnica + pedido de revisão", commands.mission_finish, ag,
         A("id"), A("--evidence", nargs="+", required=True), A("--summary", default=""))
    _sub(mis, "set-state", "transição controlada", commands.mission_set_state, ag, A("id"),
         A("state"), A("--note", default=""), A("--evidence", nargs="*", default=[]))
    apr = sub.add_parser("approval", help="aprovações humanas").add_subparsers(dest="op", required=True)
    _sub(apr, "request", "gera pedido de revisão a Samuel", commands.approval_request, ag, A("id"))
    rec_args = (ag, A("id"), A("--scope", required=True), A("--evidence", required=True),
                A("--plan-version"), A("--approved-scope", default=""), A("--caveats", default=""),
                A("--pending", default=""), A("--date"))
    _sub(apr, "record", "registra decisão documentada de Samuel", commands.approval_record,
         *rec_args, A("--decision", default="APROVADO"))
    _sub(apr, "reject", "registra reprovação documentada de Samuel", commands.approval_reject, *rec_args)
    _sub(apr, "list", "lista aprovações", commands.approval_list, A("--mission"))
    _sub(sub, "validation", "registra validação técnica de IA (não é aprovação)",
         commands.validation_record, ag, A("id"), A("--result", required=True),
         A("--evidence", nargs="+", required=True), A("--summary", default=""))
    dec = sub.add_parser("decision", help="decisões técnicas").add_subparsers(dest="op", required=True)
    _sub(dec, "list", "lista decisões", commands.decision_list)
    _sub(sub, "risks", "riscos de regressão", commands.risks)
    _sub(sub, "agents", "agentes e trabalho ativo", commands.agents)
    wrk = sub.add_parser("work", help="trabalho ativo").add_subparsers(dest="op", required=True)
    _sub(wrk, "start", "declara escopo de trabalho", commands.work_start, ag,
         A("--mission", required=True), A("--paths", nargs="+", required=True),
         A("--responsibilities", default=""), A("--force", action="store_true"))
    _sub(wrk, "finish", "encerra trabalho", commands.work_finish, ag, A("id"),
         A("--status", default="CONCLUIDO"))
    con = _sub(sub, "consumption", "consumo das IAs", commands.consumption,
               ag, A("--add", action="store_true"), A("--platform"), A("--observed-at"),
               A("--metric", nargs="*", default=[],
                 help="nome=valor:UNIDADE[:janela], ex.: sessao=28:PERCENT:sessao-A"),
               A("--source", default="informado por Samuel"), A("--mission"), A("--notes", default=""))
    con.description = "Sem --add apenas mostra o relatório."
    _sub(sub, "build", "regenera documentos, contextos e dashboard", commands.build)
    _sub(sub, "export", "gera pacote portátil ZIP", commands.export)
    _sub(sub, "backup", "pacote + verificação + recuperação isolada", commands.backup)
    _sub(sub, "verify", "verifica integridade de um pacote", commands.verify, A("--zip", required=True))
    _sub(sub, "restore-test", "restaura pacote em pasta temporária e valida", commands.restore_test,
         A("--zip", required=True), A("--keep", action="store_true"))
    _sub(sub, "simulate-loss", "simulação de perda total de contexto", commands.simulate,
         A("--zip", required=True), A("--report"))
    _sub(sub, "history", "últimos eventos", commands.history, A("--limit", type=int, default=25))
    _sub(sub, "doctor", "diagnóstico do ambiente", commands.doctor, A("--fix", action="store_true"))
    commands_ext.register_parsers(sub, mis, dec, A, ag, _sub)
    commands_universal.register_parsers(sub, dec, A, ag, _sub)
    return parser


def main(argv: list[str] | None = None) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass
    args = build_parser().parse_args(argv)
    try:
        return int(args.func(args) or 0)
    except Exception as exc:  # noqa: BLE001 - mensagem amigável ao usuário
        print(f"ERRO: {exc}", file=sys.stderr)
        return 2
