# WHITEWAKE — OFFICIAL WEBSITE V2.0
## Development Checkpoint & Incremental Versioning Ledger

- **Repositório oficial:** `https://github.com/WHITEWAKE/whitewake.github.io.git`
- **Branch de desenvolvimento:** `redesign/v2.0`
- **Commit de origem (`main` preservada):** `574ea7489ebe89c09e2a5ce33a488137e8801c78` (`574ea74 Fix mobile layout stability and CLS v1.2`)
- **Trava de produção:** Branch `main` intacta em `574ea74`; branch de desenvolvimento `redesign/v2.0` e tags `whitewake-v2.0-rc01`, `whitewake-v2.0-rc02` e `whitewake-v2.0-rc03` sincronizadas no GitHub sem merge, push ou deploy em `main`/GitHub Pages.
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

---

## RC03.1 — Hardening e Aprovação Integral do Autor

- Atualização homologada para Astro `7.4.14`, Vite `8.4.1`, Sharp `0.35.6` e Zod `4.6.7` (`SEC-01` a `SEC-05` resolvidos; `npm audit` e `npm audit --omit=dev` com zero vulnerabilidades conhecidas).
- **SEC-06 (`public/pinterest-d12e9.html`):** Mantido inalterado por decisão expressa do autor como **`ACCEPTED RESIDUAL RISK`** (presença estática de referências externas sem comprometimento comprovado; arquivo não executado em auditorias).
- **SEC-07 (`get-tsconfig@5.0.0-beta.6`):** Aceita por decisão do autor conforme fixação oficial do manifesto de `astro@7.4.14`, preservando o `package-lock.json` homologado sem overrides.
- **Performance e CSS:** Mantido `vite.build.cssMinify: false` para preservar `animation-timeline: scroll()` no parallax (`70.339` bytes brutos / `12.053` bytes em gzip).
- **Homologação Visual Integral:** Aprovada pelo autor (`10/10 — APPROVED`) em todas as áreas públicas nos três idiomas, autorizando a consolidação GOLD (`source/v2.0`) e a publicação controlada da **FASE 06** no GitHub Pages (`main`). Consulte [whitewake_v2_rc03_1_security_hardening.md](whitewake_v2_rc03_1_security_hardening.md).
