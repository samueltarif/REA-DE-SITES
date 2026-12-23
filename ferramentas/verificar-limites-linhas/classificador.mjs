// @ts-check
// Classificador e verificador central de limites de linhas (fonte única: AGENTS.md).
import fs from "node:fs";
import path from "node:path";

export const LIMITES = Object.freeze({
  LOGICA: 300,
  INTERFACE: 900,
  MODELAGEM_3D: 800,
  AUTOMACAO_VALIDACAO: 500,
  SHADER: 500,
  CODIGO_GERAL: 500,
  SEM_LIMITE: null,
});

export const DIRETORIOS_EXCLUIDOS = new Set([
  "node_modules", ".next", ".nuxt", ".output", ".git", "dist", "coverage",
  "playwright-report", "test-results", "__pycache__", "backups", "backups-codigo",
  "legado", "quarentena", ".playwright-mcp", "testsprite_tests", "5.3",
  "blender.crt", "blender.shared", "FreeCAD 26.3", "license", "vendor", "rea-main",
]);

export const ARQUIVOS_EXCLUIDOS = new Set([
  "package-lock.json", "pnpm-lock.yaml", "yarn.lock", "next-env.d.ts",
  "requirements-3d.lock.txt", "prismicio-types.d.ts",
]);

const EXT_CAD_3D = new Set([
  ".step", ".stp", ".fcstd", ".fcbak", ".glb", ".gltf", ".obj", ".fbx",
  ".blend", ".blend1", ".blend2", ".stl", ".ply", ".las", ".e57", ".bin", ".dae", ".mtl", ".npz", ".npy",
]);
const EXT_MIDIA_BIN = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".bmp", ".ico", ".svg",
  ".hdr", ".exr", ".ktx2", ".tif", ".tiff", ".woff", ".woff2", ".ttf", ".otf",
  ".mp4", ".webm", ".mov", ".zip", ".7z", ".gz", ".pdf", ".pyd", ".dll",
  ".exe", ".lib", ".pdb", ".bundle", ".pyc", ".log", ".sha256", ".csv", ".txt",
  ".wasm", ".jsonl",
]);
const EXT_SHADER = new Set([".glsl", ".wgsl", ".vert", ".frag", ".comp", ".hlsl"]);
const EXT_INTERFACE = new Set([".tsx", ".jsx", ".vue", ".css", ".scss", ".html"]);
const EXT_LOGICA_JS = new Set([".ts", ".js", ".mjs", ".cjs"]);

const RE_PY_AUTOMACAO = /(?:^|\/)(?:validation|validacao|portabilidade|verificar-[^/]+|tests?|testes?|validador)\/|(?:^|\/)(?:run_pipeline|conferir_glb|medir_[^/]+|pranchas|pacote_privado|verificar_[^/]+|test_[^/]+|audit_[^/]+|inspect_[^/]+|download_[^/]+|fetch_[^/]+|catalog_schema)\.py$/i;
const RE_PY_MODELAGEM_CAMINHO = /(?:^|\/)(?:scripts\/blender|scripts\/freecad|scripts\/experiments|freecad|origem)\/|(?:^|\/)(?:gerar_cad|montar_glbs|pecas_[^/]+|refinos|guia_[^/]+|modelo|estudio|gravacao|cad_util|build_[^/]+|[^/]+_builder|exp\d+_[^/]+|process_[^/]+|export_[^/]+|import_cad_[^/]+|pbr_[^/]+|valve_[^/]+|studio_[^/]+)\.py$/i;
const RE_PY_MODELAGEM_CONTEUDO = /^\s*(?:import|from)\s+(?:bpy|bmesh|mathutils|FreeCAD|Part|MeshPart|Draft|Sketcher)\b/m;
const RE_AUDITORIA_DOC = /(?:^|\/)docs\/|(?:^|\/)PROJECT-MEMORY\/(?:auditorias|evidencias|missoes|erros-e-solucoes|prompts|aprovacoes|checkpoints|decisoes|historico|planos-futuros|prevencao-de-regressoes|requisitos|data)\/|(?:^|\/)validador\/.*\.json$|(?:^|\/)(?:resultados-consolidados|inspecao_[^/]+|catalogo-consolidado|manifesto_cad)\.json$/i;
const RE_JSX_UI = /<(?:[A-Z][A-Za-z0-9_]*|div|span|section|main|header|footer|button|a|p|h[1-6]|img|svg|canvas|template)\b/;
const RE_PASTA_LOGICA_PURA = /(?:^|\/)(?:src\/engine|app\/three|src\/lib|scripts|tests)\//i;
const RE_JS_AUTOMACAO_3D = /(?:^|\/)(?:ferramentas|3d-toolchain\/asset-validator|experimentos-3d\/[^/]+\/testes)\//i;

function normalizar(relPath) {
  return String(relPath).replaceAll("\\", "/").replace(/^\.\//, "");
}

function ehPastaExcluida(nome) {
  return DIRETORIOS_EXCLUIDOS.has(nome) || nome.startsWith(".venv");
}

/**
 * Classifica um arquivo pela responsabilidade principal e retorna categoria, limite e motivo.
 * @param {string} relPath caminho relativo do arquivo
 * @param {string} [content] conteúdo opcional para desempate de responsabilidade predominante
 */
export function classificarArquivo(relPath, content = "") {
  const norm = normalizar(relPath);
  const base = path.posix.basename(norm);
  const ext = path.posix.extname(base).toLowerCase();

  if (ARQUIVOS_EXCLUIDOS.has(base)) {
    return { categoria: "EXCLUIDO", limite: LIMITES.SEM_LIMITE, motivo: "arquivo gerado ou lockfile" };
  }
  if (norm.split("/").some((part) => part && ehPastaExcluida(part))) {
    return { categoria: "EXCLUIDO", limite: LIMITES.SEM_LIMITE, motivo: "diretório excluído" };
  }
  if (EXT_CAD_3D.has(ext)) {
    return { categoria: "CAD_3D", limite: LIMITES.SEM_LIMITE, motivo: "arquivo CAD/modelo 3D" };
  }
  if (EXT_MIDIA_BIN.has(ext)) {
    return { categoria: "RECURSO_BINARIO", limite: LIMITES.SEM_LIMITE, motivo: "textura, mídia ou binário" };
  }
  if (ext === ".md" || RE_AUDITORIA_DOC.test(norm)) {
    return { categoria: "AUDITORIA_DOC", limite: LIMITES.SEM_LIMITE, motivo: "auditoria, relatório ou documentação" };
  }
  if (EXT_SHADER.has(ext)) {
    return { categoria: "SHADER", limite: LIMITES.SHADER, motivo: "shader gráfico" };
  }
  if (ext === ".py") {
    if (RE_PY_AUTOMACAO.test(norm) || /(?:^|\/)(?:PROJECT-MEMORY\/scripts|skills\/[^/]+\/scripts)\//i.test(norm)) {
      return { categoria: "AUTOMACAO_VALIDACAO", limite: LIMITES.AUTOMACAO_VALIDACAO, motivo: "script Python de automação ou validação" };
    }
    if (RE_PY_MODELAGEM_CAMINHO.test(norm) || RE_PY_MODELAGEM_CONTEUDO.test(content)) {
      return { categoria: "MODELAGEM_3D", limite: LIMITES.MODELAGEM_3D, motivo: "script de modelagem 3D (Blender/FreeCAD/Python)" };
    }
    return { categoria: "CODIGO_GERAL", limite: LIMITES.CODIGO_GERAL, motivo: "script Python geral" };
  }
  if (EXT_INTERFACE.has(ext)) {
    if ((ext === ".tsx" || ext === ".jsx") && RE_PASTA_LOGICA_PURA.test(norm) && !RE_JSX_UI.test(content)) {
      return { categoria: "LOGICA", limite: LIMITES.LOGICA, motivo: "módulo de lógica sem interface predominante" };
    }
    return { categoria: "INTERFACE", limite: LIMITES.INTERFACE, motivo: "componente visual ou interface" };
  }
  if (EXT_LOGICA_JS.has(ext)) {
    if (RE_JS_AUTOMACAO_3D.test(norm)) {
      return { categoria: "AUTOMACAO_VALIDACAO", limite: LIMITES.AUTOMACAO_VALIDACAO, motivo: "script de automação ou validação" };
    }
    return { categoria: "LOGICA", limite: LIMITES.LOGICA, motivo: "arquivo de lógica geral" };
  }
  return { categoria: "CODIGO_GERAL", limite: LIMITES.CODIGO_GERAL, motivo: "arquivo de código ou configuração" };
}

/** @param {string} text */
export function contarLinhas(text) {
  if (text.length === 0) return 0;
  return text.split(/\r?\n/).length;
}

/**
 * Percorre um diretório verificando os limites oficiais de linhas.
 * @param {string} rootDir
 * @param {{ roots?: string[], onlyCheckedCategories?: boolean, ignorePaths?: string[] }} [opts]
 */
export function verificarDiretorio(rootDir, opts = {}) {
  const roots = (opts.roots || ["."]).map((r) => path.resolve(rootDir, r));
  const ignoreSet = new Set((opts.ignorePaths || []).map((p) => normalizar(p)));
  const byCategory = {};
  const violations = [];
  let checked = 0;

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ehPastaExcluida(entry.name)) continue;
      const full = path.join(dir, entry.name);
      const rel = normalizar(path.relative(rootDir, full));
      if (ignoreSet.has(rel)) continue;
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      const pre = classificarArquivo(rel);
      if (pre.limite === LIMITES.SEM_LIMITE) {
        if (opts.onlyCheckedCategories !== true) {
          byCategory[pre.categoria] = (byCategory[pre.categoria] || 0) + 1;
        }
        continue;
      }
      let content = "";
      try {
        content = fs.readFileSync(full, "utf8");
      } catch {
        continue;
      }
      const info = classificarArquivo(rel, content);
      if (info.limite === LIMITES.SEM_LIMITE) continue;
      const lines = contarLinhas(content);
      checked += 1;
      byCategory[info.categoria] = (byCategory[info.categoria] || 0) + 1;
      if (lines > info.limite) {
        violations.push({ file: rel, lines, limit: info.limite, categoria: info.categoria, motivo: info.motivo });
      }
    }
  }

  for (const r of roots) walk(r);
  return { rootDir: path.resolve(rootDir), checked, byCategory, violations };
}
