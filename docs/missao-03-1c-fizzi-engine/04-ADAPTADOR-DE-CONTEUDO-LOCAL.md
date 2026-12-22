# 04 — Adaptador de Conteúdo Local (Substituição Controlada de Dependência Remota)

## 1. Problema Identificado na Base Original

No clone original `prismicio-community/course-fizzi-next`:
- `src/app/page.tsx` e `src/app/[uid]/page.tsx` chamavam diretamente `createClient().getByUID("page", ...)` contra o repositório remoto `fizzi` (`slicemachine.config.json`).
- Os arquivos `slices/*/mocks.json` continham textos placeholder gerados pelo Slice Machine (*"Enough"*, *"deeply"*, *"Flight"*).
- `cans_image` apontava para CDN remota (`images.prismic.io`) e `layout.tsx` montava `<PrismicPreview>` incondicionalmente (injetando script remoto `static.cdn.prismic.io`).

## 2. Estratégia Implementada em `src/lib/contentAdapter.ts`

1. **Padrão Local-First (`resolveContentSourceMode()`)**:
   - Por padrão (`USE_PRISMIC_REMOTE !== "1"`), a aplicação resolve `FIZZI_HOME_DOCUMENT` localmente a partir de `src/data/fizziLocalContent.ts` e `src/data/fizziHomeSlices.ts`, sem nenhuma chamada externa de rede.
   - O documento local replica fielmente o schema `Content.PageDocument` (`customtypes/page/index.json`) com os textos reais públicos observados no endpoint público de leitura `https://fizzi.cdn.prismic.io/api/v2` (`uid: "home"`, `Live Gutsy`, `Soda Perfected`, `3-5g sugar. 9g fiber. 5 delicious flavors.`, `Try all five flavors`, `Dive into better health`, `Choose Your Flavor`, `12 cans - $35.99`, `Gut-Friendly Goodness`, `Light Calories, Big Flavor`, `Naturally Refreshing`).
2. **Suporte Opcional Preservado para Prismic (`USE_PRISMIC_REMOTE=1`)**:
   - Quando `USE_PRISMIC_REMOTE=1` é explicitamente configurado, `getPageDocument(uid)` consulta `createClient().getByUID("page", uid)` com fallback automático para `LOCAL_PAGE_REGISTRY` em caso de indisponibilidade de rede.
   - Em `src/app/layout.tsx`, `<PrismicPreview>` só é montado quando `USE_PRISMIC_REMOTE === "1"`, garantindo 0 erros de rede/console offline.
3. **Imagem Mobile Local e Compatibilidade Imgix**:
   - A imagem `all-cans-bunched.png` (`2.091.717` bytes) foi salva localmente em `public/images/all-cans-bunched.png`.
   - Em `src/slices/Hero/index.tsx`, URLs locais iniciadas com `/` renderizam via `next/image` (`<Image>`), evitando `TypeError: Invalid URL` gerado pelo `imgix-url-builder` dentro de `PrismicNextImage` durante `next build`.
4. **Classificação de Origem**: `ORIGINAL_FIZZI_COM_ADAPTADOR_LOCAL` (código/layout originais Apache-2.0 da Prismic com conteúdo oficial reproduzido em adaptador local).
