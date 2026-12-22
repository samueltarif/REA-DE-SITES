# 09 — Backup e Recuperação

## Pacote portátil

`memoria backup` executa, em sequência, `export` → `verify` → `restore-test`.

- **Saída:** `PROJECT-MEMORY/exports/REA-SITES-CONTEXTO-AAAA-MM-DD-HHMM.zip` e o arquivo `.sha256` ao lado.
- **Conteúdo:** toda a pasta `PROJECT-MEMORY` mais `MANIFESTO.json`, com o SHA-256 de cada arquivo.
- **Exclusões automáticas:** `exports/`, `__pycache__`, `.env*`, arquivos com `token`, `secret`, `senha`, `password`, `credential`, `cookie` ou chaves privadas no nome, binários 3D/imagem e arquivos acima de 5 MB. Cada exclusão fica listada no manifesto (`skipped`).
- **Não faz upload** para nenhum serviço. A cópia para o Google Drive, se Samuel quiser, é manual.

## Teste de restauração isolada

O ZIP é extraído numa pasta temporária **com espaços no nome**. Lá são conferidos os hashes do manifesto e o hash dos dados, e roda o validador completo. A pasta é apagada ao final.

## Resultado real (2026-12-17)

**Pacote final: `REA-SITES-CONTEXTO-2026-12-17-0754.zip`.** Integridade OK, restauração isolada com 0 FAIL e hash dos dados idêntico, simulação de perda com **19/19 fatos recuperados** (`evidencias/simulacao-perda-de-contexto.md`).

Primeira execução, mantida como histórico:

- Pacote `REA-SITES-CONTEXTO-2026-12-17-0753.zip`: 331 arquivos, 387 KB, integridade OK.
- Restauração isolada: 0 FAIL, 11 WARN (históricos), 1 NOT_VERIFIED (caminhos de evidência fora do pacote), 14 PASS. Hash dos dados idêntico.
- Simulação de perda de contexto: 18 de 19 fatos recuperados. O fato faltante era o termo literal "Blender 5.3.1" no documento de ferramentas. Foi corrigido, e o pacote final foi gerado de novo.

## Simulação de perda total de contexto

`memoria simulate-loss --zip <pacote> --report <arquivo>` usa apenas o conteúdo do ZIP e verifica 19 fatos essenciais: projeto, objetivo, responsável, ferramentas, estado, missões, aprovações pendentes, próxima missão, erros críticos, soluções, requisitos de fluidos, Calibre, Sola, plano 05.2, regras, restrições financeiras, responsabilidades e procedimento de continuação.

**Limite:** a simulação prova que a informação está presente e localizável. Ela não garante como um modelo de IA futuro vai interpretar essa informação.

## Recuperação manual

1. Extraia o ZIP em qualquer pasta.
2. Leia `PROJECT-MEMORY/00-LEIA-PRIMEIRO.md`.
3. Rode `memoria.cmd validate` nessa cópia.
