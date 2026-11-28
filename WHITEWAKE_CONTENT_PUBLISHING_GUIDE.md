# WHITEWAKE V2.0 — Guia de Publicação Editorial e Evolução do Portal

Este guia documenta o fluxo estruturado **data-driven** do WHITEWAKE V2.0. Todos os conteúdos públicos são cadastrados em fontes TypeScript centralizadas em [`src/data/`](src/data/) e [`src/i18n/`](src/i18n/), alimentando automaticamente cartões, listagens, rotas localizadas, metadados SEO (`canonical`, `hreflang`, JSON-LD) e sitemaps sem edição manual em múltiplos templates.

---

## 1. Regras Obrigatórias de Segurança Editorial

> [!CAUTION]
> **Nenhuma publicação automática ocorre ao adicionar rascunhos, e nenhum conteúdo embargado ou spoiler deve ser armazenado em branches públicas do repositório** (incluindo `redesign/v2.0` ou `source/v2.0`), mesmo antes do build de produção. Todo arquivo enviado ao GitHub pode ser inspecionado publicamente.

- Utilize `status: 'published'` (ou `'unlocked'`) apenas para registros aprovados e liberados publicamente pelo autor.
- Registros em `status: 'draft'`, `'scheduled'` ou `'archived'` são filtrados pelas funções `getPublishedCharacters()`, `getPublishedReleases()` e `getPublishedArchiveBooks()` e **não entram no HTML público gerado em `dist/`** — ainda assim, nunca armazene segredos narrativos no código-fonte de branches públicas.

---

## 2. Como Adicionar Cada Tipo de Conteúdo

### 2.1 Novo Artigo, Comunicado ou Dossiê Externo (Medium / Notion)
Editar [`src/data/releases.ts`](src/data/releases.ts) adicionando um objeto ao array `RELEASES`:
- Campos principais: `id`, `slug`, `order` (ordenação crescente na página de Lançamentos e destaque na Home), `category` (`'comunicados-oficiais' | 'novos-personagens' | 'dossies' | 'historias-individuais' | 'ilustracoes-oficiais' | 'atualizacoes-enciclopedia' | 'novidades-volumes' | 'conteudos-asterra' | 'projetos-especiais'`), `status: 'published'`, `featuredImage` + dimensões (`imageWidth`, `imageHeight`) + `objectPosition`.
- **Regra bilíngue do Medium:** Preencher `originalLocale` (`'pt-BR'` ou `'en'`), `originalTitle` e `availableLocales`. O componente [`ReleaseCard.astro`](src/components/ReleaseCard.astro) exibirá automaticamente o título traduzido como principal, uma linha secundária com o título original quando `originalLocale !== locale`, e o idioma real da publicação no canal oficial (sem nunca sugerir artigos em russo no Medium caso não existam).
- **Propagação automática:** Alimenta o spotlight da Home (`getFeaturedReleaseForLocale`), a seção *Leituras e atualizações oficiais* da Home (`slice(0, 3)`), a página `/lancamentos.html` (com filtros nas 3 línguas) e a seção *Leituras oficiais associadas* no perfil do personagem quando `relatedCharacters` inclui o ID do personagem.

### 2.2 Nova Ilustração Oficial (Galeria + Derivações Responsivas)
1. Salvar o arquivo mestre original sem recortes destrutivos em `public/assets/images/img-XX.webp` (ex.: `img-14.webp`). **Nunca** sobrescrever originais existentes.
2. Executar o script de geração não destrutiva para produzir as derivações WebP (`320 px`, `480 px`, `640 px`, `960 px` — sem ampliar imagens menores):
   ```powershell
   python scripts/generate-responsive-images.py
   ```
3. Cadastrar o novo item em `GALLERY_ITEMS` dentro de [`src/data/gallery.ts`](src/data/gallery.ts) com `width` e `height` reais, `objectPosition`, `category` (`'key-art' | 'character-studies' | 'atmosphere-interiors'`), `characterTag` e textos `title`, `caption`, `alt` em `pt-BR`, `en` e `ru`.
4. **Propagação automática:** A nova obra passa a integrar a grade filtrável de `/galeria.html` (`/en/gallery.html`, `/ru/gallery.html`), recebe `srcset`/`sizes` responsivos automáticos e abre em resolução original intacta no lightbox `<dialog id="art-dialog">`.

### 2.3 Novo Personagem e Perfil Dedicado
1. Cadastrar a ficha do personagem em `CHARACTERS` dentro de [`src/data/characters.ts`](src/data/characters.ts) (`id`, `slug`, `status: 'published'`, retrato e dimensões, `dossierUrl`, `profileRoutes` nos 3 idiomas e `locales` em `pt-BR`, `en`, `ru`).
2. Adicionar as novas chaves de rota ao `ROUTE_MAP` em [`src/lib/localization/index.ts`](src/lib/localization/index.ts) e aos dicionários `routeMeta` em `src/i18n/pt-BR.ts`, `en.ts` e `ru.ts`.
3. Criar componente dedicado (ou parametrizado a partir do padrão de [`SydneyProfilePortal.astro`](src/components/SydneyProfilePortal.astro)) e as 3 páginas finas em `src/pages/{slug}.astro`, `src/pages/en/{slug}.astro` e `src/pages/ru/{slug}.astro`.
4. Adicionar as 3 URLs canônicas em [`public/sitemap.xml`](public/sitemap.xml) com links `hreflang` recíprocos (`pt-BR`, `en`, `ru`, `x-default`).
5. **Propagação automática:** O seletor em [`CharacterShowcase.astro`](src/components/CharacterShowcase.astro) (na Home e em `/personagens.html`) passa automaticamente a exibir a barra de seleção entre personagens quando `getPublishedCharacters().length > 1`.

### 2.4 Novo Livro ou Novo Capítulo no Narrative Archive
- **Novo capítulo em livro existente:** Adicionar uma entrada em `chapters` dentro de [`src/data/narrativeArchive.ts`](src/data/narrativeArchive.ts) com `id`, `code` romano e blocos `pt-BR`, `en`, `ru` (`title`, `summary`, `paragraphs`, `canonicalRef`). O leitor 2D em [`ArchivePortal.astro`](src/components/ArchivePortal.astro) e [`portal.ts`](src/scripts/portal.ts) cria automaticamente o botão no sumário lateral, o artigo HTML e atualiza o contador `1 / N` sem tocar em templates.
- **Novo livro:** Adicionar um objeto `ArchiveBookEntry` em `NARRATIVE_ARCHIVE_BOOKS` seguindo o contrato de [`src/lib/narrative-archive-3d/contracts.ts`](src/lib/narrative-archive-3d/contracts.ts). Se ainda não houver modelo `.glb` oficial, manter `threeD.availability: 'pending-author-asset'` e `modelPath: null`. Para múltiplos livros publicados, estender o seletor de livros em `ArchivePortal.astro` consumindo `getPublishedArchiveBooks()`.

### 2.5 Novo Volume Literário
Atualizar os dicionários `volumesPage` e `homeSections.volumeOne` em [`src/i18n/pt-BR.ts`](src/i18n/pt-BR.ts), [`en.ts`](src/i18n/en.ts) e [`ru.ts`](src/i18n/ru.ts) (ou converter para array tipado caso passem a existir Volume I e Volume II publicados em [`VolumesPortal.astro`](src/components/VolumesPortal.astro)). Nunca divulgar capas provisórias como definitivas nem antecipar datas não confirmadas oficialmente.

### 2.6 Nova Tradução ou Novo Idioma Completo
1. Incluir o novo código de idioma em `Locale`, `LOCALES`, `LOCALE_META` e `ROUTE_MAP` em [`src/lib/localization/index.ts`](src/lib/localization/index.ts).
2. Criar o dicionário completo tipado (`SiteDictionary`) em `src/i18n/<novo-locale>.ts` e registrá-lo em [`src/i18n/index.ts`](src/i18n/index.ts). O compilador TypeScript (`npm run check`) impedirá o build caso falte qualquer chave de UI ou metadata.
3. Adicionar as traduções nos arrays em `src/data/characters.ts`, `src/data/releases.ts`, `src/data/gallery.ts` e `src/data/narrativeArchive.ts`.
4. Criar os entrypoints finos em `src/pages/<novo-locale>/` (lembrando `src/pages/<locale>/index/index.astro` por conta de `build.format: 'file'`) e atualizar [`public/sitemap.xml`](public/sitemap.xml).

---

## 3. Verificação Obrigatória Antes de Qualquer Sincronização

Após qualquer adição ou revisão editorial:
```powershell
npm run check
npm run build
node scripts/verify-sync-plan.mjs
```
Somente se `astro check` reportar `0 errors` e `verify-sync-plan.mjs` aprovar todas as rotas, arquivos de verificação, `sitemap.xml` e ausência de arquivos de desenvolvimento em `dist/`, o pacote estará apto para revisão de publicação pelo autor.

