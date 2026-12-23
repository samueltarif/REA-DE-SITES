import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { LIMITES, classificarArquivo, verificarDiretorio } from "../classificador.mjs";

test("classifica lógica geral em 300 linhas", () => {
  const r = classificarArquivo("premium-react-engine/src/engine/camera.ts");
  assert.equal(r.categoria, "LOGICA");
  assert.equal(r.limite, 300);
});

test("classifica componentes visuais e interfaces em 900 linhas", () => {
  for (const p of [
    "premium-react-engine/src/components/Header.tsx",
    "premium-web-lab/app/pages/index.vue",
    "premium-react-engine/src/app/globals.css",
    "experimentos-3d/laboratorio-catalogo/publico/index.html",
  ]) {
    const r = classificarArquivo(p, "export default function C() { return <div>Oi</div>; }");
    assert.equal(r.categoria, "INTERFACE", p);
    assert.equal(r.limite, 900, p);
  }
});

test("classifica arquivo TSX misto/puro pela responsabilidade predominante", () => {
  const puro = classificarArquivo("premium-react-engine/src/engine/math.tsx", "export const soma = (a: number, b: number) => a + b;");
  assert.equal(puro.categoria, "LOGICA");
  assert.equal(puro.limite, 300);

  const visual = classificarArquivo("premium-react-engine/src/components/Hero.tsx", "export function Hero() { const x = 1; return <section>{x}</section>; }");
  assert.equal(visual.categoria, "INTERFACE");
  assert.equal(visual.limite, 900);
});

test("classifica scripts Python de modelagem Blender/FreeCAD/3D em 800 linhas", () => {
  assert.equal(classificarArquivo("3d-toolchain/scripts/blender/process_valve.py").limite, 800);
  assert.equal(classificarArquivo("3d-toolchain/scripts/freecad/valve_builder.py").limite, 800);
  assert.equal(classificarArquivo("experimentos-3d/cat-02-herose-01331/gerar_cad.py").limite, 800);
  assert.equal(classificarArquivo("qualquer/script_custom.py", "import bpy\nbpy.ops.mesh.primitive_cube_add()").limite, 800);
  assert.equal(classificarArquivo("qualquer/peca.py", "import FreeCAD, Part\nPart.makeBox(1,1,1)").limite, 800);
});

test("classifica scripts Python de automação e validação 3D em 500 linhas", () => {
  for (const p of [
    "3d-toolchain/scripts/validation/audit_staging_parity.py",
    "3d-toolchain/scripts/run_pipeline.py",
    "experimentos-3d/cat-02-herose-01331/conferir_glb.py",
    "ferramentas/portabilidade/pacote_privado.py",
    "PROJECT-MEMORY/scripts/memcli/cli.py",
  ]) {
    const r = classificarArquivo(p, "import bpy\nprint('validacao')");
    assert.equal(r.categoria, "AUTOMACAO_VALIDACAO", p);
    assert.equal(r.limite, 500, p);
  }
});

test("classifica shaders GLSL/WGSL e códigos gerais em 500 linhas", () => {
  assert.equal(classificarArquivo("premium-web-lab/app/three/vfx/frost.glsl").limite, 500);
  assert.equal(classificarArquivo("shaders/compute.wgsl").limite, 500);
  assert.equal(classificarArquivo("config/app.json").limite, 500);
  assert.equal(classificarArquivo("scripts/setup.ps1").limite, 500);
  assert.equal(LIMITES.AUTOMACAO_VALIDACAO, 500);
});

test("arquivos CAD, 3D, texturas e auditorias não possuem limite de linhas", () => {
  for (const p of [
    "modelo.step", "peca.FCStd", "ativo.glb", "cena.gltf", "malha.obj", "ativo.fbx", "projeto.blend",
    "textura.png", "foto.jpg", "estudio.hdr", "docs/auditoria-3d/relatorio.md", "PROJECT-MEMORY/07-ESTADO-ATUAL.md",
    "node_modules/pacote/index.js", "package-lock.json", ".venv-3d/Lib/site.py",
  ]) {
    const r = classificarArquivo(p);
    assert.equal(r.limite, null, p);
  }
});

test("verificarDiretorio aprova dentro do limite e reprova acima do limite", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rea-linhas-"));
  try {
    fs.mkdirSync(path.join(tmp, "src"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "blender"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "validation"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "src", "ok.ts"), "export const x = 1;\n".repeat(250));
    fs.writeFileSync(path.join(tmp, "src", "grande.ts"), "export const y = 1;\n".repeat(320));
    fs.writeFileSync(path.join(tmp, "src", "Card.tsx"), "export const C = () => <div/>;\n".repeat(700));
    fs.writeFileSync(path.join(tmp, "blender", "model.py"), "import bpy\n".repeat(650));
    fs.writeFileSync(path.join(tmp, "validation", "check.py"), "x = 1\n".repeat(520));
    fs.writeFileSync(path.join(tmp, "relatorio.md"), "linha\n".repeat(2000));

    const res = verificarDiretorio(tmp, { onlyCheckedCategories: true });
    const bad = res.violations.map((v) => v.file).sort();
    assert.deepEqual(bad, ["src/grande.ts", "validation/check.py"]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
