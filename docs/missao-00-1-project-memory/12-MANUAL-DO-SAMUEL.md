# 12 — Manual do Samuel

Este manual é para você usar a memória do projeto sem precisar de programação. Todos os comandos rodam no **PowerShell**.

## 1. Ver o painel (dashboard)

Dê duplo clique em `D:\REA SITES\PROJECT-MEMORY\dashboard\index.html`. Ele abre no navegador, sem internet. Se os números parecerem antigos, rode o passo 2 e recarregue a página.

## 2. Ver como está o projeto

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" status
```

Para atualizar documentos e painel:

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" build
```

Para conferir se a memória está íntegra:

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" validate
```

Se aparecer **FAIL**, algo precisa de correção antes de continuar. **WARN** é um aviso.

## 3. Começar uma conversa nova

- **ChatGPT:** abra `D:\REA SITES\PROJECT-MEMORY\PROMPT-NOVA-CONVERSA-CHATGPT.md`, copie tudo e cole na conversa nova. Para mais detalhes, anexe também `CONTEXTO-PARA-CHATGPT.md`.
- **Claude Code:** abra a sessão na pasta `D:\REA SITES`. Ele lê o `CLAUDE.md` sozinho. Se quiser reforçar, cole `PROMPT-NOVA-SESSAO-CLAUDE.md`.
- **Antigravity:** cole `PROMPT-NOVA-SESSAO-ANTIGRAVITY.md` no início da sessão.

## 4. Fazer um backup

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" backup
```

O arquivo ZIP aparece em `D:\REA SITES\PROJECT-MEMORY\exports\`. Você pode copiá-lo para o Google Drive manualmente. Senhas e arquivos `.env` nunca entram no ZIP.

## 5. Registrar a sua decisão sobre uma missão

Só você aprova. Você pode dizer a decisão a qualquer IA, que ela transcreve com o seu texto literal como evidência. Para registrar você mesmo:

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" approval record M-00.1 --scope VISUAL --decision APROVADO --evidence "Aprovo a Missão 00.1 conforme revisado em 17/12" --agent "Samuel Tarif"
```

Para autorizar o **início** de uma missão, use `--scope INICIO`. Cada escopo é separado: aprovar o visual não autoriza começar a próxima missão.

Para ver os pedidos de aprovação pendentes, abra a pasta `D:\REA SITES\PROJECT-MEMORY\aprovacoes\solicitacoes\`.

## 6. Procurar um erro ou assunto

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" search --query "textura preta"
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" errors --open
```

## 7. Se tudo se perder (recuperação)

1. Pegue o último ZIP de backup.
2. Extraia em qualquer pasta.
3. Abra `PROJECT-MEMORY\00-LEIA-PRIMEIRO.md` e siga.
4. Para uma IA nova, entregue `CONTEXTO-PARA-CHATGPT.md` (ou o do Claude ou do Antigravity).

## 8. O que você precisa decidir agora

1. Revisar e decidir a **Missão 00.1**.
2. Revisar a **Missão 03.1B.2** (Antigravity) e decidir se os modelos corrigidos podem substituir os públicos, considerando o aumento de tamanho (ERR-0038).
3. Só depois disso, autorizar ou não a **M-03.1B.3**.
