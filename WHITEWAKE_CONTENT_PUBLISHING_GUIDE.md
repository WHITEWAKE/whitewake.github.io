# WHITEWAKE V2.2 — Guia de Publicação Editorial e Evolução do Portal

Este guia documenta o fluxo estruturado **data-driven** do portal WHITEWAKE (consolidado na versão `2.1.1`, expandido com o **Official Press & Media Center v1.0** na `2.1.2` e integrado ao módulo nativo **Character Collection** na `2.2.0`). Os conteúdos públicos residem em fontes TypeScript centralizadas em [`src/data/`](src/data/), [`src/i18n/`](src/i18n/) e [`config/`](config/), alimentando automaticamente rotas localizadas, componentes, metadados SEO (`canonical`, `hreflang`, JSON-LD) e `sitemap.xml` determinístico.

---

## 1. Regras Obrigatórias de Segurança Editorial

> [!CAUTION]
> **Nenhum conteúdo embargado, spoiler, rascunho privado, credencial ou rota editorial reservada deve ser commitado em branches públicas do repositório.** Todo arquivo enviado ao GitHub pode ser inspecionado publicamente.

- Utilize `status: 'published'` (ou `'public'` / `'unlocked'`) exclusivamente para registros autorizados pelo autor.
- Registros em `status: 'draft'` ou `'withheld'` são filtrados em runtime/build por `getPublishedCharacters()`, `getPublicVolumes()`, `getPublishedReleases()` e `getPublishedArchiveBooks()`, e também verificados pela suíte de testes e por [`scripts/check-private-content.mjs`](scripts/check-private-content.mjs).
- Nunca divulgue identificadores de rotas editoriais ocultas (`/r/...`) nem letras ou arquivos de revisão privados em código-fonte, documentação ou commits públicos.

---

## 2. Como Adicionar Cada Tipo de Conteúdo

### 2.1 Novo Artigo, Comunicado ou Dossiê Externo (Medium / Notion)
Editar [`src/data/releases.ts`](src/data/releases.ts) adicionando uma entrada em `RELEASES`:
- Campos principais: `id`, `slug`, `order`, `category`, `status: 'published'`, `featuredImage`, dimensões (`imageWidth`, `imageHeight`), `objectPosition`, `originalLocale`, `originalTitle` e `availableLocales`.
- Propaga automaticamente para a Home, `/lancamentos.html` (com filtros) e fichas de personagens associadas via `relatedCharacters`.

### 2.2 Nova Ilustração Oficial (Galeria + Derivações Responsivas)
1. Salvar o arquivo mestre original em `public/assets/images/img-XX.webp` sem sobrescrever originais existentes.
2. Gerar derivações WebP responsivas (`320`, `480`, `640`, `960`):
   ```powershell
   python scripts/generate-responsive-images.py
   ```
3. Cadastrar o item em `GALLERY_ITEMS` dentro de [`src/data/gallery.ts`](src/data/gallery.ts) com `width`, `height`, `objectPosition`, `aspectVariant`, `category`, `characterTag`, `moodColor` e textos em `pt-BR`, `en` e `ru`.
4. Os validadores em [`scripts/verify-sync-plan.mjs`](scripts/verify-sync-plan.mjs) derivam dinamicamente as expectativas de mestres e WebPs diretamente de `GALLERY_ITEMS`, sem contagens fixas.

### 2.3 Novo Personagem (Contrato Genérico v1.0.0)
1. Cadastrar o registro em `CHARACTERS` dentro de [`src/data/characters.ts`](src/data/characters.ts) seguindo o contrato [`CharacterEntry`](src/lib/contracts/character.ts):
   - Incluir `schemaVersion`, `id`, `slug`, `status`, `permissions`, `compactFactIds` (identificadores semânticos `CharacterFactId`), `visuals` (`heroArtworkId`, `showcaseArtworkIds`, `referenceSheetIds`, `signatureArtworkId`, `studyArtworkIds`), `seo` (`entityId`, `sameAs`, `schemaDescription`), `profileRoutes`, `dossierUrl` e `locales`.
   - Cada fato de `locales[loc].facts` deve possuir `id: CharacterFactId` estável; a ordem de exibição não define a identidade do dado.
2. Registrar as novas chaves em [`config/routes.json`](config/routes.json) e `routeMeta` em `src/i18n/{pt-BR,en,ru}.ts`.
3. Reutilizar [`CharacterProfilePortal.astro`](src/components/CharacterProfilePortal.astro) passando `characterId` e `routeKey`, e criar os entrypoints em `src/pages/`.
4. Regenerar o sitemap determinístico:
   ```powershell
   npm run sitemap:generate
   ```

### 2.4 Novo Livro ou Capítulo no Narrative Archive
- **Novo capítulo:** adicionar entrada em `chapters` no livro correspondente em [`src/data/narrativeArchive.ts`](src/data/narrativeArchive.ts).
- **Novo livro:** adicionar objeto `ArchiveBookEntry` com `id` único, `characterId`, `coverAsset`, `coverThumbSrc`, `coverSrcSet`, `coverWidth`, `coverHeight`, `editorialStatus: 'published'` e `status: 'unlocked'`.
- O componente [`ArchivePortal.astro`](src/components/ArchivePortal.astro) e [`src/scripts/features/narrative-archive.ts`](src/scripts/features/narrative-archive.ts) suportam `0`, `1` ou múltiplos livros com progresso e marcadores isolados por livro em `localStorage` (`ww_archive_state_v2`).

### 2.5 Novo Volume Literário
Atualizar [`src/data/volumes.ts`](src/data/volumes.ts) e [`VolumesPortal.astro`](src/components/VolumesPortal.astro) mantendo `status: 'public'` apenas para volumes oficialmente autorizados. Nunca divulgar capas provisórias ou datas não confirmadas.

### 2.6 Novo Idioma
1. Adicionar o idioma em [`config/routes.json`](config/routes.json) (`locales`, `localeMeta`, `routeMap`) e no tipo `Locale` em [`src/lib/localization/index.ts`](src/lib/localization/index.ts).
2. Criar o dicionário tipado em `src/i18n/<locale>.ts`, registrar em `src/i18n/index.ts` e adicionar as traduções nos arquivos de `src/data/`.
3. Criar os entrypoints em `src/pages/<locale>/` e rodar `npm run sitemap:generate`.

### 2.7 Atualização do Press & Media Center (`v1.0` em `/media/`)
1. Editar conteúdos e regenerar artefatos `PUBLIC_DISTRIBUTION` no workspace independente `PRESS_MEDIA_KIT` (`generate-public-press-documents.mjs`, `generate-v1-public-pdfs.mjs`, `build-v1-public-distribution.mjs`).
2. Sincronizar exclusivamente arquivos elegíveis para o portal e validar build:
   ```powershell
   node scripts/sync-media-kit-public.mjs
   ```
3. Materiais `INTERNAL_REVIEW` (propostas de uso e rascunhos) ou `WITHHELD` permanecem bloqueados por `sync-media-kit-public.mjs` e `check-private-content.mjs`. Consulte [docs/architecture/MEDIA_CENTER_INTEGRATION.md](docs/architecture/MEDIA_CENTER_INTEGRATION.md).

### 2.8 Atualização da Character Collection (`V2.2` / `LAB-01`)
1. Desenvolver e aprovar novos personagens, trajes transparentes ou sprites em `CHARACTER_COLLECTION` / `CHARACTER_ASSETS` antes de incorporar ao portal.
2. Confirmar aprovação explícita em [`config/character-collection-editorial-register.json`](config/character-collection-editorial-register.json). Candidatos em `LOCAL_RC02_REVIEW_CANDIDATE` (como `ART-03`) permanecem bloqueados por testes automatizados e por `check-private-content.mjs`.
3. Consultar [`docs/architecture/CHARACTER_COLLECTION_INTEGRATION.md`](docs/architecture/CHARACTER_COLLECTION_INTEGRATION.md) para o contrato completo de atualização.

---

## 3. Verificação Obrigatória e Preparação de Release

Antes de qualquer atualização pública:

```powershell
npm run check
npm run test
npm run build
npm run verify
npm run test:e2e
```

Para preparar um pacote completo de produção preservando URLs editoriais publicadas (como a experiência musical em produção):

```powershell
node scripts/prepare-release.mjs --dry-run
```

---

## 4. Branches, Versionamento e Rollback

- **Código-fonte:** `source/v2.2` (desenvolvimento em `development/v2.2`; linhas anteriores preservadas em `source/v2.1.2`, `source/v2.1.1` e `source/v2.1`).
- **Produção (GitHub Pages):** `main` (`Deploy from a branch → main → /`).
- **Metadados de versão:** [`config/platform.json`](config/platform.json), [`package.json`](package.json) e [`package-lock.json`](package-lock.json) devem permanecer sincronizados e refletidos nas tags `whitewake-v<versão>-gold` (código-fonte) e `whitewake-v<versão>` (produção).
- **Rollback sem `--force`:** restaurar o commit/tag anterior íntegro (`whitewake-v2.1.2`) em worktree isolada de `main` por meio de um novo commit de reversão preservando `.github/workflows/indexnow.yml` e `README.md`.
- Consulte [docs/architecture/RELEASE_PROCESS.md](docs/architecture/RELEASE_PROCESS.md) para o fluxo completo.
