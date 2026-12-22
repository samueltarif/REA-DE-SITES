# 02 — Inventário de Dependências e Auditoria de Segurança

## 1. Ambiente de Execução Validado

- **Node.js**: `v24.20.0`
- **npm**: `v11.19.0`
- **Git**: `2.51.0.windows.2`
- **Blender**: `5.3.1` (`D:\REA SITES\blender.exe`)

## 2. Versões Adotadas vs Base Original do Fizzi

Seguindo a diretriz de controle de versão (não atualizar tudo cegamente antes de estabilizar a referência funcional), mantivemos as versões exatas do `package-lock.json` oficial do Fizzi para estabelecer a linha de base estável:

| Pacote | Versão Original / Adotada | Função no Motor |
|---|---|---|
| `next` | `14.2.35` | App Router, SSR/SSG e bundling |
| `react` / `react-dom` | `18.3.1` | Runtime React compatível com R3F v8 |
| `three` | `0.167.1` | Motor WebGL base |
| `@types/three` | `0.167.2` | Tipagem Three.js |
| `@react-three/fiber` | `8.17.6` | Reconciliador declarativo React 3D |
| `@react-three/drei` | `9.111.3` | `View`, `Environment`, `Float`, `Text`, `Cloud`, `CameraControls`, `ContactShadows` |
| `gsap` / `@gsap/react` | `3.12.5` / `2.1.1` | Timelines introdutórias e ScrollTrigger |
| `zustand` | `4.5.5` | Estado reativo leve (`useStore`, `useQualityStore`) |
| `tailwindcss` | `3.4.10` | Sistema de estilos utilitários (Tailwind v3 exigido pelo Fizzi) |
| `@prismicio/*` | `7.11.0` / `1.6.0` / `2.8.0` | Mantidos para suporte opcional a CMS |
| `typescript` | `5.4.5` | Compilador e validador estático (`tsc`) |

## 3. Ferramentas Executadas Sob Demanda Sem Poluir Produção

- `gltfjsx@6.5.3` executado via `npx --yes gltfjsx@6.5.3` para prova de conceito em `Soda-can.gltf`.
- Testes unitários rodados com `node:test` nativo do Node v24 + API oficial de transpilação `typescript` (`tests/unit/tsLoaderHelper.mjs`).
- Testes E2E rodados com `playwright` já presente no workspace (`D:\REA SITES\premium-web-lab\node_modules\playwright`, sem modificar `premium-web-lab`).

## 4. Resultado do `npm audit` (Base Arquivada Fizzi)

Arquivo bruto em [npm-audit.json](file:///D:/REA%20SITES/docs/missao-03-1c-fizzi-engine/metricas/npm-audit.json) e sumário em [dependencias.json](file:///D:/REA%20SITES/docs/missao-03-1c-fizzi-engine/dependencias.json):
- **Total reportado**: `53` vulnerabilidades (`4` low, `22` moderate, `23` high, `4` critical).
- **Observação técnica**: A maior parte concentra-se em cadeias de desenvolvimento do `@slicemachine/adapter-next`, `slice-machine-ui`, `eslint@8.57.0` / `eslint-config-next@14.2.4` (dependências dev) e no pin `next@14.2.35` / `@react-three/drei@9.111.3`. Não foi executado `npm audit fix --force` para evitar quebra de compatibilidade entre React 18 / R3F v8 / Drei v9 / Tailwind v3 antes do upgrade planejado na etapa de migração controlada para React 19 + Next 15 + R3F v9 + Drei v10.

## 5. Adaptações de Configuração para Isolamento no Windows

- **`tsconfig.json`**: adicionados `"baseUrl": "."` e `"typeRoots": ["./node_modules/@types"]` para impedir que o compilador TypeScript suba para diretórios fora do projeto (`D:\node_modules`).
- **`next.config.mjs`**: definidos `config.resolve.modules = [localNodeModules]`, alias `@` apontando para `./src`, `fallback.process = false` e `images.unoptimized = true`.
