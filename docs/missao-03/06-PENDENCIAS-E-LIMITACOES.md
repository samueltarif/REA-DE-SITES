# 06 — Pendências e Limitações Registradas

## 1. Limitações de Insumos e Ferramentas

1. **Arquivo CAD / STEP Comercial Oficial Ausente**:
   - Portais públicos testados (`TraceParts`, `3Dfindit`, páginas antigas `WIKA`/`Ashcroft`) exigem autenticação, aceitação de termos ou bloqueiam acesso automatizado (`403`/`Cloudflare`).
   - Consequentemente, **não foi criada a rota comercial `/poc/pressure-gauge`**, utilizando-se os corpos não comerciais `M-01` e `G-01` para validação técnica completa.
2. **ZIP do Stamen Ausente**:
   - A pasta `D:\REA SITES\referencias\` segue inexistente; não houve inspeção de arquivos locais de referência do Stamen.
3. **Decodificador Draco Local (`/draco/`)**:
   - O `GLTFLoader` suporta `MeshoptDecoder` embutido sem arquivos externos, porém arquivos `.glb` comprimidos com Draco dependem de copiar os binários `draco_decoder.wasm`/`.js` do pacote `three/examples/jsm/libs/draco/` para `public/draco/` caso o usuário importe GLBs Draco offline.

---

## 2. Limitações de MCPs e Ambiente de Testes

1. **`TestSprite` MCP**: Indisponível (`Invalid TestSprite API Key`).
2. **`REA` MCP (`analyze_javascript_application`)**: A análise estática sobre o bundle cliente construído (`D:\REA SITES\premium-web-lab\.output\public\_nuxt`, `2.35 MB`) excedeu o timeout máximo do cliente MCP (`3m0s` / `context deadline exceeded`).
3. **Renderização Headless por Software (`SwiftShader`)**:
   - O Playwright executou WebGL2 sobre **`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)`** a `4.0–5.6 FPS` (`179–247 ms/quadro`). Portanto, os valores de FPS registrados nesta entrega refletem rasterização por software em CPU, **não** comprovando desempenho em GPU dedicada ou integrada física (meta de `60 FPS` aguarda medição humana em navegador com hardware real).
4. **Sandbox Windows vs `realpathSync.native`**:
   - Comandos Node/Vite que executam `realpathSync.native` dentro de `node_modules` (`vitest run` e `nuxt build`) falham com `EPERM` no sandbox restrito do Windows e foram executados fora do sandbox (`BypassSandbox: true`). `FreeCADCmd.exe` apresenta limitação semelhante no sandbox restrito, executando normalmente fora dele.
5. **Aviso Volar no `nuxt typecheck`**:
   - O pacote `@vue/language-core` emite aviso de resolução opcional para `vue-router/volar/sfc-route-blocks` devido ao `exports` estrito do `vue-router@4.6.4`, sem afetar os checks TypeScript (exit `0`).
