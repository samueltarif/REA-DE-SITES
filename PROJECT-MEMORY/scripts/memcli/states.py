"""Estados de missão, transições permitidas e escopos de aprovação humana."""
from __future__ import annotations

MISSION_STATES = (
    "PLANEJADA", "AGUARDANDO_REVISAO_DO_PLANO", "AUTORIZADA", "EM_EXECUCAO",
    "AGUARDANDO_VALIDACAO", "AGUARDANDO_REVISAO_HUMANA", "EM_REVISAO",
    "APROVADA", "REPROVADA", "SUSPENSA", "CONCLUIDA_TECNICAMENTE",
)

TRANSITIONS: dict[str, tuple[str, ...]] = {
    "PLANEJADA": ("AGUARDANDO_REVISAO_DO_PLANO", "AUTORIZADA", "SUSPENSA"),
    "AGUARDANDO_REVISAO_DO_PLANO": ("EM_REVISAO", "AUTORIZADA", "PLANEJADA", "SUSPENSA"),
    "EM_REVISAO": ("AUTORIZADA", "APROVADA", "REPROVADA", "PLANEJADA",
                   "AGUARDANDO_REVISAO_DO_PLANO", "SUSPENSA"),
    "AUTORIZADA": ("EM_EXECUCAO", "SUSPENSA"),
    "EM_EXECUCAO": ("AGUARDANDO_VALIDACAO", "CONCLUIDA_TECNICAMENTE", "SUSPENSA"),
    "AGUARDANDO_VALIDACAO": ("CONCLUIDA_TECNICAMENTE", "EM_EXECUCAO", "SUSPENSA"),
    "CONCLUIDA_TECNICAMENTE": ("AGUARDANDO_REVISAO_HUMANA",),
    "AGUARDANDO_REVISAO_HUMANA": ("EM_REVISAO", "APROVADA", "REPROVADA", "SUSPENSA"),
    "REPROVADA": ("PLANEJADA", "AGUARDANDO_REVISAO_DO_PLANO", "SUSPENSA"),
    "SUSPENSA": ("PLANEJADA", "AGUARDANDO_REVISAO_DO_PLANO"),
    "APROVADA": ("EM_REVISAO",),
}

# Escopos de aprovação: NENHUM é equivalente a outro.
APPROVAL_SCOPES = {
    "INICIO": "Autorização para iniciar a missão",
    "PLANEJAMENTO": "Aprovação do planejamento (versão do plano)",
    "VISUAL": "Aprovação visual / estética",
    "COMERCIAL": "Aprovação comercial",
    "PUBLICACAO": "Autorização para publicação",
    "MISSAO_SEGUINTE": "Autorização da missão seguinte",
    "ALTERACAO_REQUISITO": "Remoção ou alteração de requisito obrigatório",
    "REFERENCIA": "Aprovação de referência visual",
}

DECISIONS = ("APROVADO", "REPROVADO", "APROVADO_COM_RESSALVAS")

# Estados que exigem aprovação humana registrada de determinado escopo.
STATE_REQUIRES_SCOPE = {
    "AUTORIZADA": ("INICIO",),
    "APROVADA": ("VISUAL", "COMERCIAL", "PLANEJAMENTO"),
}

# Estados que exigem evidência técnica.
STATE_REQUIRES_EVIDENCE = ("CONCLUIDA_TECNICAMENTE", "AGUARDANDO_VALIDACAO",
                           "AGUARDANDO_REVISAO_HUMANA")

EXECUTION_STATES = ("EM_EXECUCAO", "AGUARDANDO_VALIDACAO", "CONCLUIDA_TECNICAMENTE",
                    "AGUARDANDO_REVISAO_HUMANA", "EM_REVISAO", "APROVADA", "REPROVADA")

ERROR_CLASSES = ("DEFEITO", "HIPOTESE", "RISCO", "LIMITACAO_EXTERNA",
                 "REQUISITO_PENDENTE", "DECISAO_DE_DESIGN", "NAO_IMPLEMENTADO")
ERROR_STATUS = ("ABERTO", "EM_CORRECAO", "PARCIALMENTE_CORRIGIDO", "CORRIGIDO",
                "REABERTO", "MONITORADO", "NAO_VERIFICADO")
OPEN_ERROR_STATUS = ("ABERTO", "EM_CORRECAO", "PARCIALMENTE_CORRIGIDO", "REABERTO",
                     "NAO_VERIFICADO")
SEVERITIES = ("P0", "P1", "P2", "P3")

# Nível da evidência de cada informação (Fase A).
SOURCE_LEVELS = ("CODIGO", "TESTE", "RELATORIO", "SAMUEL", "HIPOTESE",
                 "PLANEJAMENTO", "CONFLITO", "DESCONHECIDO", "INFERIDO")


class TransitionError(Exception):
    """Transição de estado proibida ou sem pré-requisito."""


def check_transition(current: str, target: str) -> None:
    if target not in MISSION_STATES:
        raise TransitionError(f"Estado inexistente: {target}")
    allowed = TRANSITIONS.get(current, ())
    if target not in allowed:
        raise TransitionError(
            f"Transição proibida: {current} -> {target}. Permitidas: {', '.join(allowed)}")
