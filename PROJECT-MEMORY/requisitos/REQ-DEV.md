<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/requisitos/REQ-DEV.json -->
# Regras de desenvolvimento

> Documento gerado · revisão da memória 709 · hash-dados: 573fea5f8e07c4da · gerado em 2026-12-23T05:01:53-03:00
> Para alterar, edite os registros em `data/` pela CLI e rode `build`.

- REQ-DEV-01 — Limites oficiais por responsabilidade principal (substitui 200/500 da ADR-0012): lógica geral ≤ 300 linhas; componentes visuais e interfaces ≤ 900 linhas; scripts Python/Blender/FreeCAD de modelagem 3D ≤ 800 linhas; automação/validação 3D (incl. Python) ≤ 500 linhas; shaders GLSL/WGSL ≤ 500 linhas
- REQ-DEV-02 — Demais arquivos de código sem classificação específica ≤ 500 linhas; arquivos CAD/3D (STEP, FCStd, GLB, GLTF, OBJ, FBX, BLEND), texturas/binários e auditorias/relatórios/evidências sem limite (fonte única: AGENTS.md)
- REQ-DEV-03 — Modularização
- REQ-DEV-04 — Responsabilidade única
- REQ-DEV-05 — Tipagem adequada
- REQ-DEV-06 — Tratamento de erros
- REQ-DEV-07 — Caminhos configuráveis
- REQ-DEV-08 — Compatibilidade com Windows
- REQ-DEV-09 — Suporte a diretórios contendo espaços
- REQ-DEV-10 — UTF-8
- REQ-DEV-11 — Testes automatizados
- REQ-DEV-12 — Documentação em português brasileiro
- REQ-DEV-13 — Ausência de duplicações desnecessárias
- REQ-DEV-14 — Three.js puro desacoplado da reatividade Vue (shallowRef) e descarte explícito de recursos GPU
- REQ-DEV-15 — Auto é o único modo que ajusta qualidade; Econômico, Alto e Ultra fixos e persistidos em localStorage
