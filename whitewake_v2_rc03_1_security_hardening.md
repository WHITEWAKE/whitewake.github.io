# WHITEWAKE V2.0 RC03.1 — Security Hardening & Consolidação

## Estado Git e ambiente

A linha de desenvolvimento `redesign/v2.0` partiu do commit `6efebd6d466abc83e89ce08ea2fa0979d058bfa7` (tag `whitewake-v2.0-rc03` em `0a5bbdf3e362f57dd9031f4e73499d90dde756f2`), mantendo `main` preservada em `574ea7489ebe89c09e2a5ce33a488137e8801c78` até o momento da publicação controlada.

| Item | RC03 | RC03.1 |
|---|---|---|
| Node.js homologado | 24.19.0 | 24.19.0 |
| npm homologado | 11.17.0 | 11.17.0 |
| Astro | 5.18.2 | 7.4.14 |
| Vite | 6.4.6 | 8.4.1 |
| SHA-256 de `package.json` | `e92eb87076989efeb5ad47316b1d99dcb0f844b770da33bb5d2909f113367db5` | `c2b58c539c74c71043d7df4fd97aa34762406e958b3957ff676e1517a2412e33` |
| SHA-256 do lockfile | `abf574d729c08aa13b5c63e701bdea212bef3768fcd51632e0e756e1981a62c9` | `53d82b06fcf851eb0e35ad2df6da1daba98d834ac45dc728773828f4df2096b1` |
| Registro npm | 5 alertas em 354 pacotes auditados | 0 alertas em 269 pacotes auditados |

O Astro `7.4.14` exige Node.js `>=22.23.4` e npm `>=9.6.5` em seu manifesto. A combinação efetivamente testada foi Node `24.19.0` com npm `11.17.0`. [Manifesto do Astro 7.4.14](https://github.com/withastro/astro/blob/astro%407.4.14/packages/astro/package.json)

## Migração e compatibilidade

A atualização utilizou `astro@7.4.14` com instalação exata (`--save-exact`). A configuração em `astro.config.mjs` preservou `output: 'static'`, `build.format: 'file'` e `compressHTML: false`, adicionando `image: { service: passthroughImageService() }` para evitar reprocessamento de ativos visuais já derivados previamente.

Para preservar as declarações independentes `animation-timeline: scroll()` do parallax da homepage contra a combinação de shorthands realizada pelo Lightning CSS no build padrão do Vite 8, `vite.build.cssMinify: false` foi mantido na configuração homologada. Os arquivos CSS fonte e as demais fontes públicas permaneceram intactos.

| CSS gerado | RC03 | RC03.1 | Diferença |
|---|---:|---:|---:|
| Bruto | 50.318 bytes | 70.339 bytes | +20.021 bytes |
| Com gzip local | 9.402 bytes | 12.053 bytes | +2.651 bytes |

## Segurança e instalação limpa

| Controle | Antes → depois | Status / Evidência |
|---|---|---|
| SEC-01 · Astro | 5.18.2 → 7.4.14 | Resolvido. O alerta crítico AVIF foi corrigido na série 7 desde 7.2.8. [Aviso crítico](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) |
| SEC-02 · Sharp | 0.34.5 → 0.35.6 | Resolvido. Binário com libvips 8.18.8, libheif 1.23.7 e librsvg 2.63.4, acima do mínimo 0.35.5. [Aviso librsvg](https://github.com/advisories/GHSA-wq5f-xc86-pv6w) |
| SEC-03 · esbuild | 0.27.7 e 0.25.12 → ausente | Resolvido. Nenhuma cópia no lockfile ou na árvore instalada. [Aviso esbuild](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr) |
| SEC-04 · Zod | 3.25.76 → 4.6.7 | Resolvido. Única cópia resolvida, acima da correção 4.6.6. [Aviso Zod](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) |
| SEC-05 · zod-to-ts | 1.2.0 → ausente | Resolvido. Cadeia removida do lockfile e da árvore instalada. |

Instalações limpas via `npm ci` reproduziram os 268 pacotes sem modificar o lockfile, e `npm audit`, `npm audit --json` e `npm audit --omit=dev` retornaram código 0 e zero alertas conhecidos.

## SEC-06 · Verificação do Pinterest (`ACCEPTED RESIDUAL RISK`)

O arquivo permanece em `public/pinterest-d12e9.html` e sai em `dist/pinterest-d12e9.html` com SHA-256 `bdd14a2acd6e133e2714b8488ad04f3833f88eb3d02cadb4d35a32ae6e26b710`. A inspeção estática identificou a metatag `p:domain_verify`, referências a `s.pinimg.com` e `www.pinterest.com`, além de uma referência externa associada a `gc.kes.v2.scr.kaspersky-labs.com` e dois blocos inline com `PWS_TRACE_LOGGER` presentes desde o upload original (`18c3331`, em `main`).

A análise estática não comprovou comprometimento. Por decisão expressa do autor, o arquivo é mantido inalterado nesta publicação para preservar a reivindicação de domínio sem modificar a conta do Pinterest, sendo classificado como **`ACCEPTED RESIDUAL RISK`**. Os scripts adicionais não foram removidos nem executados durante a auditoria.

## SEC-07 · Dependência transitiva do Astro aceita

O autor aceitou `get-tsconfig@5.0.0-beta.6`, versão exata fixada pelo manifesto oficial de `astro@7.4.14` (`WHITEWAKE → astro@7.4.14 → get-tsconfig@5.0.0-beta.6`). O lockfile homologado foi preservado integralmente, sem overrides. [Manifesto do Astro 7.4.14](https://github.com/withastro/astro/blob/astro%407.4.14/packages/astro/package.json)

## Compilação, equivalência visual e homologação

- `npm run check` aprovado com zero erros em 66 arquivos (incluindo `scripts/verify-rc03-1-static.mjs`).
- `npm run build` aprovado com 27 páginas estáticas e `node scripts/verify-sync-plan.mjs` validou 24 URLs canônicas, 3 idiomas, 7 arquivos de SEO/verificação, 2 licenças de fontes e 94 arquivos gráficos preservados (29 mestres + 65 derivações WebP).
- `node scripts/verify-rc03-1-static.mjs` confirmou equivalência estrutural, metadados SEO/JSON-LD/hreflang, preservação SHA-256 dos 94 arquivos gráficos e presença de `animation-timeline: scroll()` no CSS gerado.
- A matriz Playwright cobriu 27 rotas × 9 larguras (`320` a `1920 px`), totalizando 243 configurações sem overflow horizontal, sem erros de console/página e sem recursos quebrados, além dos 12 cenários funcionais e comparação visual pixel a pixel contra a RC03.
- O Lighthouse 13.7.0 auditou Homepage PT-BR, Galeria EN e Narrative Archive RU em Chrome local (100 em Acessibilidade, Boas Práticas e SEO, CLS 0 em mobile).

## Aprovação do autor

O autor concluiu a homologação visual integral da WHITEWAKE V2.0 RC03.1 em todas as áreas do portal institucional (Homepage, Asterra, Personagens, Sydney Smoke, Volumes, Lançamentos, Galeria, Narrative Archive, English e Русский) com resultado **`10/10 — APPROVED`**, autorizando a consolidação GOLD e a publicação controlada da V2.0 na Fase 06.
