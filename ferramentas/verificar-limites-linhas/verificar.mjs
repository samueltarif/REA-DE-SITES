// @ts-check
// CLI de verificação dos limites oficiais de linhas (AGENTS.md).
// Uso: node ferramentas/verificar-limites-linhas/verificar.mjs [diretorio] [--json]
import path from "node:path";
import { verificarDiretorio } from "./classificador.mjs";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const target = path.resolve(args.find((a) => !a.startsWith("--")) || process.cwd());

const res = verificarDiretorio(target, { onlyCheckedCategories: true });

if (asJson) {
  console.log(JSON.stringify(res, null, 2));
} else {
  const resumo = Object.entries(res.byCategory)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");
  console.log(`check-lines (${target}): ${res.checked} arquivos verificados (${resumo || "nenhum"}).`);
  if (res.violations.length > 0) {
    console.error(`FAIL: ${res.violations.length} violação(ões) de limite de linhas:`);
    for (const v of res.violations) {
      console.error(` - [${v.categoria}] ${v.file}: ${v.lines} linhas (limite: ${v.limit})`);
    }
  } else {
    console.log("PASS: Todos os arquivos estão dentro dos limites oficiais.");
  }
}

process.exit(res.violations.length > 0 ? 1 : 0);
