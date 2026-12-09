# WHITEWAKE — Media Center Integration Architecture (`v2.1.2`)

Este documento descreve a arquitetura da integração nativa do módulo **WHITEWAKE — Official Press & Media Kit (`v1.0`)** à plataforma oficial **`WHITEWAKE V2.1.2`** (`https://whitewake.github.io/`), mantendo integralmente o caráter independente do workspace `PRESS_MEDIA_KIT`.

---

## 1. Princípio de Independência e Separação

- O projeto gerador e editorial permanece independente em `PRESS_MEDIA_KIT/` com seu próprio repositório Git local, templates, fontes JSON, geradores PDF e backups históricos da Phase 01.
- O portal oficial **não** importa um segundo runtime Astro, **não** utiliza `<iframe>` e **não** carrega scripts ou pacotes pesados na homepage nem nas demais rotas de leitura.
- Apenas materiais classificados explicitamente como **`PUBLIC_DISTRIBUTION`** são sincronizados para `public/media/` por meio de [`scripts/sync-media-kit-public.mjs`](../../scripts/sync-media-kit-public.mjs).

---

## 2. Classificação Editorial Aplicada

| Classificação | Onde Vive | Destino na Produção V2.1.2 |
| :--- | :--- | :--- |
| **`PUBLIC_DISTRIBUTION`** | PDFs digitais V1.0 (`< 4 MB`), comunicados `PR-01..PR-05` + boilerplates, logotipos proporcionais + previews, QR Codes institucionais (`https://whitewake.github.io/`), peças sociais v1.0 e 5 ZIPs compactos (`< 12 MB`) | Publicado em `/media/` e indexado nas rotas localizadas do Media Center |
| **`PUBLIC_VIEW_ONLY`** | 13 ilustrações oficiais da galeria, retrato de Sydney Smoke, panorama de Asterra e capa frontal do Volume I | Exibido no Media Center reutilizando miniaturas responsivas existentes `/assets/images/responsive/` e Lightbox, sem duplicação de arquivos mestres e com aviso `© WHITEWAKE` |
| **`INTERNAL_REVIEW`** | Propostas internas de licenciamento (`USAGE_GUIDELINES_PROPOSAL`), pendências autorais (`AUTHOR_PENDING_DECISIONS.md`), benchmarks, PDFs Print pesados (`25 MB`) e relatórios de homologação | **Mantido fora de `OFFICIAL_PORTAL`** no workspace local `PRESS_MEDIA_KIT` |
| **`WITHHELD`** | Volume II (`VOL-ART-02`), capítulos reservados, notas privadas e a rota musical editorial `/r/...` | Estritamente bloqueado e verificado por auditores automáticos |

---

## 3. Rotas Oficiais, Carregamento por Rota e SEO

- **Rotas indexáveis adicionadas em [`config/routes.json`](../../config/routes.json):**
  - `pt-BR`: `/imprensa.html` (link discreto no rodapé: `Imprensa`)
  - `en`: `/en/media-center.html` (link discreto no rodapé: `Media Center`)
  - `ru`: `/ru/media-center.html` (link discreto no rodapé: `Пресс-центр`)
- **Módulos isolados:**
  - Apresentação: [`src/components/media/MediaCenterPortal.astro`](../../src/components/media/MediaCenterPortal.astro)
  - Dados e tamanhos reais via `fs.statSync`: [`src/data/media/mediaCenter.ts`](../../src/data/media/mediaCenter.ts) e [`src/data/media/pressCopy.ts`](../../src/data/media/pressCopy.ts) consumindo diretamente `CHARACTERS`, `VOLUMES`, `GALLERY_ITEMS`, `OFFICIAL_URLS` e `WHITEWAKE_DESIGN_TOKENS`.
  - CSS & JS restritos à rota: [`src/styles/features/media-center.css`](../../src/styles/features/media-center.css) e [`src/scripts/features/media-center.ts`](../../src/scripts/features/media-center.ts) — nunca carregados na Homepage ou demais páginas.
- **SEO:** Emissão de `CollectionPage` JSON-LD, `canonical`, `hreflang` recíproco (`pt-BR`, `en`, `ru`, `x-default`) e `sitemap.xml` determinístico com 27 URLs canônicas (excluindo `404.html` e a experiência musical).

---

## 4. Fluxo de Manutenção e Atualização Futura

1. Editar fontes autorizadas em `PRESS_MEDIA_KIT/content/` e gerar artefatos V1.0 (`generate-public-press-documents.mjs`, `generate-v1-public-pdfs.mjs`, `build-v1-public-distribution.mjs`).
2. Em `OFFICIAL_PORTAL`, executar:
   ```powershell
   node scripts/sync-media-kit-public.mjs
   npm run check
   npm run test
   npm run build
   npm run verify
   npm run test:e2e
   ```
3. Preparar release completa preservando a rota musical existente (`node scripts/prepare-release.mjs --dry-run` / `npm run verify:release`).

