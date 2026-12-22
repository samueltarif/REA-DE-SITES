# Laboratório do catálogo 3D

Uso local e privado. Abrir com `iniciar.cmd` e acessar http://127.0.0.1:3160/catalogo

- `servidor.mjs`: atende só este computador (127.0.0.1), sem dependências.
- `publico/`: interface e motor, iguais para todos os produtos. Three.js 0.167.1 copiado em `vendor/`.
- `produtos/<nome>/produto.json`: textos, peças, separação, corte, simulação, referências e medidas.
- `produtos/<nome>/arquivos.json`: lista fechada dos arquivos servidos. Aponta para os originais, sem cópias.
- `testes/`: cliques reais, desempenho e pranchas (Playwright de `premium-web-lab`).

## Novo produto

1. Exportar GLB com um nó por peça e um nó `Plaqueta_Codigo`. Informar a escala em `unidadesPorMm`.
2. Criar `produtos/<nome>/` com os dois arquivos JSON.
3. Corte: `"modo": "malha"` com um GLB já cortado (hachura) ou `"modo": "plano"` com o corte calculado na tela.

As imagens e o CAD dos fabricantes são de estudo e não ficam nesta pasta nem no GitHub: vêm do pacote privado.
Sem o pacote, a HEROSE 01331 abre sem as imagens de referência e o Generant não abre.
