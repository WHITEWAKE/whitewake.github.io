# WHITEWAKE — Release Process, Versioning & Rollback

## 1. Separação de Etapas Operacionais

O fluxo de publicação separa explicitamente quatro operações distintas:

| Etapa | Comando / Ferramenta | Efeito |
| :--- | :--- | :--- |
| **1. BUILD** | `npm run build` | Gera `dist/` estático local (sem push, sem alteração em `main`). |
| **2. VERIFY** | `npm run verify` / `npm run verify:release` | Executa `verify-sync-plan.mjs`, `check-private-content.mjs`, `generate-sitemap.mjs --check` e `release-guard.mjs`. |
| **3. PREPARE RELEASE** | `node scripts/prepare-release.mjs [--dry-run \| --stage <dir>]` | Audita Git e versão, recupera bundle editorial de `origin/main` quando necessário, roda testes, compila produção completa, valida release guard, gera inventário SHA-256 e prepara árvore em diretório isolado quando `--stage` é informado. |
| **4. PUBLISH** | Commit + `git push origin main` em worktree separada | Operação explícita somente após homologação e aprovação de todos os portões. **Nunca** executada automaticamente pelo build. |

## 2. Estratégia de Publicação (Opção A)

- **Linha de código-fonte:** `source/v2.1.1` (desenvolvimento em `development/v2.1.1`; linha anterior preservada em `source/v2.1`).
- **Branch de produção (GitHub Pages):** `main` (`Deploy from a branch → main → /`).
- A sincronização de `main` ocorre **sempre** em clone ou worktree isolada (`MAIN_PUBLISH_WORKTREE`), recebendo apenas o conteúdo validado de `dist/`, `.github/workflows/indexnow.yml` e `README.md`.

## 3. Relação Entre Versão do Pacote, Branches e Tags

- **Fonte única da versão:** [`config/platform.json`](../../config/platform.json), sincronizada com [`package.json`](../../package.json) e [`package-lock.json`](../../package-lock.json).
- **Tags de código-fonte:** `whitewake-v<versão>-gold` aponta para o commit homologado na branch `source/v<versão>`.
- **Tags de produção:** `whitewake-v<versão>` aponta para o commit validado em produção na branch `main` após verificação live em `https://whitewake.github.io/`.

## 4. Manifesto de Release

O script `scripts/prepare-release.mjs` gera um manifesto operacional local em `.local/release-manifest-v<versão>.json` (ignorado pelo Git) contendo:
- Versão, branch e commit de origem, referência anterior de produção e versões de ferramentas (`node`, `npm`, `git`).
- Rotas públicas, idiomas, resultados de testes, resumo de preservação editorial e inventário SHA-256 completo.
- Relatórios públicos ou documentação versionada **não** devem expor identificadores de rotas editoriais ocultas.

## 5. Portões Obrigatórios Pré-Publicação

Nenhuma publicação em `main` é autorizada sem a confirmação de todos os sete itens abaixo:

1. `EXISTING EDITORIAL URL PRESERVED`
2. `MUSIC EXPERIENCE VERIFIED`
3. `PUBLIC ROUTES PRESERVED`
4. `PRIVATE CONTENT EXCLUDED`
5. `SOURCE BUILD VERIFIED`
6. `CI VERIFIED`
7. `ROLLBACK READY`

## 6. Backup e Procedimento de Rollback (Sem Force Push)

1. Antes de publicar nova versão, confirmar a tag da versão anterior e criar um Git bundle completo fora do repositório (`git bundle create <caminho>.bundle --all` + `git bundle verify`), além de arquivar a árvore de produção vigente.
2. Em caso de necessidade de reversão em `main`, **nunca** utilizar `git push --force`:
   - Abrir uma worktree limpa de `main`.
   - Restaurar a árvore íntegra do commit/tag anterior (`git checkout <TAG_ANTERIOR> -- .`) preservando `.github/` e `README.md`.
   - Validar com `scripts/release-guard.mjs` e `scripts/check-private-content.mjs`.
   - Realizar commit de reversão e `git push origin main` por avanço normal do histórico.
