# Diretrizes Permanentes (Antigravity)

> Fonte única de regras: [AGENTS.md](../../AGENTS.md). Este arquivo existe apenas para descoberta automática em `.agents/rules/`; em caso de divergência, vale `AGENTS.md`.

1. **Limites oficiais de linhas (pela responsabilidade principal):** lógica geral 300; componentes visuais/UI 900; modelagem 3D Python/Blender/FreeCAD 800; automação e validação 3D (incluindo Python) 500; shaders GLSL/WGSL 500; demais códigos 500; CAD/3D binários, texturas e auditorias/relatórios sem limite. Validador central: `ferramentas/verificar-limites-linhas/verificar.mjs`.
2. **Máxima autonomia:** executar autonomamente instalação, configuração, testes, restauração, diagnóstico e inicialização de servidores dentro do escopo autorizado. Pedir intervenção humana apenas para autenticação, autorização administrativa, decisão indispensável ou ação destrutiva.
3. **Economia de tokens:** reutilizar scripts locais determinísticos, relatórios JSON compactos, logs filtrados, leitura direcionada e cache; nunca reduzir qualidade nem omitir testes.
4. **Requisitos universais (ADR-0025):** todo site em `pt-BR` (`<html lang="pt-BR">`) e rodapé `"Design e desenvolvimento por S. Tarif"`.
5. **Governança e sigilo:** nunca aprovar em nome de Samuel Tarif; sem commit/push/deploy sem pedido explícito; nunca expor `.env`/credenciais.
