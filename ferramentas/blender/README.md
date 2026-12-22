# ferramentas/blender

Pasta organizacional de referência para o **Blender 5.3.1**.

## Localização Efetiva da Instalação

A instalação real do Blender no host Windows é uma instalação MSI convencional registrada na raiz do projeto (`blender.exe`, `5.3\`, DLLs e scripts nativos na raiz do workspace).

Para preservar a integridade dos atalhos, registros do instalador MSI e bibliotecas Python internas (`5.3\python\bin\python.exe`), os binários do Blender **foram mantidos na raiz** e não foram movidos para esta subpasta.

Consulte `workspace.config.json` para obter o caminho exato sem depender do `PATH`.
