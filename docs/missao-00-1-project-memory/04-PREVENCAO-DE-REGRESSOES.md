# 04 — Prevenção de Regressões

## Regras (REG-0001 a REG-0012)

Cada regra liga categorias, cuidados obrigatórios, erros de origem, testes e arquivos sensíveis. Todos os caminhos de arquivo foram verificados como existentes no workspace.

| Regra | Tema |
| :--- | :--- |
| REG-0001 | Materiais PBR e texturas (colorspace antes dos pixels) |
| REG-0002 | Câmera e enquadramento |
| REG-0003 | Controle de qualidade |
| REG-0004 | VFX coerentes com o estado mecânico |
| REG-0005 | Geometria CAD |
| REG-0006 | Otimização e compressão |
| REG-0007 | Engine e recursos de GPU |
| REG-0008 | Licenciamento e catálogo |
| REG-0009 | Montagem e desmontagem |
| REG-0010 | Validação e métricas confiáveis |
| REG-0011 | Interface comercial |
| REG-0012 | Iluminação e tone mapping |

## Testes

- **Existentes (TST-0001 a TST-0007):** testes reais do `3d-toolchain` e do `asset-validator`, referenciados e não modificados.
- **Backlog (TST-0101 a TST-0108):** testes preventivos propostos, ainda não implementados. Não foram declarados como existentes.

## Preflight obrigatório

Antes de alterar código, cada agente roda:

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" preflight --mission M-03.1B.3
```

O preflight lista os erros abertos das categorias da missão, os cuidados das regras, as decisões vigentes, os testes a rodar, os arquivos sensíveis e o estado de autorização. Uma missão sem aprovação aparece com o alerta "ATENÇÃO: missão planejada".

## Pendências conhecidas

O validador mantém WARN para ERR-0005 e ERR-0022, que estão CORRIGIDOS mas sem teste preventivo vinculado.
