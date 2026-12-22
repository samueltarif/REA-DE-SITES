# Volante DN25 • Site 02

Extraia o pacote em uma pasta separada. Para a integração local, forneça o caminho da pasta e o conteúdo de PROMPT-HEROSE.md ao Claude Code.

Volante-HEROSE.png mostra o inox de frente à esquerda e o acabamento de alumínio em perspectiva à direita. Ambos os GLBs usam a mesma geometria. O arquivo Volante-HEROSE.blend abre na versão inox e inclui os dois materiais. O desenho é autoral, aproximado a partir da imagem fornecida, com três inscrições HEROSE rebaixadas na malha. A tipografia é aproximada e usa Liberation Sans Bold. A geometria está nos dois GLBs e o atributo COLOR_0 sombreia o fundo das letras. Para reproduzir a tipografia no Windows, defina FONTE_HEROSE com o caminho de LiberationSans-Bold.ttf antes de gerar.

## O que está documentado

- A ficha da série 01321 lista volante de liga de alumínio e diâmetro B de 100 mm para DN25. O PDF de reparos enviado, página 3, lista 55318.0001.0402 para 1 polegada.
- A imagem prateada do fabricante corresponde a outro código, 55318.0016.0783, CF3M sem revestimento, DN10 a DN25, diâmetro 100 mm e quadrado 7 mm H12. O desenho visual e o encaixe nominal vieram dessa referência. A correspondência exata do perfil e do encaixe com a peça de alumínio permanece por confirmar.
- Profundidades, espessura, raios, verso, janelas e acabamento são estimados. O quadrado tem cantos suavizados. Não há simulação de tolerâncias ou comprovação de intercambiabilidade. Uso exclusivo em visualização 3D. Não usar para fabricar, montar ou especificar peças reais.

[Volante prateado](https://products.herose.com/en/products/55318-0016-0783.html) · [Ficha da válvula](https://products.herose.com/media/herose-import/CR_01321_en.pdf)

## Integração e verificação

Unidades em metros. Eixo Z no Blender e Y no GLB. Origem no centro da face superior do cubo. Diâmetro medido pelo giro completo, não pela largura da caixa delimitadora. Cada GLB tem uma malha e um material PBR. O fixador continua separado na montagem original.

Os arquivos foram reimportados no Blender 4.3.2. O teste verifica malha fechada, orientação consistente das faces, ausência de cruzamentos entre triângulos sem vértices comuns, diâmetro de giro e abertura nominal entre faces opostas no plano interno. Veja validacao.txt. A montagem no projeto, o movimento, o enquadramento e a taxa de quadros dependem da integração local.

Para reproduzir, em uma cópia separada da pasta, execute em processos novos do Blender. Os scripts geradores recriam a cena e gravam os arquivos de saída na própria pasta.

```sh
blender -b --python-exit-code 1 -P modelo.py
blender -b --python-exit-code 1 -P verificar.py
blender -b Volante-HEROSE.blend --python-exit-code 1 -P estudio.py
```
