import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const PROJECT_ROOT = path.resolve(process.cwd());
const moduleCache = new Map();

function resolveTsTarget(specifier, fromDir) {
  let candidate;
  if (specifier.startsWith("@/")) {
    candidate = path.join(PROJECT_ROOT, "src", specifier.slice(2));
  } else if (specifier.startsWith(".")) {
    candidate = path.resolve(fromDir, specifier);
  } else {
    return null;
  }

  for (const ext of ["", ".ts", ".tsx", ".mjs", ".js", ".json"]) {
    const full = `${candidate}${ext}`;
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      return full;
    }
  }
  return null;
}

export function loadTsModule(relativePath) {
  const fullPath = path.resolve(PROJECT_ROOT, relativePath);
  if (moduleCache.has(fullPath)) return moduleCache.get(fullPath);

  if (fullPath.endsWith(".json")) {
    const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    moduleCache.set(fullPath, data);
    return data;
  }

  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: fullPath,
  });

  const mod = { exports: {} };
  moduleCache.set(fullPath, mod.exports);

  const localRequire = (spec) => {
    const tsFile = resolveTsTarget(spec, path.dirname(fullPath));
    if (tsFile) {
      return loadTsModule(path.relative(PROJECT_ROOT, tsFile));
    }
    return require(spec);
  };

  const fn = new vm.Script(
    `(function(exports, require, module, __filename, __dirname) { ${outputText} \n})`,
    { filename: fullPath },
  );
  const compiled = fn.runInThisContext();
  compiled(mod.exports, localRequire, mod, fullPath, path.dirname(fullPath));
  moduleCache.set(fullPath, mod.exports);
  return mod.exports;
}
