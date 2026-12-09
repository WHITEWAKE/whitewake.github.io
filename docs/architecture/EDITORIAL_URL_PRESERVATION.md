# WHITEWAKE — Permanent Editorial URL Preservation

## 1. Princípio de Imutabilidade

Rotas editoriais já publicadas (como a experiência musical vinculada a QR Codes impressos destinados ao Volume II) possuem **endereços permanentes**.

Remover, renomear ou quebrar dependências estáticas dessas rotas em qualquer sincronização de `main` invalidaria materiais físicos já distribuídos e é **terminantemente proibido**.

## 2. Recuperação em Outro Computador (Cross-Machine Workflow)

Quando o desenvolvimento ocorre em um computador diferente do ambiente original — sem acesso ao diretório privado original da faixa — o portal **não** deve ser publicado sem a experiência musical.

A recuperação utiliza diretamente os artefatos públicos já autorizados e versionados em `origin/main`:

```powershell
# 1. Garantir referências atualizadas de produção
git fetch origin --tags
git fetch origin main:refs/remotes/origin/main

# 2. Extrair o bundle autorizado para diretório local ignorado pelo Git
node scripts/recover-music-bundle.mjs

# 3. Compilar incluindo a rota editorial preservada
$env:WHITEWAKE_MUSIC_BUNDLE_DIR = ".local/recovered-music-bundle"
npm run build
```

O script [`scripts/recover-music-bundle.mjs`](../../scripts/recover-music-bundle.mjs) descobre dinamicamente a rota publicada sob `r/` em `origin/main`, extrai byte a byte os artefatos públicos autorizados (`track.json`, áudio e capa) e gera localmente o `settings.json` temporário em `.local/recovered-music-bundle/` (nunca versionado e com identificador ocultado nos logs padrão).

Além disso, [`astro.config.mjs`](../../astro.config.mjs) valida o manifesto e copia o arquivo `track.json` sem re-serialização destrutiva, preservando integridade SHA-256 exata.

## 3. Release Guard Obrigatório (`scripts/release-guard.mjs`)

Antes de qualquer publicação em `main`, `scripts/release-guard.mjs` verifica automaticamente contra `origin/main`:

1. A rota editorial continua presente exatamente com o mesmo identificador opaco (sem rotas extras ou renomeadas).
2. A URL final permanece idêntica.
3. O arquivo de áudio (`.mp3`) e a capa (`.webp`) correspondem byte a byte (SHA-256) à referência publicada.
4. O manifesto (`track.json`) permanece íntegro (salvo alteração expressamente autorizada via `--allow-manifest-change`).
5. Os arquivos HTML, CSS, JavaScript e fontes referenciados pela página musical existem efetivamente no artefato final e não há arquivos privados (`track.review.json`, `settings.json`).
6. Os metadados `noindex,nofollow,noarchive,nosnippet,noimageindex` e `referrer="no-referrer"` estão presentes.
7. A rota não aparece em `sitemap.xml` nem em nenhuma página ou navegação institucional.

Se qualquer item falhar, o Release Guard interrompe o processo com código de saída diferente de zero e bloqueia a publicação.
