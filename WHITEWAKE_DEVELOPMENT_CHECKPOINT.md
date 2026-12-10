# WHITEWAKE — OFFICIAL WEBSITE V2.0
## Development Checkpoint & Incremental Versioning Ledger

- **Repositório oficial:** `https://github.com/WHITEWAKE/whitewake.github.io.git`
- **Branch oficial de código-fonte (GOLD):** `source/v2.0`
- **Branch histórica de reconstrução:** `redesign/v2.0`
- **Branch de produção (GitHub Pages `/`):** `main` (`bef79d27cb6b2d2e95b10abbbb24c1200222e8f1`, tag `whitewake-v2.0`)
- **Commit de origem preservado (V1.2):** `574ea7489ebe89c09e2a5ce33a488137e8801c78` (`whitewake-v1.2-final`)
- **Status de produção:** **WHITEWAKE V2.0 OFFICIALLY RELEASED** em `https://whitewake.github.io/` (Estratégia Opção A — separação integral entre `source/v2.0` e `main`).
- **Stack verificado (GOLD / RC03.1):** Node `v24.19.0` · npm `11.17.0` · Astro `7.4.14` · Vite `8.4.1` · Sharp `0.35.6` · Zod `4.6.7` · `get-tsconfig@5.0.0-beta.6` · TypeScript `5.9.3` · `@astrojs/check 0.9.12` · `@fontsource/cormorant-garamond 5.3.0` (`OFL-1.1`) · `@fontsource/inter 5.3.0` (`OFL-1.1`)

---

## Fases Concluídas até este Checkpoint

- **FASE 00 & FASE 01:** Recuperação do código-fonte original, auditoria de arquitetura e definição da Opção A de publicação (`dist/` sincronizável futuramente sobre `main`).
- **FASE 02 & FASE 02.1:** Construção do protótipo navegável Astro + TypeScript (`9` rotas) e homologação QA com Lighthouse + capturas visuais.
- **FASE 02.2:** Engenharia corretiva e estabilização (`0 px` de overflow de `320 px` a `1920 px`, `LocaleBanner` fixo fora do fluxo, eliminação de `CLS` e gargalos pós-FCP, `7` miniaturas exclusivas em lançamentos, acessibilidade `100`).
- **FASE 03:** Reconstrução completa das **27 páginas estáticas** localizadas (`pt-BR`, `en`, `ru`), galeria inicial de 13 ilustrações com lightbox `<dialog>`, `Narrative Archive` 2D semântico, páginas `asterra`, `sydney-smoke`, `volumes` e `404`, `sitemap.xml` com `24` URLs canônicas e `scripts/verify-sync-plan.mjs`.
- **FASE 03.1:** Geração não destrutiva de `52` derivações WebP responsivas (`320 px`, `480 px`, `640 px`, `960 px` via Pillow `LANCZOS`), preservação SHA-256 integral dos `26` ativos originais, `srcset`/`sizes` em `GalleryPortal`, `HomePortal`, `SydneyProfilePortal` e `ReleaseCard`; `/galeria.html` Mobile elevado de `Performance 84 (LCP 4,4 s)` para **`Performance 97 (mediana), LCP 2,5 s, CLS 0, TBT 0 ms`** e Desktop **`100`**.

- **FASE 04 (Contratos 3D):** Contratos modulares tipados (`src/lib/narrative-archive-3d/contracts.ts`, `stateMachine.ts`, `accessibility.ts`), registro sem caminhos GLB inexistentes (`availability: 'pending-author-asset'`, `modelPath: null`), sem instalação de `three`.
- **FASE 04 (Documentação Técnica e Editorial):** Criados [`WHITEWAKE_BLENDER_WEB_INTEGRATION.md`](WHITEWAKE_BLENDER_WEB_INTEGRATION.md) e [`WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md`](WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md).
- **FASE 05 (Homologação Definitiva Pré-Produção / RC01):** Validação integral concluída em `dist/` (`npm run check` com `0` erros, `27` páginas geradas, `scripts/verify-sync-plan.mjs` aprovado, `243/243` verificações responsivas `320–1920 px` com `0` overflows, `0` links quebrados, `0` erros de console/rede, preservação byte-a-byte + SHA-256 dos `26` ativos visuais originais, e mediana Mobile `95–100` nas rotas principais / Desktop `98–100`). Marco congelado localmente na tag `whitewake-v2.0-rc01` (`d100fea`).
- **RELEASE CANDIDATE 02 (Refinamento Visual, Motion e Editorial):** Restauração do sistema de animações na GPU (`src/styles/motion.css`), individualização visual das páginas internas, purga integral de jargão técnico, agrupamento multilíngue (`editorialGroupId`), revalidação `npm run check` (`0` erros), `243/243` checks `320–1920 px`, SHA-256 `26/26` preservados e Lighthouse (`100` A/BP/SEO). Marco congelado localmente na tag `whitewake-v2.0-rc02` (`6a2be49`).
- **RELEASE CANDIDATE 03 (Ativos Oficiais & Consolidação Editorial):**
  - Integração dos 3 ativos oficiais fornecidos pelo autor em `C:\WHITEWAKE_ASSETS\RC02\`:
    - `BRAND-01` (`whitewake-wordmark.png`, `2048×682`, `436.547` B, SHA-256 `1401c597...235a`) + `4` derivações WebP transparentes (`240w–720w`) aplicadas no cabeçalho, menu mobile, rodapé e JSON-LD (`clip-path` removido).
    - `AST-ART-01` (`asterra-panorama.png`, `2048×682`, `2.943.209` B, SHA-256 `f08af2e0...4abd`) + `6` derivações WebP (`480w–2048w`) integradas na Homepage e Hero de Asterra preservando integralmente as duas luas em desktop (`62% 24%`) e mobile (`88% 22%`), além de `ogImage`.
    - `VOL-ART-01` (`whitewake-volume-01-cover.png`, `1009×1559`, `2.886.172` B, SHA-256 `2ffb40bf...3890`) + `3` derivações WebP (`400w–960w`) substituindo a placa tipográfica provisória de *WHITEWAKE — VOLUME I* com zoom acessível sob demanda em `<dialog id="art-dialog">` e `ogImage`.
  - Decisões editoriais aplicadas: `EDI-SYD-01` (`Altura: 1,59 m` / `Peso: 61 kg` em PT-BR, EN e RU), `EDI-RU-01` (preservação da grafia canônica original para `WHITEWAKE`, `Sydney Smoke`, `Asterra`, `Elyren`, `Wolfcut` e `Narrative Archive`), divulgação exclusiva do Volume I (`VOL-ART-02` mantido reservado) e inventário `src/data/pendingAssets.ts` atualizado (`integrated` / `reserved` / `pending`).
  - Homologação integral: `npm run check` (`0` erros em `65` arquivos), `npm run build` (`27` rotas em `4,69 s`), `verify-sync-plan.mjs` aprovado (`13` galeria + `3` PNGs RC03 + `65` WebPs), SHA-256 (`52/52` originais + `6/6` mestres RC03 sem divergências), Playwright (`243/243` viewports sem overflow, `0` erros console/rede, motion real e fallback No-JS validados), e Lighthouse RC03 (`100` Acessibilidade/Best Practices/SEO, `CLS 0`–`0.0062`, Performance `94–98` Mobile e `98–100` Desktop).
  - **Pendências remanescentes:** `ARC-3D-01` (`pending`, modelo GLB de Sydney Smoke futuro no Blender), `VOL-ART-02` (`reserved`, divulgação não autorizada) e avaliação visual final do autor para desbloqueio da FASE 06 (branch `main` preservada em `574ea74`).
- **SINCRONIZAÇÃO REMOTA NO GITHUB (RC03 — Publicação da Branch de Desenvolvimento):**
  - Branch `redesign/v2.0` publicada em `origin` (`https://github.com/WHITEWAKE/whitewake.github.io.git`) com tracking atualizado para `origin/redesign/v2.0`.
  - Commit RC03 `0a5bbdf` (`0a5bbdf3e362f57dd9031f4e73499d90dde756f2`) congelado na tag `whitewake-v2.0-rc03`.
  - Tags oficiais publicadas no remoto: `whitewake-v2.0-rc01` (`d100fea`), `whitewake-v2.0-rc02` (`6a2be49`), `whitewake-v2.0-rc03` (`0a5bbdf`).
  - Auditoria prévia de segurança, conteúdo e workflows aprovada (ausência de credenciais, tokens privados, conteúdo narrativo reservado, spoilers, capa do Volume II, `node_modules/`, `dist/` e arquivos temporários).
  - Branch `main` preservada intacta em `574ea7489ebe89c09e2a5ce33a488137e8801c78` (`574ea74`) e GitHub Pages mantido exclusivamente em `main`, sem disparo de deploy.

---

## Registro Incremental de Commits Locais (`redesign/v2.0`)

| Etapa | Mensagem do Commit | SHA | Observações |
| :--- | :--- | :--- | :--- |
| Checkpoint F00–F03 + Licenças OFL-1.1 | `feat: complete WHITEWAKE V2.0 multilingual static portal` | `1f0a004` | Código-fonte Astro, 27 rotas, i18n, licenças `OFL-1.1`, `verify-sync-plan.mjs` |
| FASE 03.1 | `perf: optimize responsive official artwork gallery` | `e439ca8` | `52` derivações WebP, `0` alterações nos originais, placeholder lightbox sem preload antecipado |
| FASE 04 (Contratos 3D) | `feat: prepare narrative archive 3D asset integration contracts` | `3d880bb` | Máquina de estados 3D, contratos GLB opcionais, acessibilidade e fallback 2D integral |
| FASE 04 (Guias) | `docs: add Blender integration and content publishing guides` | `6f6bf10` | Guias independentes de integração Blender/GLB e fluxo editorial |
| FASE 05 (Homologação RC01) | `test: complete multilingual portal pre-production validation` | `d100fea` | Tag local `whitewake-v2.0-rc01`; auditoria final Playwright (`243` checks) e Lighthouse FASE 05 |
| RC02 (Motion & Design System) | `feat(rc02): restore cinematic motion system and refine global design system` | `25b62fa` | Sistema de motion (`motion.css`), contratos de ativos pendentes, `portal.ts`, cabeçalho/rodapé `h2` |
| RC02 (Editorial & Páginas) | `feat(rc02): refine homepage, editorial grouping, and individualized internal pages` | `f82e9e2` | Purga editorial PT/EN/RU, `editorialGroupId`, Home/Asterra/Sydney/Volumes/Galeria/Archive/404 |
| RC02 (Homologação Final) | `test(rc02): complete RC02 visual, motion, and multilingual homologation` | `6a2be49` | Tag local `whitewake-v2.0-rc02`; checkpoint RC02, Playwright (`243` checks) e Lighthouse |
| RC03 (Wordmark BRAND-01) | `feat: integrate official WHITEWAKE wordmark` | `df9fa14` | Wordmark RGBA oficial + `4` WebPs (`240w–720w`) no header, drawer mobile, footer e JSON-LD |
| RC03 (Panorama AST-ART-01) | `feat: integrate official cinematic Asterra panorama` | `4eaf3a6` | Panorama oficial `asterra-panorama.png` + `6` WebPs (`480w–2048w`) em Home e Asterra + `ogImage` |
| RC03 (Capa VOL-ART-01) | `feat: integrate authorized Volume I cover` | `cf777ee` | Capa oficial Volume I + `3` WebPs (`400w–960w`) em Home e Volumes com ampliação em `<dialog>` |
| RC03 (Editorial & Termos RU) | `content: finalize Sydney Smoke physical profile and Russian terminology` | `d5b25ea` | Dados físicos `1,59 m` / `61 kg`, grafia canônica em russo e inventário `pendingAssets.ts` |
| RC03 (Homologação Final) | `test: validate RC03 official asset integration` | `0a5bbdf` | Polimento mobile/lightbox, `verify-sync-plan.mjs`, checkpoint, QA (`243` checks) e Lighthouse RC03 |
| RC03 (Sincronização Remota) | `docs: record RC03 remote synchronization in checkpoint` | `6efebd6` | Publicação remota de `redesign/v2.0`, criação/envio de `whitewake-v2.0-rc03` (`0a5bbdf`) e registro de auditoria |
| RC03.1 (Hardening) | `security: migrate Astro and resolve vulnerable dependencies` | `7f31bf6` | Migração para `astro@7.4.14`, `passthroughImageService()`, `cssMinify: false` e lockfile sem vulnerabilidades |
| GOLD (Consolidação Pública) | `chore(gold): consolidate RC03.1 hardening and public security decisions` | `01d52ae` | Tag `whitewake-v2.0-gold` e criação de `source/v2.0` após auditoria limpa |

---

## RC03.1 — Hardening e Aprovação Integral do Autor

- Atualização homologada para Astro `7.4.14`, Vite `8.4.1`, Sharp `0.35.6` e Zod `4.6.7` (`SEC-01` a `SEC-05` resolvidos; `npm audit`, `npm audit --json` e `npm audit --omit=dev` com zero vulnerabilidades conhecidas).
- **SEC-06 (`public/pinterest-d12e9.html`):** Mantido inalterado por decisão expressa do autor como **`ACCEPTED RESIDUAL RISK`** (presença estática de referências externas sem comprometimento comprovado; arquivo não executado em auditorias).
- **SEC-07 (`get-tsconfig@5.0.0-beta.6`):** Aceita por decisão do autor conforme fixação oficial do manifesto de `astro@7.4.14`, preservando o `package-lock.json` homologado sem overrides.
- **Performance e CSS:** Mantido `vite.build.cssMinify: false` para preservar `animation-timeline: scroll()` no parallax (`70.339` bytes brutos / `12.057` bytes em gzip).
- **Homologação Visual Integral:** Aprovada pelo autor (`10/10 — APPROVED`) em todas as áreas públicas nos três idiomas, autorizando a consolidação GOLD (`source/v2.0`) e a publicação controlada da **FASE 06** no GitHub Pages (`main`). Consulte [whitewake_v2_rc03_1_security_hardening.md](whitewake_v2_rc03_1_security_hardening.md).

---

## FASE 06 — Publicação Oficial em Produção (`WHITEWAKE V2.0`)

- **Backup definitivo da V1.2:** Tag `whitewake-v1.2-final` (`654393a03065909ab03a07474f6dd4da2d009d25` → `574ea7489ebe89c09e2a5ce33a488137e8801c78`) publicada em `origin`; Git bundles persistentes criados e verificados fora do repositório (`C:\WHITEWAKE_BACKUPS\phase06-v2.0-gold-2026-12-08\git-v1.2\`).
- **Build GOLD reproduzível:** Clone isolado de `source/v2.0` (`01d52ae297896f9c79d51c751659cad43c32c1b2`), `npm ci` (`268` pacotes sem alterar lockfile), `npm audit` (`0` alertas), `npm run check` (`66` arquivos, `0` erros), `npm run build` (`27` páginas em `3,31 s`), `verify-sync-plan.mjs` aprovado e `160/160` arquivos estáticos idênticos por SHA-256 à RC03.1 aprovada.
- **Deploy em `main` (Opção A):** Sincronização estática em clone separado de `main` (`bef79d27cb6b2d2e95b10abbbb24c1200222e8f1`), mantendo `.github/workflows/indexnow.yml` e `README.md`, aposentando apenas `assets/css/site.css` e `assets/js/site.js`. Push normal sem `--force`.
- **GitHub Pages & IndexNow:** Workflow `pages build and deployment` (`48195852609`) e `WHITEWAKE - IndexNow` (`48195918032`) concluídos com `success`.
- **Validação em Produção (`https://whitewake.github.io/`):** `27/27` páginas HTTP `200`, probe inexistente HTTP `404`, `24/24` URLs canônicas em `sitemap.xml`, `7/7` arquivos SEO/verificação ativos, `20/20` capturas reais desktop/mobile sem overflow nem erros de console, e Lighthouse produção (`100` Acessibilidade/Best Practices/SEO em todas as 9 páginas prioritárias, Desktop Performance `99–100`, Mobile Performance `86–100`, CLS `0` mobile).
- **Tags Oficiais Publicadas:** `whitewake-v1.2-final`, `whitewake-v2.0-rc01`, `whitewake-v2.0-rc02`, `whitewake-v2.0-rc03`, `whitewake-v2.0-gold` (`01d52ae`), `whitewake-v2.0` (`bef79d2`).
- **Relatório Completo:** Consulte [whitewake_v2_gold_production_release.md](whitewake_v2_gold_production_release.md).
- **Próxima Etapa Institucional:** `WHITEWAKE — OFFICIAL PRESS & MEDIA KIT` (em conversa dedicada) e execução da auditoria externa **SEO Audit 02 (V2.0)** sobre as `24` URLs canônicas no Google Search Console e Bing Webmaster Tools.

---

## FASE 07 — Lançamento Oficial em Produção (`WHITEWAKE V2.1 — Complete Anime Franchise Experience`)

- **Branch oficial de código-fonte (V2.1):** `source/v2.1` (`3bc6e4d9d791ac555fae54930ee075c03650375e`, com marco `whitewake-v2.1-gold` em `ad4f34d74d49163b9869a68feb0f16153c88f611`).
- **Branch de produção (GitHub Pages `/`):** `main` (`abadf1a9ba49586568fe829450d125576706bd50`, tag `whitewake-v2.1`).
- **Backup definitivo pré-V2.1 (V2.0):** Git bundle local verificado fora do repositório contendo a árvore completa da V2.0 (`bef79d27cb6b2d2e95b10abbbb24c1200222e8f1`, SHA-256 `489ac9be362b46aab8f516c731369ca31e0f4aa16228c1bd27e611b8a8c64c54`).
- **Dependências & Segurança:** Mantidos `astro@7.4.14`, `vite@8.4.1`, `vite.build.cssMinify: false`, `get-tsconfig@5.0.0-beta.6` (SEC-07) e `public/pinterest-d12e9.html` inalterado (SEC-06 `ACCEPTED RESIDUAL RISK`); `npm ci` (`268` pacotes), `npm audit` e `npm audit --omit=dev` com `0` vulnerabilidades.
- **Funcionalidades Implementadas (`EXP-01` a `EXP-12`):**
  - `EXP-01`: Cinematic Boot Sequence (`1x` por sessão via `sessionStorage`, ignorável, não bloqueante e desativada em `prefers-reduced-motion` ou modo `REDUCED`).
  - `EXP-02`: Dynamic Hero Experience com camadas de profundidade, arcos orbitais, poeira estelar e composição dedicada no mobile preservando as duas luas e identidade de Sydney Smoke.
  - `EXP-03` & `EXP-11`: Navegação cinematográfica global, indicador de progresso de leitura, retorno suave ao topo e Sistema Ambiental Unificado (`CINEMATIC` / `BALANCED` / `REDUCED`) com áudio opcional desativado por padrão e suspenso fora de foco.
  - `EXP-04` & `EXP-05`: Seletor interativo de retratos em Personagens (`Sydney Smoke` travada em `1,59 m` / `61 kg`, sem chifres, sem personagens não autorizados) e palco interativo de Coleção Visual com fundo cromático adaptativo, teclado e gestos.
  - `EXP-06` a `EXP-10`: Asterra ambiental sem mapas inventados; Volumes com inclinação em perspectiva e ampliação do Volume I sem metadados comerciais inventados; Galeria com modos Grade e Exposição; Narrative Archive 2D com modo imersivo, ajuste tipográfico (`P`/`M`/`G`), marcadores locais e retomada (contratos 3D intactos sem `three`); Lançamentos com filtros dinâmicos e contador em tempo real.
  - `EXP-12`: Motor da sala de escuta exclusiva integrado sob `WHITEWAKE_MUSIC_BUNDLE_DIR` fora do código público (`noindex,nofollow,noarchive,nosnippet,noimageindex`, `no-referrer`, Web Audio API FFT reativo, dual-voice, fallback para trechos não temporizados e exclusão total do `sitemap.xml` e IndexNow).
- **GitHub Pages & IndexNow (Produção V2.1):** Workflow `pages build and deployment` (`48208093144`) e `WHITEWAKE - IndexNow` (`48208171130`) concluídos com `success`.
- **Homologação Real em Produção (`https://whitewake.github.io/`):**
  - `27/27` rotas institucionais HTTP `200`, sonda inexistente HTTP `404`, `24/24` URLs canônicas HTTPS em `sitemap.xml`, `robots.txt` e `5/5` arquivos de verificação/infraestrutura HTTP `200` (`HEAD`).
  - Navegador em produção (`desktop` e `mobile`): `0` erros de console/rede/favicon e `0` overflows horizontais; rota exclusiva validada com capa oficial (`500×500`), HTTP `206` Byte-Range em áudio, canvas FFT ativo e `MediaSession`.
  - Lighthouse em produção (`8` rotas representativas, mobile + desktop — dados laboratoriais): `100` Acessibilidade, `100` Best Practices e `100` SEO em todas as medições; Desktop Performance `98–100` (`LCP 421–663 ms`) e Mobile Performance `92–99` (`LCP 1402–1891 ms`, `CLS 0`).
- **Procedimento de Rollback V2.1 -> V2.0 (sem `--force`):**
  1. Em clone isolado da branch `main`, restaurar o conteúdo estático do commit `bef79d27cb6b2d2e95b10abbbb24c1200222e8f1` (`whitewake-v2.0`) via `git checkout whitewake-v2.0 -- .` preservando `.github/workflows/indexnow.yml` e `README.md`.
  2. Executar `git commit -m "revert: restore WHITEWAKE V2.0 baseline"` e `git push origin main`.
  3. Validar conclusão dos workflows `pages build and deployment` e restauração das `27` páginas em `https://whitewake.github.io/`.

---

## FASE 08 — Consolidação Técnica e Arquitetura Modular (`WHITEWAKE V2.1.1`)

- **Versão do pacote e plataforma:** `2.1.1` sincronizada em [`package.json`](package.json), [`package-lock.json`](package-lock.json) e [`config/platform.json`](config/platform.json).
- **Diretriz visual:** Congelamento estético integral em relação à V2.1 (sem redesign, sem novas telas, sem novos personagens ou volumes).
- **Preservação de URLs Editoriais (`AUD-01`):** Implementados [`scripts/lib/editorial-preservation.mjs`](scripts/lib/editorial-preservation.mjs), [`scripts/recover-music-bundle.mjs`](scripts/recover-music-bundle.mjs) (recuperação cross-machine a partir de `origin/main` preservando bytes exatos de áudio, capa e manifesto JSON) e [`scripts/release-guard.mjs`](scripts/release-guard.mjs) (bloqueio automatizado de deploys destrutivos).
- **Proteção e Limpeza (`AUD-03` & `AUD-05`):** `.gitignore` fortalecido, [`scripts/check-private-content.mjs`](scripts/check-private-content.mjs) adicionado e `47` arquivos legados v1.x redundantes removidos da branch de código-fonte com equivalência estática validada.
- **Contratos Genéricos & Multi-Livro (`AUD-06`, `AUD-07`, `AUD-12`):** Contrato [`CharacterEntry`](src/lib/contracts/character.ts) com `CharacterFactId` semântico, componente [`CharacterProfilePortal.astro`](src/components/CharacterProfilePortal.astro), dados estruturados generalizados em [`src/lib/seo/structuredData.ts`](src/lib/seo/structuredData.ts) e suporte multi-livro com migração não destrutiva `v1 -> v2` em [`src/lib/archive/storage.ts`](src/lib/archive/storage.ts).
- **Validação Dinâmica e Sitemap (`AUD-08`):** Registro centralizado em [`config/routes.json`](config/routes.json), baseline independente [`config/public-url-baseline.json`](config/public-url-baseline.json), gerador determinístico [`scripts/generate-sitemap.mjs`](scripts/generate-sitemap.mjs) e [`scripts/verify-sync-plan.mjs`](scripts/verify-sync-plan.mjs) sem contagens fixas.
- **Dimensões e Modularização (`AUD-09` & `AUD-10`):** Sincronização integral de `src`/`srcset`/`sizes`/`alt`/`width`/`height`/`aspectVariant` em `applyArtworkSource`, divisão dos scripts em `src/scripts/{core,experience,features}/` com carregamento específico por rota, divisão dos estilos em parciais semânticas preservando cascata e `animation-timeline: scroll()`, e catálogo de tokens em [`src/lib/design-system/tokens.ts`](src/lib/design-system/tokens.ts).
- **QA Automatizado e CI (`AUD-04`):** Suíte versionada em `tests/{unit,integration,e2e,fixtures}/` com Node test runner e Playwright, workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) e automação de release [`scripts/prepare-release.mjs`](scripts/prepare-release.mjs).
- **Documentação Arquitetural e Future Development Lab:** Consolidados `README.md`, `WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md` e os seis documentos em [`docs/architecture/`](docs/architecture/).

---

## FASE 09 — Integração Oficial do Press & Media Center (`WHITEWAKE V2.1.2`)

- **Versão do pacote e plataforma:** `2.1.2` (`source/v2.1.2`, Media Kit `v1.0`).
- **Classificação Editorial & Sincronização:** Apenas artefatos `PUBLIC_DISTRIBUTION` (`documents/`, `logos/`, `social/`, `qr/`, `packages/`, `PUBLIC_MANIFEST.json`, `SHA256SUMS.txt`) foram copiados para `public/media/` via [`scripts/sync-media-kit-public.mjs`](scripts/sync-media-kit-public.mjs). Ilustrações oficiais permanecem em `PUBLIC_VIEW_ONLY` via miniaturas responsivas existentes e `INTERNAL_REVIEW` / `WITHHELD` permanecem excluídos.
- **Rotas & Arquitetura Modular:** Registrada a chave `media-center` (`/imprensa.html`, `/en/media-center.html`, `/ru/media-center.html`, sitemap com `27` URLs canônicas, acesso discreto via rodapé), carregando [`src/styles/features/media-center.css`](src/styles/features/media-center.css) e [`src/scripts/features/media-center.ts`](src/scripts/features/media-center.ts) estritamente nessas rotas.
- **Preservação Musical & Segurança:** CI ampliado com `npm audit`, auditores estendidos contra vazamentos internos e proteção permanente via `release-guard.mjs`. Consulte [`docs/architecture/MEDIA_CENTER_INTEGRATION.md`](docs/architecture/MEDIA_CENTER_INTEGRATION.md).

---

## FASE 10 — Integração Nativa da Character Collection (`WHITEWAKE V2.2`)

- **Versão do pacote e plataforma:** `2.2.0` (`source/v2.2`, originada da GOLD MASTER `whitewake-character-collection-v1.0-gold` no workspace independente `CHARACTER_COLLECTION`).
- **Hardening de Segurança (`npm overrides`):** Overrides compatíveis em [`package.json`](package.json) (`css-select: "7.0.0"`, `css-what: "8.1.0"`) eliminando as 4 vulnerabilidades moderadas transitivas da cadeia `astro -> svgo -> css-select -> css-what` preservando `astro@7.4.14` (`0 vulnerabilities`).
- **Portão Editorial (`ART-03`):** Sem autorização explícita para publicação de `ART-03.01..03` (`LOCAL_RC02_REVIEW_CANDIDATE`), nenhum ativo `art03-*` foi copiado para `public/` nem referenciado no bundle compilado. O figurino `ceremonial-white-gold` utiliza o sprite transparente aprovado (`art01-ceremonial`), enquanto os outros 4 trajes utilizam ilustrações oficiais já públicas (`/assets/images/img-07`, `img-10`, `img-12`, `img-06`).
- **Rotas & Arquitetura Nativa:** Registrada a chave `character-collection` (`/character-collection/`, `/en/character-collection/`, `/ru/character-collection/`, elevando o portal para `33` rotas HTML institucionais e `30` URLs canônicas em `sitemap.xml`), usando [`CharacterCollectionLayout.astro`](src/layouts/CharacterCollectionLayout.astro) e namespace isolado `.cc-*` / `--cc-*` sem `iframe` e sem impacto de carregamento nas rotas do portal.
- **Ativos Aprovados:** `31` arquivos WebP oficiais verificados por SHA-256 em `public/assets/character-collection/sydney-smoke/` (`art01-ceremonial` [4], `art04-manifestation` [4], `art02` expressões [15] e camadas `white-smoke-*` [8] calibradas em `handOrigin: { x: 0.1827, y: 0.2223 }`). Consulte [`docs/architecture/CHARACTER_COLLECTION_INTEGRATION.md`](docs/architecture/CHARACTER_COLLECTION_INTEGRATION.md).

