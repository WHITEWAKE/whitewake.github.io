# WHITEWAKE — OFFICIAL WEBSITE V2.0
## Development Checkpoint & Incremental Versioning Ledger

- **Repositório oficial:** `https://github.com/WHITEWAKE/whitewake.github.io.git`
- **Branch de desenvolvimento:** `redesign/v2.0`
- **Commit de origem (`main` preservada):** `574ea7489ebe89c09e2a5ce33a488137e8801c78` (`574ea74 Fix mobile layout stability and CLS v1.2`)
- **Trava de produção:** Branch `main` intacta; nenhum push, merge ou deploy executado.
- **Stack verificado:** Node `v24.19.0` · npm `11.17.0` · Astro `5.18.2` · TypeScript `5.9.3` · `@astrojs/check 0.9.12` · `@fontsource/cormorant-garamond 5.3.0` (`OFL-1.1`) · `@fontsource/inter 5.3.0` (`OFL-1.1`)

---

## Fases Concluídas até este Checkpoint

- **FASE 00 & FASE 01:** Recuperação do código-fonte original, auditoria de arquitetura e definição da Opção A de publicação (`dist/` sincronizável futuramente sobre `main`).
- **FASE 02 & FASE 02.1:** Construção do protótipo navegável Astro + TypeScript (`9` rotas) e homologação QA com Lighthouse + capturas visuais.
- **FASE 02.2:** Engenharia corretiva e estabilização (`0 px` de overflow de `320 px` a `1920 px`, `LocaleBanner` fixo fora do fluxo, eliminação de `CLS` e gargalos pós-FCP, `7` miniaturas exclusivas em lançamentos, acessibilidade `100`).
- **FASE 03:** Reconstrução completa das **27 páginas estáticas** localizadas (`pt-BR`, `en`, `ru`), galeria inicial de 13 ilustrações com lightbox `<dialog>`, `Narrative Archive` 2D semântico, páginas `asterra`, `sydney-smoke`, `volumes` e `404`, `sitemap.xml` com `24` URLs canônicas e `scripts/verify-sync-plan.mjs`.
- **FASE 03.1:** Geração não destrutiva de `52` derivações WebP responsivas (`320 px`, `480 px`, `640 px`, `960 px` via Pillow `LANCZOS`), preservação SHA-256 integral dos `26` ativos originais, `srcset`/`sizes` em `GalleryPortal`, `HomePortal`, `SydneyProfilePortal` e `ReleaseCard`; `/galeria.html` Mobile elevado de `Performance 84 (LCP 4,4 s)` para **`Performance 97 (mediana), LCP 2,5 s, CLS 0, TBT 0 ms`** e Desktop **`100`**.

- **FASE 04 (Contratos 3D):** Contratos modulares tipados (`src/lib/narrative-archive-3d/contracts.ts`, `stateMachine.ts`, `accessibility.ts`), registro sem caminhos GLB inexistentes (`availability: 'pending-author-asset'`, `modelPath: null`), sem instalação de `three`.
- **FASE 04 (Documentação Técnica e Editorial):** Criados [`WHITEWAKE_BLENDER_WEB_INTEGRATION.md`](WHITEWAKE_BLENDER_WEB_INTEGRATION.md) e [`WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md`](WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md).
- **FASE 05 (Homologação Definitiva Pré-Produção):** Validação integral concluída em `dist/` (`npm run check` com `0` erros, `27` páginas geradas, `scripts/verify-sync-plan.mjs` aprovado, `243/243` verificações responsivas `320–1920 px` com `0` overflows, `0` links quebrados, `0` erros de console/rede, preservação byte-a-byte + SHA-256 dos `26` ativos visuais originais, e mediana Mobile `95–100` nas rotas principais / Desktop `98–100`).

---

## Registro Incremental de Commits Locais (`redesign/v2.0`)

| Etapa | Mensagem do Commit | SHA | Observações |
| :--- | :--- | :--- | :--- |
| Checkpoint F00–F03 + Licenças OFL-1.1 | `feat: complete WHITEWAKE V2.0 multilingual static portal` | `1f0a004` | Código-fonte Astro, 27 rotas, i18n, licenças `OFL-1.1`, `verify-sync-plan.mjs` |
| FASE 03.1 | `perf: optimize responsive official artwork gallery` | `e439ca8` | `52` derivações WebP, `0` alterações nos originais, placeholder lightbox sem preload antecipado |
| FASE 04 (Contratos 3D) | `feat: prepare narrative archive 3D asset integration contracts` | `3d880bb` | Máquina de estados 3D, contratos GLB opcionais, acessibilidade e fallback 2D integral |
| FASE 04 (Guias) | `docs: add Blender integration and content publishing guides` | `6f6bf10` | Guias independentes de integração Blender/GLB e fluxo editorial |
| FASE 05 (Homologação) | `test: complete multilingual portal pre-production validation` | *(HEAD deste commit)* | `verify-sync-plan.mjs` ampliado, auditoria final Playwright (`243` checks) e Lighthouse FASE 05 |
