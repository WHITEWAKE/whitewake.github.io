# WHITEWAKE — Character Data Contract (`v1.0.0`) & LAB-01 Requirements

## 1. Contrato de Dados (`src/lib/contracts/character.ts`)

O portal utiliza o contrato estável **`CharacterEntry` (`schemaVersion: '1.0.0'`)** para desacoplar a representação de personagens de identificadores fixos ou posições de array.

### 1.1 Identificadores Semânticos de Fatos (`CharacterFactId`)

A identidade de cada atributo canônico é definida por chave semântica estável, independente da ordem de apresentação:

```ts
type CharacterFactId =
  | 'name'
  | 'age'
  | 'height'
  | 'weight'
  | 'species'
  | 'universe'
  | 'hair'
  | 'eyes'
  | 'racialTraits'
  | 'manifestation';
```

### 1.2 Estrutura Principal de `CharacterEntry`

- `schemaVersion`: versão do contrato (`'1.0.0'`).
- `id` & `slug`: identificadores estáveis.
- `status`: `'published' | 'draft' | 'withheld'`.
- `permissions`: `{ allowInShowcase, allowInStructuredData, allowExternalSync }`.
- `compactFactIds`: lista ordenada de `CharacterFactId` exibida em cartões resumidos.
- `portraitSrc`, `portraitSrcSet`, `portraitWidth`, `portraitHeight`, `keyArtSrc`, `keyArtWidth`, `keyArtHeight`: dimensões explícitas e proporções para prevenção de layout shift (`CLS`).
- `visuals`: referências desacopladas (`heroArtworkId`, `showcaseArtworkIds`, `referenceSheetIds`, `signatureArtworkId`, `studyArtworkIds`).
- `profileRoutes`: rotas localizadas (`pt-BR`, `en`, `ru`).
- `seo`: `{ entityId, sameAs, schemaDescription }` consumido por [`structuredData.ts`](../../src/lib/seo/structuredData.ts).
- `locales`: textos e fatos localizados com `id: CharacterFactId`.
- Extensões opcionais preparadas para o futuro módulo **Character Collection**: `appearance`, `wardrobe`, `expressions`, `narrativeLinks`.

### 1.3 Regra de Visibilidade Pública vs. Privada

Registros com `status: 'draft'` ou `'withheld'` são filtrados por `filterPublishedCharacters()` e **jamais** devem ser armazenados no repositório público apenas por estarem ocultos da renderização.

---

## 2. Requisitos Futuros — `LAB-01: CHARACTER COLLECTION`

O projeto **Character Collection** será desenvolvido posteriormente em **workspace independente**, fora desta consolidação técnica.

- **Conceito:** visualizador 2D de personagens em tela cheia inspirado no acabamento editorial e de interface de *Wuthering Waves* e *Zenless Zone Zero*, preservando integralmente a identidade visual sóbria da WHITEWAKE.
- **Capacidades previstas:**
  - *Character Viewer* com visualização de corpo inteiro.
  - *Identity Profile* e *Manifestation Showcase*.
  - *Appearance Collection*, *Wardrobe* e *Expression Collection*.
  - *Visual Collection* e *Voice Archive*.
  - *Cinematic Mode* e *Character Selector*.
  - Suporte futuro opcional a **Live2D** (com fallback estático em alta resolução e respeito a `prefers-reduced-motion`).
- **Implementação atual (`V2.2.0`):** Módulo `LAB-01` (**Character Collection**) incorporado nativamente via `src/lib/character-collection/`, `src/data/character-collection/sydney-smoke.ts` (derivado em fonte única de `src/data/characters.ts` e `src/data/gallery.ts`), `src/components/character-collection/CharacterCollectionApp.astro` e rotas `/character-collection/`, `/en/character-collection/` e `/ru/character-collection/`. Os flags futuros `layered2DReady` e `live2DReady` permanecem `false` até entrega de rigs homologados, preservando fallback estático em alta resolução e respeito a `prefers-reduced-motion`. Consulte [`CHARACTER_COLLECTION_INTEGRATION.md`](CHARACTER_COLLECTION_INTEGRATION.md).
