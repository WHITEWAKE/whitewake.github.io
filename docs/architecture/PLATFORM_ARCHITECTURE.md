# WHITEWAKE — Platform Architecture (`v2.2.0`)

## 1. Visão Geral

O portal oficial **WHITEWAKE** (`https://whitewake.github.io/`) opera como uma aplicação estática (**SSG**) construída com **Astro `7.4.14`** e **TypeScript**, publicada no GitHub Pages segundo a estratégia **Opção A** (separação integral entre branch de código-fonte e branch estática `main`).

## 2. Camadas da Plataforma

| Camada | Diretórios / Arquivos | Responsabilidade |
| :--- | :--- | :--- |
| **Configuração & Registro** | `config/platform.json`, `config/routes.json`, `config/public-url-baseline.json`, `config/character-collection-editorial-register.json` | Versão da plataforma, mapa oficial de rotas/idiomas, portão editorial da Character Collection e baseline independente de URLs públicas |
| **Dados Editoriais Tipados** | `src/data/*.ts`, `src/data/character-collection/*`, `src/i18n/{pt-BR,en,ru}.ts` | Fontes únicas para personagens, volumes, galeria, lançamentos, cartografia, arquivo narrativo e Character Collection |
| **Contratos & Domínio** | `src/lib/contracts/`, `src/lib/design-system/`, `src/lib/archive/`, `src/lib/seo/`, `src/lib/site/`, `src/lib/narrative-archive-3d/`, `src/lib/character-collection/` | Tipos compartilhados, tokens visuais, estado persistente v2, motor ambiental/manifestação, dados estruturados Schema.org e registro centralizado |
| **Apresentação (Astro)** | `src/layouts/{BaseLayout,CharacterCollectionLayout}.astro`, `src/components/*.astro`, `src/components/character-collection/`, `src/pages/**` | Renderização HTML semântica, SEO (`canonical`, `hreflang`, `x-default`, JSON-LD), layout exclusivo fullscreen da Character Collection e fontes auto-hospedadas |
| **Scripts Modulares & Carregamento por Rota** | `src/scripts/core/*`, `src/scripts/experience/*`, `src/scripts/features/*`, `src/scripts/character-collection/*` | Núcleo compartilhado no layout base + carregamento estritamente isolado por rota (`character-collection`, `media-center`, `gallery`, `narrative-archive`, `release-filters`) |
| **Estilos Modulares & Tokens** | `src/styles/{tokens,base,typography,layout,components,navigation,responsive,motion,fonts}.css`, `src/styles/sections/*`, `src/styles/experience/*`, `src/styles/features/character-collection/*` | Separação progressiva preservando ordem de cascata, `cssMinify: false`, namespace `.cc-*` / `--cc-*` isolado e `animation-timeline: scroll()` |
| **Experiência Musical Isolada** | `src/music/*`, integração condicional em `astro.config.mjs` | Motor isolado que **nunca** é empacotado nas rotas institucionais e só injeta a rota editorial quando `WHITEWAKE_MUSIC_BUNDLE_DIR` é fornecido |
| **Qualidade & Automação** | `scripts/*`, `tests/{unit,integration,e2e,fixtures}/`, `.github/workflows/ci.yml` | Sitemap determinístico, auditoria de conteúdo privado, release guard, testes unitários/integração/E2E e CI |

## 3. Fundação de Design System Compartilhado

Os tokens visuais efetivamente utilizados pelo portal estão centralizados em [`src/styles/tokens.css`](../../src/styles/tokens.css) e exportados tipadamente em [`src/lib/design-system/tokens.ts`](../../src/lib/design-system/tokens.ts):

- **Cores:** `#080809` (`void`), `#121215` (`obsidian`), `#1A1A1E` (`surface`), `#010101` (`header`), `#F5F3EF` (`ivory`), `#B8B8C0` (`silver`), `#BFA06A` / `#D4B782` (`gold`).
- **Tipografia:** `Cormorant Garamond` (display/editorial) e `Inter` (UI/corpo), auto-hospedadas em WOFF2 sob licença `SIL OFL-1.1`.
- **Espaçamento & Ritmo:** container `min(1240px, calc(100% - 2.5rem))`, cabeçalho `78px`, seções fluidas `clamp(3.25rem, 6.5vw, 6rem)`.
- **Movimento & Intensidades:** `cubic-bezier(0.22, 1, 0.36, 1)`, modos `cinematic`, `balanced` e `reduced` com respeito automático a `prefers-reduced-motion`.
- **Breakpoints:** `320px`, `520px`, `800px`, `1024px`, `1440px`, `1920px`.

## 4. Internacionalização, SEO e IndexNow

- Todos os endereços indexáveis possuem relações recíprocas `pt-BR`, `en`, `ru` e `x-default` (`pt-BR`) tanto nas tags `<link rel="alternate">` quanto em `public/sitemap.xml`.
- Páginas `404` recebem `noindex, follow` e ficam fora do sitemap.
- Experiências editoriais ocultas recebem `noindex,nofollow,noarchive,nosnippet,noimageindex`, `referrer="no-referrer"`, ficam fora do sitemap e fora da navegação institucional.
- O workflow `.github/workflows/indexnow.yml` submete à API do IndexNow apenas URLs elegíveis presentes em `sitemap.xml` alteradas entre deploys de `main`.
