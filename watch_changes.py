#!/usr/bin/env python3
"""Monitor de alterações do repositório.

Fica rodando e avisa quando arquivos são criados, modificados ou removidos,
sem precisar rodar `git status` manualmente.

Uso:
    python3 watch_changes.py            # monitora a cada 2s
    python3 watch_changes.py 5          # intervalo customizado (segundos)
    python3 watch_changes.py --log       # também grava em watch.log
"""

import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

REPO = Path(__file__).resolve().parent
LOG_FILE = REPO / "watch.log"

RESET = "\033[0m"
VERDE = "\033[32m"   # criado
AMARELO = "\033[33m" # modificado
VERMELHO = "\033[31m" # removido
CIANO = "\033[36m"   # info

def git_status():
    """Retorna dict {path: status_code} do `git status --porcelain`."""
    out = subprocess.run(
        ["git", "status", "--porcelain", "-z"],
        cwd=REPO, capture_output=True, text=True,
    ).stdout
    estado = {}
    for entrada in out.split("\0"):
        if not entrada:
            continue
        codigo, path = entrada[:2], entrada[3:]
        if " -> " in path:
            path = path.split(" -> ", 1)[1]
        estado[path] = codigo
    return estado


def _tem(codigo, letra):
    return letra in codigo


def rotulo(codigo):
    if codigo == "??":
        return "CRIADO     "
    if _tem(codigo, "R"):
        return "RENOMEADO  "
    if _tem(codigo, "A"):
        return "ADICIONADO "
    if _tem(codigo, "D"):
        return "REMOVIDO   "
    return "MODIFICADO "


def cor(codigo):
    if codigo == "??" or _tem(codigo, "A"):
        return VERDE
    if _tem(codigo, "D"):
        return VERMELHO
    if _tem(codigo, "R"):
        return CIAN
    return AMARELO


def log(msg, gravar=True):
    linha = f"[{datetime.now().strftime('%H:%M:%S')}] {msg}"
    print(linha, flush=True)
    if gravar and _usar_log:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(linha + "\n")


_usar_log = "--log" in sys.argv


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    intervalo = float(args[0]) if args else 2.0

    print(f"{CIANO}Monitorando alterações em {REPO}{RESET}")
    print(f"Intervalo: {intervalo}s | Ctrl+C para sair\n")

    anterior = git_status()
    total = len(anterior)
    log(f"Estado inicial: {total} arquivo(s) com alterações pendentes.", gravar=False)
    if total:
        for path in sorted(anterior):
            print(f"  {cor(anterior[path])}{rotulo(anterior[path])}{RESET} {path}")
        print()

    try:
        while True:
            time.sleep(intervalo)
            atual = git_status()

            novos = {p: c for p, c in atual.items() if p not in anterior}
            sumidos = {p: c for p, c in anterior.items() if p not in atual}
            mudados = {
                p: (anterior[p], atual[p])
                for p in atual
                if p in anterior and anterior[p] != atual[p]
            }

            for path, codigo in sorted(novos.items()):
                log(f"{cor(codigo)}+ {rotulo(codigo)}{RESET} {path}")
            for path, codigo in sorted(sumidos.items()):
                log(f"{VERMELHO}- {rotulo(codigo)}{RESET} {path}  (resolvido/commitado)")
            for path, (c_ant, c_at) in sorted(mudados.items()):
                log(f"{cor(c_at)}~ {rotulo(c_at)}{RESET} {path}")

            if novos or sumidos or mudados:
                pendentes = len(atual)
                log(f"  → {pendentes} arquivo(s) pendentes no momento.")
                anterior = atual
            else:
                anterior = atual

    except KeyboardInterrupt:
        print(f"\n{CIANO}Monitor encerrado.{RESET}")


if __name__ == "__main__":
    main()
