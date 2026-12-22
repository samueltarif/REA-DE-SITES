# 04 — Testes automatizados

```powershell
cd "D:\REA SITES\3d-toolchain\asset-validator"
npm test        # = node --test "tests/*.test.mjs"
```

**Resultado: 58 testes, 58 aprovados, 0 falhas** (~3 s). Saída completa em `resultados-testes.txt`.
Verificação de tipos adicional: `tsc --checkJs --noEmit` (TypeScript 5.9.3 já presente no premium-web-lab,
usado sem alterar nada) sem erros em todos os módulos.

## Fixtures

Geradas **em memória** por `tests/fixtures/builder.mjs` (`GlbBuilder`, cubo de 24 vértices com costuras UV,
esferas suaves ou facetadas, PNG sólido e PNG com ruído determinístico). Nenhum asset original é lido pelos testes.
Os testes de CLI gravam GLBs temporários em `tests/fixtures/.gerados/` e apagam a pasta ao final.
Licenças usam um catálogo fictício (`tests/fixtures/catalogo-teste.json`), nunca o catálogo real.

## Cobertura da lista mínima (01–25)

| # | Teste | Arquivo | Tipo |
|---|---|---|---|
| 01 | GLB válido aprovado, sem achados | 01-structure | falso positivo |
| 02 | Magic inválido (P0), versão ≠ 2 | 01-structure | falso negativo |
| 03 | Buffer truncado | 01-structure | FN |
| 04 | Índice fora do limite ⇒ dependentes NOT_VERIFIED | 01-structure | FN |
| 05 | Normal map preto (P0), inclusive com nome enganoso | 02-textures | FN |
| 06 | Normal map plano e com relevo válidos passam | 02-textures | FP |
| 07 | Roughness 0 (alerta) e, com manifesto, falha | 02-textures, 04 | FN |
| 08 | Metallic 0 uniforme em dielétrico passa | 02-textures | FP |
| 09 | Base color uniforme intencional passa | 02-textures | FP |
| 10 | Imagens com pixels idênticos | 02-textures | FN |
| 11 | Textura ausente | 02-textures | FN |
| 12 | Normal geométrica nula | 03-geometry | FN |
| 13 | Tangente inválida | 03-geometry | FN |
| 14 | Triângulo degenerado | 03-geometry | FN |
| 15 | UV ausente com textura (falha) / sem textura (não exigida) | 03-geometry | FN + FP |
| 16 | Costuras UV e arestas duras legítimas não alertam | 03-geometry | FP |
| 17 | Material PBR correto aprovado | 04-materials-license | FP |
| 18 | Modelo estático sem animação não é falha | 04 | FP |
| 19 | Animação inválida reprova; válida passa | 04 | FN + FP |
| 20 | Acima do orçamento (WARN/FAIL conforme perfil); triângulos reais | 04 | FN |
| 21 | SOMENTE_ESTUDO bloqueia no comercial; ressalva no desenvolvimento | 04 | FN + FP |
| 22 | Recurso comercial autorizado passa; não catalogado bloqueia | 04 | FP + FN |
| 23 | Extensão obrigatória não suportada (P0); extensão suportada não alerta | 01-structure | FN + FP |
| 24 | Modelo sem geometria | 01-structure | FN |
| 25 | Montagem incompleta / componente inexistente; completo passa e colisão fica NOT_VERIFIED | 04 | FN + FP |

## Testes adicionais

- NaN em POSITION, JSON corrompido, referência a material inexistente.
- Mesma imagem como cor e normal map (conflito de papel, P0); PNG corrompido; AO preta × branca; alfa desnecessário
  nunca é falha; KTX2 sem decodificador ⇒ NOT_VERIFIED.
- Esfera facetada ⇒ `SHADING_FRAGMENTATION`; a mesma esfera suave passa; 12 cubos com arestas de 90° não são
  fragmentação; vértices idênticos duplicados; escala de 2 km.
- Cor divergente do manifesto (cenário da alavanca branca); sem manifesto nada é julgado pelo nome; material
  exigido ausente.
- CLI ponta a ponta: códigos 0/1/2/3, modo estrito, `--out-dir` (JSON, CSV, matriz, HTML sem recurso externo e com
  miniatura embutida), `compare` reconhecendo problema resolvido.
- Paridade pixel a pixel do decodificador PNG interno com o sharp.

## Defeitos encontrados pelos próprios testes (corrigidos no validador)

1. Uma única imagem ligada a dois papéis incompatíveis não era detectada (só pares duplicados) — corrigido.
2. O orçamento de triângulos lia uma chave inexistente e sempre via 0 (falso negativo) — corrigido e coberto pelo 20b.
3. O relatório HTML não mostrava o identificador da verificação — adicionado para rastreabilidade.
4. O cache de módulos opcionais ignorava caminhos alternativos — chave passou a incluir os candidatos.
5. Lacunas apenas informativas (convenção do normal map, métricas de runtime) rebaixavam a categoria inteira para
   N/V na tabela comparativa — agora só lacunas que exigem ação afetam o estado da categoria (teste 01).

Nenhuma tolerância foi alterada para fazer um teste passar.
