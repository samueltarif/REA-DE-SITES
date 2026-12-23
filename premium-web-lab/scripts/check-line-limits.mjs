// @ts-check
// Reutiliza o classificador central de limites oficiais definido em AGENTS.md.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verificarDiretorio } from "../../ferramentas/verificar-limites-linhas/classificador.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const res = verificarDiretorio(projectRoot, {
  onlyCheckedCategories: true,
  ignorePaths: ["tsconfig.json"],
});

const resumo = Object.entries(res.byCategory)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([k, v]) => `${k}=${v}`)
  .join(", ");

console.log(`check:lines (premium-web-lab): ${res.checked} arquivos verificados (${resumo}).`);
if (res.violations.length > 0) {
  console.error("Violações de limite de linhas detectadas:");
  for (const v of res.violations) {
    console.error(` - [${v.categoria}] ${v.file}: ${v.lines} linhas (limite: ${v.limit})`);
  }
  process.exit(1);
}
console.log("PASS: Todos os arquivos estão dentro dos limites oficiais (AGENTS.md).");
