# Separação preliminar das 53 vulnerabilidades (npm-audit.json da M-03.1C x package-lock.json)
Método: um pacote é 'somente desenvolvimento' quando TODOS os seus nós no lockfile têm dev=true;
caso contrário entra na cadeia de execução (runtime). Análise offline, sem npm audit novo; não é auditoria de segurança.

Totais do relatório: {'info': 0, 'low': 4, 'moderate': 22, 'high': 23, 'critical': 4, 'total': 53}

## runtime: 9 pacotes {'moderate': 4, 'critical': 2, 'high': 3}
- critical: cross-spawn, next (direta)
- high: nanoid, postcss (direta), source-map-js
- moderate: @babel/runtime, @react-three/drei (direta), fflate, uuid

## somente-dev: 44 pacotes {'high': 20, 'moderate': 18, 'low': 4, 'critical': 2}
- critical: proxy-addr, shell-quote
- high: @next/eslint-plugin-next, @typescript-eslint/parser, @typescript-eslint/typescript-estree, body-parser, brace-expansion, browserslist, defu, dset, eslint-config-next (direta), express, flatted, glob, h3, http-proxy-middleware, joi, js-yaml, lodash, minimatch, path-to-regexp, picomatch
- moderate: @prismicio/api-renderer, @prismicio/mocks, @prismicio/types-internal, @slicemachine/adapter-next (direta), @slicemachine/manager, ajv, eslint (direta), file-entry-cache, file-type, flat-cache, follow-redirects, micromatch, postcss-selector-parser, qs, rimraf, semver, start-slicemachine, yaml
- low: cookie, send, serve-static, slice-machine-ui (direta)
