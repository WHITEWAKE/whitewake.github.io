# WHITEWAKE — Character Collection Integration Guide (`V2.2` / `LAB-01`)

## 1. Visão Geral e Isolamento Modular

A experiência **WHITEWAKE — Character Collection** (`LAB-01`, baseada na `V1.0.0 GOLD MASTER` congelada na tag local `whitewake-character-collection-v1.0-gold`) foi integrada nativamente ao portal oficial na versão **`V2.2.0`** sem `iframe`, mantendo isolamento completo de layout, estilos e scripts em relação às páginas institucionais:

- **Rotas canônicas (`config/routes.json`):**
  - PT-BR: `/character-collection/` -> `dist/character-collection/index.html`
  - EN: `/en/character-collection/` -> `dist/en/character-collection/index.html`
  - RU: `/ru/character-collection/` -> `dist/ru/character-collection/index.html`
- **Layout exclusivo:** [`src/layouts/CharacterCollectionLayout.astro`](../../src/layouts/CharacterCollectionLayout.astro) reutiliza apenas as fontes auto-hospedadas (`src/styles/fonts.css`, licença `SIL OFL-1.1`), favicons e estrutura SEO (`canonical`, `hreflang` recíproco com `x-default`, Open Graph, Twitter Card e JSON-LD `CollectionPage` + entidade ficcional `Thing`).
- **Namespace isolado:** Todas as folhas em [`src/styles/features/character-collection/`](../../src/styles/features/character-collection/) utilizam prefixo `.cc-*` e tokens `--cc-*`, garantindo `0` colisão com o tema global `index.css` / `tokens.css` e `0` requisições de ativos da Character Collection na Homepage, Perfis, Media Center ou Archive.
- **Estado compartilhado controlado:** [`src/lib/character-collection/engine/preferences.ts`](../../src/lib/character-collection/engine/preferences.ts) sincroniza o preset visual (`cinematic` / `balanced` / `reduced`) com `ww_experience_mode` sem colidir com demais chaves `localStorage` do portal, e respeita automaticamente `prefers-reduced-motion: reduce`.

## 2. Fonte Única de Dados Canônicos

- [`src/data/character-collection/sydney-smoke.ts`](../../src/data/character-collection/sydney-smoke.ts) importa `getCharacterById('sydney-smoke')` de [`src/data/characters.ts`](../../src/data/characters.ts) e `getGalleryItems()` de [`src/data/gallery.ts`](../../src/data/gallery.ts), garantindo paridade absoluta em PT-BR, EN e RU (`21 anos`, `1,59 m`, `61 kg`, espécie `Elyren`, orelhas compactas sem chifres, `Fumaça branca`).
- As flags futuras `layered2DReady` e `live2DReady` permanecem `false`, preservando o contrato extensível [`CharacterCollectionEntry`](../../src/lib/character-collection/contracts/character.ts) para personagens e rigs futuros.

## 3. Política Editorial e Controle de Ativos (`ART-03` Gate)

O registro [`config/character-collection-editorial-register.json`](../../config/character-collection-editorial-register.json) controla estritamente quais ativos produzidos no `LAB-01` estão autorizados para distribuição pública:

- **Aprovados e publicados (`31` arquivos WebP em `public/assets/character-collection/sydney-smoke/`):**
  - `art01-ceremonial-{260w,500w,800w,1200w}.webp` (sprite transparente oficial do traje cerimonial).
  - `art04-manifestation-{260w,500w,800w,1200w}.webp` (sprite limpo calibrado para manifestação em `handOrigin: { x: 0.1827, y: 0.2223 }`).
  - `art02-{neutral,calm,guarded,sharp-gaze,soft-smile}-{240w,640w,1024w}.webp` (5 expressões faciais transparentes).
  - `white-smoke-{hand,rear,foreground,wisp-01..05}.webp` (8 texturas da composição em camadas `z20`/`z40`/`z50`/`z60`).
- **Retidos internamente (`LOCAL_RC02_REVIEW_CANDIDATE`):** Os sprites conceituais alternativos `ART-03.01`, `ART-03.02` e `ART-03.03` **não** existem no repositório público nem em `dist/`, bloqueados pelos testes em [`tests/unit/character-collection.test.mjs`](../../tests/unit/character-collection.test.mjs) e [`scripts/check-private-content.mjs`](../../scripts/check-private-content.mjs). No módulo Wardrobe, os trajes alternativos permanecem navegáveis como entradas `official-illustration` apontando para as artes já públicas `/assets/images/img-{07,10,12,06}.webp`.

## 4. Contrato de Atualização a partir do `LAB-01` (`CHARACTER_COLLECTION`)

1. Evoluir e aprovar novas coleções, personagens ou rigs no workspace independente `CHARACTER_COLLECTION`.
2. Atualizar o pacote de integração GOLD verificando manifestos `SHA-256` e `EDITORIAL_APPROVAL_REGISTER.json`.
3. Importar apenas ativos com aprovação explícita para `public/assets/character-collection/<slug>/`.
4. Atualizar entradas em `src/data/character-collection/` mantendo vínculo com `src/data/characters.ts` e `src/data/gallery.ts`.
5. Executar a suíte completa antes de qualquer publicação: `npm run check`, `npm run test`, `npm run build`, `npm run verify`, `npm run test:e2e`, `npm audit` e `npm audit --omit=dev`.

## 5. Rollback Seguro (Sem `git push --force`)

Para reverter em caso de regressão crítica após publicação em `main`:

1. Em worktree isolada de `main`, restaurar o estado íntegro da tag anterior (`whitewake-v2.1.2`): `git checkout whitewake-v2.1.2 -- .` preservando `.github/workflows/indexnow.yml`, `.nojekyll`, `README.md` e a rota editorial musical.
2. Registrar commit normal de reversão e executar `git push origin main` (sem `--force`), validando em seguida as 30 rotas anteriores e a preservação da experiência musical.

