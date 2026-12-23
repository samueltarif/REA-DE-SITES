"""Pacote privado: gera, confere e restaura os arquivos que não vão para o GitHub público.

Uso, na raiz do projeto:
  python ferramentas/portabilidade/pacote_privado.py gerar <pasta>
  python ferramentas/portabilidade/pacote_privado.py conferir <pasta>
  python ferramentas/portabilidade/pacote_privado.py restaurar <pasta> [--grupos 1 2] [--sobrescrever]

Arquivos .env, dependências, caches e programas instalados nunca entram no pacote.
O sistema legado tem credenciais antigas e fica sozinho no grupo 5: não envie esse arquivo a ninguém.
"""
from __future__ import annotations

import argparse
import hashlib
import os
import subprocess
import sys
import zipfile
from pathlib import Path

RAIZ = Path(os.environ.get("REA_WORKSPACE_ROOT") or Path(__file__).resolve().parents[2])
GRUPOS = {
    "1": ("1-essencial.zip", "Modelos restritos, referências, fonte e histórico do Git"),
    "2": ("2-evidencias.zip", "Imagens, vídeos e relatórios das missões (docs)"),
    "3": ("3-originais-texturas.zip", "ZIPs originais das texturas CC0, já extraídas no repositório"),
    "4": ("4-backups-antigos.zip", "Backups de versões anteriores"),
    "5": ("5-legado-com-credenciais.zip", "Sistema antigo, com credenciais no código"),
}
PASTAS_FORA = {"node_modules", ".next", ".nuxt", ".output", "dist", "coverage", "test-results", "playwright-report",
               "__pycache__", ".playwright-mcp", "testsprite_tests"}
RAIZ_FORA = {"5.3", "blender.crt", "blender.shared", "license", "FreeCAD 26.3", ".git"}
PREFIXOS_FORA = ("PROJECT-MEMORY/exports/", "backups-codigo/git-historico/premium-react-engine.git/",
                 "backups-codigo/git-historico/premium-web-lab.git/", "PACOTE-PRIVADO")
FINAIS_FORA = (".pyc", ".tsbuildinfo", ".fcbak", ".blend1", ".blend2", ".pem", ".key", ".pfx")
JA_COMPACTADO = {".zip", ".png", ".jpg", ".webp", ".avif", ".mp4", ".webm", ".pdf", ".bundle", ".woff", ".woff2", ".7z"}


def segredo(nome: str) -> bool:
    return (nome == ".env" or nome.startswith(".env.")) and nome != ".env.example"


def grupo(rel: str) -> str:
    if rel.startswith("legado/"):
        return "5"
    if rel.startswith("backups/") or (rel.startswith("backups-codigo/") and "git-historico/" not in rel):
        return "4"
    if rel.startswith("biblioteca-3d/") and rel.endswith(".zip"):
        return "3"
    # Documentos de fabricante são referência: ficam no grupo essencial.
    if rel.startswith("docs/") and "/referencias/" not in rel:
        return "2"
    return "1"


def descartavel(rel: str) -> bool:
    """Temporários. Os registros (.log) das missões em docs são evidência e entram no pacote."""
    nome = rel.lower()
    return nome.endswith(FINAIS_FORA) or (nome.endswith(".log") and not nome.startswith("docs/"))


def privados() -> tuple[list[str], list[str]]:
    """Arquivos fora do Git que precisam de cópia, e credenciais encontradas (só os nomes)."""
    saida = subprocess.run(["git", "ls-files", "-z"], cwd=RAIZ, capture_output=True, check=True).stdout
    no_git = set(saida.decode("utf-8").split("\0"))
    lista, credenciais = [], []
    for pasta, subs, nomes in os.walk(RAIZ):
        rel = Path(pasta).relative_to(RAIZ).as_posix()
        subs[:] = sorted(s for s in subs if s not in PASTAS_FORA and not s.startswith(".venv") and not (rel == "." and s in RAIZ_FORA))
        if rel == ".":
            continue  # na raiz só há programas instalados e arquivos que já estão no Git
        for nome in sorted(nomes):
            caminho = f"{rel}/{nome}"
            if segredo(nome):
                credenciais.append(caminho)
            elif not (caminho in no_git or caminho.startswith(PREFIXOS_FORA) or descartavel(caminho)
                      or nome == "next-env.d.ts" or caminho == "PROJECT-MEMORY/34"):
                lista.append(caminho)
    return lista, credenciais


def resumo(fluxo) -> str:
    h = hashlib.sha256()
    while bloco := fluxo.read(1 << 20):
        h.update(bloco)
    return h.hexdigest()


def gerar(destino: Path) -> int:
    destino.mkdir(parents=True, exist_ok=True)
    lista, credenciais = privados()
    manifesto = []
    for chave, (arquivo, titulo) in GRUPOS.items():
        itens = [r for r in lista if grupo(r) == chave]
        with zipfile.ZipFile(destino / arquivo, "w", allowZip64=True) as z:
            for rel in itens:
                origem = RAIZ / rel
                with origem.open("rb") as f:
                    manifesto.append(f"{resumo(f)} *{arquivo}/{rel}")
                tipo = zipfile.ZIP_STORED if origem.suffix.lower() in JA_COMPACTADO else zipfile.ZIP_DEFLATED
                z.write(origem, rel, compress_type=tipo, compresslevel=6)
        print(f"{arquivo}: {len(itens)} arquivos, {(destino / arquivo).stat().st_size / 1e6:.0f} MB. {titulo}.")
    (destino / "MANIFESTO.sha256").write_text("\n".join(manifesto) + "\n", encoding="utf-8", newline="\n")
    nomes = [a for a, _ in GRUPOS.values()] + ["MANIFESTO.sha256"]
    linhas = [f"{resumo((destino / n).open('rb'))} *{n}" for n in nomes]
    (destino / "PACOTE.sha256").write_text("\n".join(linhas) + "\n", encoding="utf-8", newline="\n")
    for c in credenciais:
        print(f"FORA DO PACOTE (credencial, copiar à mão se precisar): {c}")
    return conferir(destino)


def ler_manifesto(pasta: Path) -> dict[str, dict[str, str]]:
    itens: dict[str, dict[str, str]] = {}
    for linha in (pasta / "MANIFESTO.sha256").read_text(encoding="utf-8").splitlines():
        valor, nome = linha.split(" *", 1)
        arquivo, rel = nome.split("/", 1)
        itens.setdefault(arquivo, {})[rel] = valor
    return itens


def conferir(pasta: Path) -> int:
    """Relê cada ZIP e compara com o manifesto."""
    erros = 0
    for linha in (pasta / "PACOTE.sha256").read_text(encoding="utf-8").splitlines():
        valor, nome = linha.split(" *", 1)
        if not (pasta / nome).exists():
            print(f"AUSENTE  {nome}")
            erros += 1
            continue
        with (pasta / nome).open("rb") as f:
            bom = resumo(f) == valor
        erros += not bom
        print(f"{'OK      ' if bom else 'DIFERENTE'} {nome}")
    for arquivo, itens in ler_manifesto(pasta).items():
        if not (pasta / arquivo).exists():
            continue
        with zipfile.ZipFile(pasta / arquivo) as z:
            ruins = [r for r in itens if resumo(z.open(r)) != itens[r]]
            sobra = set(z.namelist()) ^ set(itens)
        erros += len(ruins) + len(sobra)
        print(f"{arquivo}: {len(itens) - len(ruins)}/{len(itens)} arquivos conferidos por dentro")
    print("PACOTE ÍNTEGRO" if not erros else f"PROBLEMAS: {erros}")
    return 1 if erros else 0


def restaurar(pasta: Path, grupos: list[str], sobrescrever: bool) -> int:
    erros = mantidos = novos = 0
    base = RAIZ.resolve()
    for arquivo, itens in ler_manifesto(pasta).items():
        if arquivo.split("-")[0] not in grupos or not (pasta / arquivo).exists():
            continue
        with zipfile.ZipFile(pasta / arquivo) as z:
            for rel, valor in itens.items():
                alvo = (base / rel).resolve()
                if not alvo.is_relative_to(base):
                    print(f"RECUSADO (fora do projeto): {rel}")
                    erros += 1
                    continue
                if alvo.exists() and not sobrescrever:
                    with alvo.open("rb") as f:
                        igual = resumo(f) == valor
                    if not igual:
                        print(f"MANTIDO (já existe e é diferente): {rel}")
                    mantidos += 1
                    continue
                dados = z.read(rel)
                if hashlib.sha256(dados).hexdigest() != valor:
                    print(f"CORROMPIDO: {rel}")
                    erros += 1
                    continue
                alvo.parent.mkdir(parents=True, exist_ok=True)
                alvo.write_bytes(dados)
                novos += 1
    print(f"Restaurados {novos}; já existentes {mantidos}; problemas {erros}.")
    return 1 if erros else 0


def main() -> int:
    p = argparse.ArgumentParser(description="Pacote privado do projeto REA SITES")
    p.add_argument("acao", choices=["gerar", "conferir", "restaurar"])
    p.add_argument("pasta", type=Path)
    p.add_argument("--grupos", nargs="+", default=list(GRUPOS), choices=list(GRUPOS))
    p.add_argument("--sobrescrever", action="store_true")
    a = p.parse_args()
    if a.acao == "restaurar":
        return restaurar(a.pasta, a.grupos, a.sobrescrever)
    return gerar(a.pasta) if a.acao == "gerar" else conferir(a.pasta)


if __name__ == "__main__":
    sys.exit(main())
