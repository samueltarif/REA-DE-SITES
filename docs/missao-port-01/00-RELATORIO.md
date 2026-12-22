# M-PORT-01: continuidade em outro computador

Data: 22/12/2026. Pedido: PRM-0035. Decisão: ADR-0039. Guia de uso: `CONTINUAR-EM-OUTRO-PC.md`.

## Entrega

- Repositório único e público: https://github.com/samueltarif/REA-DE-SITES, branch `main`, binários grandes no Git LFS (cerca de 790 MB).
- Pacote privado `PACOTE-PRIVADO-20261222/`, com SHA-256 de cada arquivo, em cinco grupos.
- Ferramentas em `ferramentas/portabilidade/`: `pacote_privado.py` (gerar, conferir, restaurar) e `verificar_ambiente.py`.

## Situação encontrada

- A raiz não era um repositório. `premium-react-engine` (10 commits) e `premium-web-lab` (4 commits) eram locais e sem destino remoto.
- Os dois históricos traziam o e-mail pessoal do autor. Ficaram em bundles verificados no pacote privado e não foram publicados.
- 127 scripts, configurações, catálogos e 5 arquivos `.blend` tinham o caminho fixo `D:\REA SITES`.

## Portabilidade

- Cada script calcula a raiz pela própria localização. A variável `REA_WORKSPACE_ROOT` é opcional.
- `workspace.config.json` usa caminhos relativos, com variáveis `REA_BLENDER`, `REA_FREECADCMD` e outras para instalações em outro lugar.
- Relatórios antigos mantêm os caminhos originais, por serem registro histórico.
- O teste em clone encontrou 8 scripts em que uma constante `URL` própria escondia a do Node. Corrigido, e as raízes calculadas de todos os scripts foram conferidas.
- O laboratório do catálogo avisa quando faltam os arquivos do pacote privado, em vez de dar erro.

## Verificações

| Verificação | Resultado |
|---|---|
| Clone do GitHub comparado com o original (SHA-256) | 2.999 de 2.999 arquivos iguais |
| Sites 01 e 02: tipos, testes de código e compilação no clone | passaram |
| Site 01 no navegador (clone local) | 6 de 7 etapas; a falha é a ERR-0090, conhecida desde a M-F4.1 |
| Site 02 no navegador (clone local) | cerca de 60 quadros por segundo em computador e celular; requisitos pt-BR e assinatura passaram |
| Laboratório em Nuxt | compilou; 18 testes de código. No navegador, 6 de 17 falharam na primeira rodada, iniciada antes de o servidor responder. Repetidos com ele no ar, passaram |
| Validador de GLB | 58 de 58 |
| Memória | 61 de 61 |
| Pipeline CAD | 5 de 5, com Blender e FreeCAD informados por variável |
| Pacote privado restaurado no clone (grupo 1) | 0 problemas; hashes congelados do Generant conferem |
| Catálogo no clone | 110 verificações de clique, sem falhas |
| Modelos refeitos no FreeCAD e no Blender dentro do clone | GLBs das válvulas HEROSE 01321 e 01331 idênticos, byte a byte. No Generant refinado, dois dos três GLBs saíram idênticos; no de computador, 2 coordenadas de textura da plaqueta mudaram 0,00000006, sem efeito visível. A versão aprovada continua a original |

O clone foi testado neste mesmo computador, em pasta e nome diferentes. Um segundo computador físico ainda não foi testado.

## Fora do repositório

CAD oficial Generant e derivados (ERR-0100), fotos e PDFs de fabricantes, fonte Alpino, cópias de projetos de terceiros, estudos de
produtos comerciais, diagnóstico e código do sistema legado, imagens e vídeos de evidência, ZIPs originais e backups.
O `.env` do sistema legado não entra nem no pacote.

## Ressalvas

- Cota gratuita do Git LFS: 10 GB de armazenamento e 10 GB de tráfego por mês. Cada clone completo usa cerca de 0,8 GB.
- Autoria dos HDRIs do curso Fizzi não confirmada (ERR-0058). Licença do GSAP registrada em ERR-0060.
- Seis scripts antigos já passavam de 200 linhas e não foram divididos nesta missão.
- O `.woff` da Alpino baixado hoje difere do antigo. Ele só é usado na demonstração original do curso (rota `/`).
- MCPs: Playwright (pela biblioteca), Blender e FreeCAD (por linha de comando) e o navegador embutido foram usados. Context7, Fetch e
  GitHub não estavam conectados nesta sessão. Supabase e shadcn/ui não se aplicavam.
