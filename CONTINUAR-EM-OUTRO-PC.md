# Continuar em outro computador

O projeto fica em duas partes:

1. **GitHub**: https://github.com/samueltarif/REA-DE-SITES, com código, sites, modelos autorais e memória.
   Com o repositório privado, o Git abre o navegador no primeiro clone: entre com a conta do GitHub que tem acesso.
2. **Pacote privado**: a pasta `PACOTE-PRIVADO-...`, com o que não pode ser publicado. Copie por HD externo ou nuvem privada.

Os comandos abaixo são do PowerShell. A pasta do projeto pode ter qualquer nome e ficar em qualquer disco.

## 1. Instalar os programas

| Programa | Versão usada | Obrigatório | Onde baixar |
|---|---|---|---|
| Git (já traz o Git LFS) | Git LFS 3.7 | sim | https://git-scm.com/downloads/win |
| Node.js | 24 (mínimo 22) | sim | https://nodejs.org/en/download |
| Python | 3.14 (mínimo 3.11), marcando "Add to PATH" | sim | https://www.python.org/downloads/ |
| Blender | 5.3.1 | só para gerar modelos | https://download.blender.org/release/Blender5.3/ |
| FreeCAD | 26.3 | só para gerar peças CAD | https://github.com/FreeCAD/FreeCAD/releases |

Blender e FreeCAD podem ser instalados na pasta padrão. Nesse caso, diga ao projeto onde estão, ajustando o caminho:

```powershell
setx REA_BLENDER "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"
```

```powershell
setx REA_FREECADCMD "C:\Program Files\FreeCAD 26.3\bin\freecadcmd.exe"
```

## 2. Baixar o projeto

```powershell
git lfs install
```

```powershell
git clone https://github.com/samueltarif/REA-DE-SITES.git "REA SITES"
```

```powershell
cd "REA SITES"
```

O download tem cerca de 900 MB. O plano gratuito do GitHub inclui 10 GB de tráfego LFS por mês, então evite clonar
muitas vezes no mesmo mês.

## 3. Restaurar o pacote privado

Confira a cópia antes e depois restaure:

```powershell
python ferramentas\portabilidade\pacote_privado.py conferir "E:\PACOTE-PRIVADO-20261222"
```

```powershell
python ferramentas\portabilidade\pacote_privado.py restaurar "E:\PACOTE-PRIVADO-20261222"
```

| Grupo | Conteúdo | Preciso dele? |
|---|---|---|
| 1 | Generant, referências, fonte e histórico do Git | sim, para o laboratório do catálogo completo |
| 2 | imagens, vídeos e relatórios das missões | para consultar evidências |
| 3 | ZIPs originais das texturas (já estão extraídas no repositório) | não |
| 4 | backups de versões antigas | não |
| 5 | sistema legado, com credenciais antigas no código | não; guarde separado e não envie a ninguém |

Para restaurar só o essencial, acrescente `--grupos 1`. Arquivos já existentes não são trocados.
Sem o pacote, os dois sites funcionam. No laboratório do catálogo, o Generant não abre.

## 4. Instalar as dependências

```powershell
python -m pip install -r requirements.txt
```

Ambiente isolado para automação 3D (`.venv-3d`, separado do sistema, Blender, FreeCAD e CloudCompare):

```powershell
python -m venv .venv-3d
.\.venv-3d\Scripts\python.exe -m pip install -r requirements-3d.txt
setx REA_PYTHON_3D "$PWD\.venv-3d\Scripts\python.exe"
```

Gerenciador de Node.js (o repositório fixa `24` LTS em `.node-version`):

```powershell
winget install --id Schniz.fnm
fnm install 24; fnm default 24
```

```powershell
cd premium-react-engine; npm ci; npm run fonte; cd ..
```

```powershell
cd premium-web-lab; npm ci; npx playwright install chromium; cd ..
```

Recomendado para validação completa de GLB (`58/58` testes no `asset-validator`):

```powershell
npm install -g @gltf-transform/cli gltf-validator sharp
```

Ferramentas auxiliares para MCPs e CLI GitHub:

```powershell
winget install --id astral-sh.uv
winget install --id GitHub.cli
```

Confira tudo de uma vez:

```powershell
python ferramentas\portabilidade\verificar_ambiente.py
node ferramentas\verificar-limites-linhas\verificar.mjs
```

Os testes de `3d-toolchain` precisam do Blender e do FreeCAD instalados.

## 5. Abrir

| O quê | Comando, na raiz do projeto | Endereço |
|---|---|---|
| Sites 01 e 02 | `cd premium-react-engine; npm run build; npx next start -H 127.0.0.1 -p 3150` | http://127.0.0.1:3150/vitaminas e `/industrial` |
| Laboratórios dos sites | o mesmo servidor | `/lab/vitaminas` e `/lab/criogenico` |
| Catálogo (HEROSE e Generant) | `node experimentos-3d\laboratorio-catalogo\servidor.mjs` | http://127.0.0.1:3160/catalogo |
| Laboratório em Nuxt | `cd premium-web-lab; npm run dev` | http://127.0.0.1:3000 |

## 6. Retomar com a IA

Abra a pasta no Claude Code ou no Antigravity. O `CLAUDE.md` e o `AGENTS.md` já apontam para a memória. Para ver o estado:

```powershell
.\PROJECT-MEMORY\memoria.cmd status
```

```powershell
.\PROJECT-MEMORY\memoria.cmd checkpoint resume
```

### MCPs

A configuração dos MCPs é de cada computador, pode conter credenciais e por isso não vai no GitHub nem no pacote.
Conecte de novo o que for usar. Nenhum é obrigatório para abrir os sites.

| MCP | Uso | Como conectar |
|---|---|---|
| Playwright | testes e capturas | `claude mcp add playwright -- npx @playwright/mcp@latest` |
| Context7 | documentação de bibliotecas | `claude mcp add context7 -- npx -y @upstash/context7-mcp` |
| Fetch | ler páginas (precisa do `uv`) | `claude mcp add fetch -- uvx mcp-server-fetch` |
| shadcn/ui | componentes | `npx shadcn@latest mcp init --client claude` |
| GitHub, Supabase, Figma | repositório, banco, design | pelos conectores da conta, com login |
| Blender | controlar o Blender aberto | `uvx mcp-for-blender==2.6.6`, com o complemento ativo na porta 9876 |
| FreeCAD | peças CAD | o projeto usa a linha de comando (`freecadcmd`) |

## 7. Credenciais

Os sites e laboratórios não usam nenhuma chave. As únicas credenciais são do sistema antigo e não estão no GitHub: ficam no
grupo 5 do pacote. O `.env` dele não entra no pacote; se precisar, copie à mão.
No primeiro `git push`, o Git abre o navegador para entrar na sua conta do GitHub.

## 8. Rotina com dois computadores

Antes de começar: `git pull`. Ao terminar: `git add -A`, `git commit` e `git push`.
Arquivos privados novos não vão pelo Git. Gere outro pacote e copie:

```powershell
python ferramentas\portabilidade\pacote_privado.py gerar "PACOTE-PRIVADO-nova-data"
```

Antes de 22/12/2026, os dois sites tinham históricos Git próprios. Eles estão no grupo 1, em
`backups-codigo/git-historico/*.bundle`, e podem ser abertos com `git clone arquivo.bundle pasta`.
