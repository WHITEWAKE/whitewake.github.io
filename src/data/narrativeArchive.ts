import type { Locale } from '../lib/localization';
import {
  DEFAULT_BLENDER_CLIP_CANDIDATES,
  type Archive3DAssetConfig,
  type ArchiveBookChapter,
  type ArchiveEditorialStatus,
} from '../lib/narrative-archive-3d';

export type ArchiveChapter = ArchiveBookChapter;

export interface ArchiveBookEntry {
  id: string;
  characterId: string;
  romanIndex: string;
  coverAsset: string;
  editorialStatus: ArchiveEditorialStatus;
  availableLocales: readonly Locale[];
  relatedNarrativeIds: readonly string[];
  status: 'unlocked' | 'locked';
  threeD?: Archive3DAssetConfig;
  localized: Record<
    Locale,
    {
      folioTitle: string;
      folioSubtitle: string;
      speciesAndWorld: string;
      synopsis: string;
    }
  >;
  chapters: readonly ArchiveChapter[];
}

export const NARRATIVE_ARCHIVE_BOOKS: readonly ArchiveBookEntry[] = [
  {
    id: 'sydney-smoke',
    characterId: 'sydney-smoke',
    romanIndex: 'I',
    coverAsset: '/assets/images/sydney.webp',
    editorialStatus: 'published',
    availableLocales: ['pt-BR', 'en', 'ru'],
    relatedNarrativeIds: [
      'rel-notion-sydney-dossier',
      'rel-medium-sydney-pt',
      'rel-medium-sydney-en',
    ],
    status: 'unlocked',
    threeD: {
      availability: 'pending-author-asset',
      modelPath: null,
      scale: { x: 1, y: 1, z: 1 },
      orientationEulerRad: { x: 0, y: 0, z: 0 },
      initialPosition: { x: 0, y: 0, z: 0 },
      camera: {
        libraryPosition: { x: 0, y: 0.45, z: 2.2 },
        libraryTarget: { x: 0, y: 0.12, z: 0 },
        readingPosition: { x: 0, y: 0.9, z: 0.72 },
        readingTarget: { x: 0, y: 0.05, z: 0 },
        fovDeg: 38,
        nearClip: 0.05,
        farClip: 40,
      },
      lighting: {
        atmosphere: 'obsidian-institutional',
        ambientColorHex: '#19191d',
        ambientIntensity: 0.55,
        keyLightColorHex: '#f5e4c3',
        keyLightIntensity: 1.65,
        keyLightPosition: { x: 1.4, y: 2.1, z: 1.8 },
        rimLightColorHex: '#d4af66',
        rimLightIntensity: 0.9,
        rimLightPosition: { x: -1.6, y: 1.3, z: -1.5 },
      },
      animations: { ...DEFAULT_BLENDER_CLIP_CANDIDATES },
      interaction: {
        supportsPointerDrag: true,
        supportsKeyboardTurn: true,
        allowSkipAnimation: true,
        transitionTimeoutMs: 1200,
      },
      fallback2D: {
        mode: '2d-html',
        preserveFullTextInDom: true,
        autoFallbackOnMissingClip: true,
        autoFallbackOnContextLoss: true,
      },
    },
    localized: {
      'pt-BR': {
        folioTitle: 'Arquivo I — Sydney Smoke',
        folioSubtitle: 'Registro inaugural de personagem · Leitura editorial 2D',
        speciesAndWorld: 'Elyren · Universo de Asterra',
        synopsis:
          'Dossiê canônico público dedicado à protagonista de WHITEWAKE, reunindo apenas elementos oficialmente liberados sobre sua aparência, identidade Elyren e manifestação de fumaça branca.',
      },
      en: {
        folioTitle: 'Archive I — Sydney Smoke',
        folioSubtitle: 'Inaugural Character Record · 2D Editorial Edition',
        speciesAndWorld: 'Elyren · Universe of Asterra',
        synopsis:
          'Approved public canonical dossier dedicated to the protagonist of WHITEWAKE, gathering verified public traits, Elyren lineage notes, and her white smoke manifestation.',
      },
      ru: {
        folioTitle: 'Архив I — Сидни Смоук',
        folioSubtitle: 'Первый архив персонажа · Редакционное издание 2D',
        speciesAndWorld: 'Элирен · Вселенная Астерры',
        synopsis:
          'Открытое каноническое досье протагонистки WHITEWAKE, объединяющее утверждённые сведения о внешности, принадлежности к виду Элирен и проявлении белого дыма.',
      },
    },
    chapters: [
      {
        id: 'identity-elyren',
        code: 'I',
        localized: {
          'pt-BR': {
            title: 'Identidade e Linhagem Elyren',
            summary: 'Fatos públicos elementares da protagonista e traços de sua espécie.',
            canonicalRef: 'Cânone público · Verbete Sydney Smoke',
            paragraphs: [
              'Sydney Smoke, de 21 anos, é a protagonista central de WHITEWAKE. Sua presença atravessa a atmosfera de fantasia sombria, mistério e horror metafísico ambientada no universo de Asterra.',
              'Pertencente à espécie Elyren, apresenta traços físicos distintivos consolidados nas ilustrações oficiais: cabelos branco-prateados em corte wolfcut curto, olhos dracônicos vermelho-âmbar, pequenas orelhas pontiagudas e ausência de chifres.',
              'Qualquer informação relativa ao seu passado profundo, genealogia reservada ou motivações internas permanece protegida até a publicação correspondente na obra literária.',
            ],
          },
          en: {
            title: 'Identity and Elyren Lineage',
            summary: 'Elementary public identity records and physical Elyren attributes.',
            canonicalRef: 'Public Canon · Sydney Smoke Entry',
            paragraphs: [
              'Sydney Smoke, age 21, stands at the center of WHITEWAKE. Her path navigates the questions of dark fantasy, mystery, and metaphysical horror rooted in the world of Asterra.',
              'Belonging to the Elyren species, she displays unmistakable public traits verified across official character sheets: a short silver-white wolfcut hairstyle, red-amber draconic eyes, small pointed ears, and the absence of horns.',
              'Details of her concealed history or deeper narrative revelations remain withheld to preserve the reading experience of the literary volumes.',
            ],
          },
          ru: {
            title: 'Личность и принадлежность к Элирен',
            summary: 'Базовые открытые сведения о протагонистке и признаках её вида.',
            canonicalRef: 'Открытый канон · Досье Сидни Смоук',
            paragraphs: [
              'Сидни Смоук (21 год) — центральная протагонистка WHITEWAKE, чья линия связывает атмосферу тёмного фэнтези, мистики и метафизического ужаса в мире Астерры.',
              'Она принадлежит к виду Элирен и обладает узнаваемыми открытыми чертами: короткими серебристо-белыми волосами (wolfcut), красно-янтарными драконьими глазами, небольшими заострёнными ушами и отсутствием рогов.',
              'Скрытые пласты её прошлого и ключевые сюжетные повороты преднамеренно не раскрываются до выхода соответствующих литературных публикаций.',
            ],
          },
        },
      },
      {
        id: 'white-smoke',
        code: 'II',
        localized: {
          'pt-BR': {
            title: 'A Manifestação da Fumaça Branca',
            summary: 'Registro aberto sobre o fenômeno visível associado à personagem.',
            canonicalRef: 'Fenômenos Sobrenaturais · Asterra',
            paragraphs: [
              'Entre os fenômenos sobrenaturais documentados no cânone público de Asterra, a habilidade conhecida de Sydney Smoke é a manifestação de fumaça branca.',
              'Nas composições visuais oficiais, fios tênues ou densos dessa fumaça acompanham movimentos precisos de sua mão ou se dissipam ao redor de sua silhueta em momentos de tensão.',
              'Os fundamentos metafísicos, limites e origens exatas desse fenômeno compõem parte essencial dos mistérios de WHITEWAKE e permanecem intencionalmente fora do arquivo aberto.',
            ],
          },
          en: {
            title: 'The Manifestation of White Smoke',
            summary: 'Verified public note on the supernatural phenomenon tied to Sydney.',
            canonicalRef: 'Supernatural Phenomena · Asterra',
            paragraphs: [
              'Within the approved public lore of Asterra, Sydney Smoke’s documented ability is the manifestation of white smoke.',
              'Across official artwork, threads of pale smoke rise around her raised hand or trail across twilight urban landscapes without explaining their underlying rules prematurely.',
              'The full metaphysical mechanics, origin, and price of this manifestation form a core narrative mystery kept strictly spoiler-free.',
            ],
          },
          ru: {
            title: 'Проявление белого дыма',
            summary: 'Открытые сведения о сверхъестественном явлении, связанном с героиней.',
            canonicalRef: 'Сверхъестественные явления · Астерра',
            paragraphs: [
              'Согласно открытому канону Астерры, известной способностью Сидни Смоук является проявление белого дыма.',
              'На официальных иллюстрациях струи белого дыма сопровождают движения её руки или рассеиваются вокруг фигуры в сумеречных сценах.',
              'Глубинная метафизическая природа, происхождение и пределы этого явления составляют важную часть загадки WHITEWAKE и сохраняются в тайне без спойлеров.',
            ],
          },
        },
      },
      {
        id: 'thematic-axes',
        code: 'III',
        localized: {
          'pt-BR': {
            title: 'Memória, Identidade e Existência',
            summary: 'Síntese temática da jornada literária em WHITEWAKE.',
            canonicalRef: 'Ensaio Introdutório · Medium Oficial',
            paragraphs: [
              'WHITEWAKE parte de uma inquietação fundadora: o que permanece quando a memória se fragmenta ou se perde? A partir dessa pergunta, memória, identidade e existência entrelaçam-se no destino da protagonista.',
              'O mundo de Asterra — descrito publicamente como um mundo sob duas luas — sustenta essa investigação por meio de civilizações, organizações e lacunas históricas deliberadamente encobertas.',
              'O Volume I, atualmente em desenvolvimento, consolidará a primeira etapa dessa travessia editorial sem divulgar datas ou sinopses antecipadas.',
            ],
          },
          en: {
            title: 'Memory, Identity and Existence',
            summary: 'Thematic foundation guiding Sydney Smoke inside Asterra.',
            canonicalRef: 'Introductory Essay · Official Medium',
            paragraphs: [
              'WHITEWAKE opens with a central question: what remains when memory fades or splinters? Memory, identity, and existence act as intertwined axes throughout the literary work.',
              'Set inside Asterra — a world beneath two moons — the setting grounds supernatural tension inside institutions, forgotten histories, and fragile human continuity.',
              'Volume I remains in active development, with official milestones published exclusively through verified WHITEWAKE channels.',
            ],
          },
          ru: {
            title: 'Память, идентичность и существование',
            summary: 'Ключевые тематические оси произведения во вселенной Астерры.',
            canonicalRef: 'Вводное эссе · Официальный Medium',
            paragraphs: [
              'В основе WHITEWAKE лежит вопрос о том, что остаётся от личности, когда память утрачивается или искажается. Память, идентичность и существование определяют внутреннюю логику повествования.',
              'Мир Астерры — мир под двумя лунами — объединяет тёмное фэнтези и метафизический ужас, где история и общественные структуры скрывают собственные разломы.',
              'Первый том находится в разработке; все официальные даты и подробности будут объявлены только через официальные каналы.',
            ],
          },
        },
      },
      {
        id: 'visual-insignias',
        code: 'IV',
        localized: {
          'pt-BR': {
            title: 'Dossiê Visual e Insígnias',
            summary: 'Codificação cromática e referências de figurino no acervo.',
            canonicalRef: 'Folha de Referência · Acervo Visual',
            paragraphs: [
              'Os estudos visuais de Sydney Smoke alternam entre vestimentas cerimoniais brancas, pretas e douradas — marcadas por ornamentos em cruz estelar nos ombros e cintura — e conjuntos urbanos contemporâneos em preto/âmbar, azul-petróleo/laranja ou branco/violeta.',
              'Todas as ilustrações catalogadas na Galeria Oficial preservam suas dimensões originais e estão vinculadas ao identificador estático desta edição do Narrative Archive.',
              'Em futuras atualizações (FASE 04+), este mesmo registro tipado conectará o leitor 2D em HTML ao objeto bibliográfico 3D carregado sob demanda.',
            ],
          },
          en: {
            title: 'Visual Dossier and Insignia',
            summary: 'Color discipline and wardrobe motifs documented in official sheets.',
            canonicalRef: 'Costume Reference · Visual Gallery',
            paragraphs: [
              'Official visual references contrast Sydney Smoke’s white, black, and gold ceremonial attire — detailed with celestial cross motifs and braided cords — with modern urban variants in black/amber, teal/orange, and white/violet.',
              'Every cataloged plate inside the Official Gallery preserves its natural composition and connects back to this accessible HTML dossier.',
              'Future milestones will layer an on-demand 3D book artifact onto this same data structure while keeping complete semantic reading text permanently accessible.',
            ],
          },
          ru: {
            title: 'Визуальное досье и инсигнии',
            summary: 'Цветовая палитра и ключевые мотивы костюмов в открытом архиве.',
            canonicalRef: 'Референс костюма · Официальная галерея',
            paragraphs: [
              'В официальных материалах сочетаются церемониальный бело-чёрно-золотой наряд со звёздчатыми орнаментами и более современные городские комплекты в чёрно-янтарной, бирюзово-оранжевой и бело-фиолетовой гамме.',
              'Все тринадцать иллюстраций в Официальной галерее сохраняют оригинальные пропорции и связаны с этим структурированным разделом.',
              'На следующих этапах (FASE 04+) та же модель данных позволит подключать 3D-модель фолианта по запросу без ущерба для доступного HTML-текста.',
            ],
          },
        },
      },
    ],
  },
] as const;

export function getPublishedArchiveBooks(): ArchiveBookEntry[] {
  return NARRATIVE_ARCHIVE_BOOKS.filter((book) => book.status === 'unlocked');
}

