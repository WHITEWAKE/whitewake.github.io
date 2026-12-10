# WHITEWAKE — Official Website

Portal institucional oficial de **WHITEWAKE** (`https://whitewake.github.io/`), desenvolvido em **Astro (`7.4.14`) + TypeScript** com geração estática (SSG) e suporte integral a três idiomas: **Português (Brasil)**, **Inglês** e **Russo**.

## Arquitetura Atual

- **Stack:** Astro `7.4.14` (SSG), TypeScript (`astro/tsconfigs/strict`), Vite `cssMinify: false` (preservação do parallax nativo `animation-timeline: scroll()`), fontes auto-hospedadas (`Cormorant Garamond` e `Inter`, licença SIL OFL-1.1).
- **Idiomas e Rotas:** `pt-BR` (`/`), `en` (`/en/`), `ru` (`/ru/`), totalizando `33` rotas HTML institucionais (`30` URLs canônicas indexáveis incluindo `/imprensa.html`, `/en/media-center.html`, `/ru/media-center.html` e a experiência nativa `/character-collection/`, `/en/character-collection/`, `/ru/character-collection/`, além de `3` páginas `404` com `noindex, follow`) e `sitemap.xml` gerado deterministicamente com reciprocidade `hreflang` e `x-default`.
- **Estrutura de Código-Fonte (`source/v2.2`):**
  - `src/pages/` — entrypoints estáticos localizados (`pt-BR`, `en`, `ru`), incluindo o **Official Press & Media Center** (`imprensa.astro`, `en/media-center.astro`, `ru/media-center.astro`) e o módulo **Character Collection** (`{,en/,ru/}character-collection/index.astro`).
  - `src/components/` — componentes modulares (`HomePortal`, `AsterraPortal`, `CharacterShowcase`, `CharacterProfilePortal`, `VolumesPortal`, `ReleasesPortal`, `GalleryPortal`, `ArchivePortal`, `media/MediaCenterPortal`, `character-collection/CharacterCollectionApp`).
  - `src/data/` — fontes tipadas (`characters.ts`, `volumes.ts`, `gallery.ts`, `releases.ts`, `narrativeArchive.ts`, `asterraCartography.ts`, `media/`, `character-collection/`).
  - `src/lib/` — contratos reutilizáveis (`contracts/character.ts`, `design-system/tokens.ts`, `archive/storage.ts`, `narrative-archive-3d/`, `localization/`, `seo/`, `site/`, `character-collection/`).
  - `src/scripts/` — módulos cliente (`core/`, `experience/`, `features/`, `character-collection/`) com carregamento isolado por rota.
  - `src/styles/` — folhas modulares (`tokens.css`, `base.css`, `typography.css`, `layout.css`, `components.css`, `navigation.css`, `sections/`, `experience/`, `features/character-collection/`, `motion.css`, `fonts.css`).
  - `public/` — ativos estáticos oficiais, **downloads públicos v1.0 de imprensa (`public/media/`)**, **ativos aprovados da Character Collection (`public/assets/character-collection/`)**, fontes, verificações SEO e `sitemap.xml`.
  - `config/` — metadados de plataforma (`platform.json`), registro centralizado de rotas (`routes.json`), registro editorial da Character Collection (`character-collection-editorial-register.json`) e baseline independente de URLs públicas (`public-url-baseline.json`).
  - `scripts/` — automação de sitemap, validação de build, auditoria de conteúdo privado, recuperação cross-machine e release guard.
  - `tests/` — suíte versionada (`unit/`, `integration/`, `e2e/`, `fixtures/`).
  - `docs/architecture/` — documentação arquitetural e contratos de expansão.

## Instalação e Desenvolvimento Local

Requisitos: **Node.js >= 22** (homologado em Node `v24.19.0`) e **npm**.

```powershell
npm ci
npm run dev
```

## Compilação, Testes e Verificação

```powershell
# Verificação de tipos (Astro + TypeScript)
npm run check

# Testes unitários e de integração (sem dependência de ativos musicais privados)
npm run test

# Build estático institucional (33 rotas HTML institucionais)
npm run build

# Validação completa de rotas, ativos, sitemap determinístico e conteúdo privado
npm run verify

# Testes funcionais e responsivos (Playwright)
npm run test:e2e
```

## Estratégia de Branches e Publicação (Opção A)

- **Branch de código-fonte oficial:** `source/v2.2` (sucessora de `source/v2.1.2`, `source/v2.1.1` e `source/v2.1`).
- **Branch de produção (GitHub Pages):** `main` (`Deploy from a branch → main → /`).
- **Character Collection (`v1.0.0` GOLD integrada):** Experiência interativa nativa em tela cheia sob `/character-collection/`, `/en/character-collection/` e `/ru/character-collection/`, respeitando o portão editorial que mantém candidatos `ART-03` retidos internamente, documentada em [docs/architecture/CHARACTER_COLLECTION_INTEGRATION.md](docs/architecture/CHARACTER_COLLECTION_INTEGRATION.md).
- **Media Center (`v1.0`):** Sincronizado do workspace independente `PRESS_MEDIA_KIT` apenas para artefatos classificados como `PUBLIC_DISTRIBUTION` (`node scripts/sync-media-kit-public.mjs`), documentado em [docs/architecture/MEDIA_CENTER_INTEGRATION.md](docs/architecture/MEDIA_CENTER_INTEGRATION.md).
- Os comandos de compilação (`npm run build`) **nunca** realizam `push` automático.
- A preparação de release utiliza `scripts/prepare-release.mjs` (`--dry-run` por padrão) e exige o **Release Guard** (`scripts/release-guard.mjs`) antes de qualquer atualização em `main`.

## Preservação de URLs Editoriais e Recuperação em Outro Computador

O portal possui uma experiência musical editorial publicada cuja URL permanente é referenciada em QR Codes impressos.

- **Regra absoluta:** Nenhuma publicação em produção pode remover, renomear ou invalidar rotas editoriais já publicadas, nem remover seus recursos dependentes (HTML, manifesto, áudio, capa, CSS, JS e fontes).
- Em um novo computador sem acesso ao workspace privado original:
  1. Clonar `https://github.com/WHITEWAKE/whitewake.github.io.git` na branch de código-fonte oficial e buscar `origin/main` e as tags (`git fetch origin --tags`).
  2. Recuperar o bundle autorizado diretamente da árvore pública publicada em `origin/main` para diretório local ignorado pelo Git (`.local/recovered-music-bundle`):
     ```powershell
     node scripts/recover-music-bundle.mjs
     ```
  3. Compilar definindo `WHITEWAKE_MUSIC_BUNDLE_DIR=.local/recovered-music-bundle` (ou executar `npm run release:prepare -- --dry-run`), validando com `npm run verify:release`.

Para detalhes operacionais, consulte [WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md](WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md), [docs/architecture/RELEASE_PROCESS.md](docs/architecture/RELEASE_PROCESS.md) e [docs/architecture/EDITORIAL_URL_PRESERVATION.md](docs/architecture/EDITORIAL_URL_PRESERVATION.md).

## Rollback Seguro

O histórico e as tags anotadas (`whitewake-v2.0`, `whitewake-v2.1`, `whitewake-v2.1.1`, `whitewake-v2.1.2`, `whitewake-v2.2`) permitem reversão integral **sem `git push --force`**: em um clone ou worktree isolada de `main`, restaure a árvore da tag anterior via novo commit de reversão preservando `.github/workflows/` e `README.md` e realize push normal.

---

© 2026 WHITEWAKE. Todos os direitos reservados. Os materiais literários, musicais e visuais originais não são disponibilizados sob licença aberta.
