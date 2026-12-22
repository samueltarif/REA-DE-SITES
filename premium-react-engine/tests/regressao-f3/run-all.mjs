// Suíte de regressão F3 (M-F3.4A; efeitos VFX desde a M-F3.5). Exige o site em execução: `npx next build && npx next start -p 3140`.
// Uso: npm run test:regressao   (REG_URL e REG_OUT opcionais). Não flexibilizar critérios para obter PASS.
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new globalThis.URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.REG_OUT || RAIZ + "/docs/missao-f3-4a-correcoes";
const URL = process.env.REG_URL || "http://127.0.0.1:3140/lab/vitaminas";
const steps = [
  ["enquadramento (6 resoluções)", ["framing.mjs"]],
  ["gaveta mobile", ["mobile.mjs"]],
  ["ciclos 1440×900", ["ciclos.mjs", "1440x900"]],
  ["ciclos 390×844", ["ciclos.mjs", "390x844"]],
  ["efeitos VFX 1440×900", ["vfx.mjs", "1440x900"]],
  ["efeitos VFX 390×844", ["vfx.mjs", "390x844"]],
  ["requisitos pt-BR e assinatura", [path.resolve(here, "../../../ferramentas/verificar-requisitos-site/verificar_execucao.mjs"), URL, "--saida", `${OUT}/capturas/requisitos`]],
];
const results = [];
for (const [name, args] of steps) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, args, { cwd: here, encoding: "utf8", env: process.env, timeout: 30 * 60 * 1000 });
  const tail = `${r.stdout || ""}${r.stderr || ""}`.trim().split("\n").slice(-12).join("\n");
  results.push({ name, exit: r.status, seconds: Math.round((Date.now() - t0) / 1000), tail });
  console.log(`${r.status === 0 ? "PASS" : "FAIL"} · ${name} (${Math.round((Date.now() - t0) / 1000)} s)\n${tail}\n`);
}
fs.writeFileSync(`${OUT}/medicoes/regressao-resumo.json`, JSON.stringify({ url: URL, at: new Date().toISOString(), results }, null, 1));
const failed = results.filter((r) => r.exit !== 0).length;
console.log(failed ? `REGRESSÃO: ${failed} etapa(s) com falha` : "REGRESSÃO: PASS em todas as etapas");
process.exit(failed ? 1 : 0);
