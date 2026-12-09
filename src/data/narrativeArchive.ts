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
  coverThumbSrc: string;
  coverSrcSet: string;
  coverWidth: number;
  coverHeight: number;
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
    coverThumbSrc: '/assets/images/sydney-480.webp',
    coverSrcSet:
      '/assets/images/sydney-480.webp 480w, /assets/images/sydney-720.webp 720w, /assets/images/sydney-960.webp 960w, /assets/images/sydney.webp 1087w',
    coverWidth: 1087,
    coverHeight: 1447,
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
        folioSubtitle: 'Volume individual · Protagonista de WHITEWAKE',
        speciesAndWorld: 'Elyren · Asterra',
        synopsis:
          'Registros essenciais dedicados à protagonista de WHITEWAKE: sua identidade como Elyren, seus traços visuais e sua relação com a fumaça branca em Asterra.',
      },
      en: {
        folioTitle: 'Archive I — Sydney Smoke',
        folioSubtitle: 'Character Volume · Protagonist of WHITEWAKE',
        speciesAndWorld: 'Elyren · Asterra',
        synopsis:
          'Individual records dedicated to the protagonist of WHITEWAKE, gathering her Elyren identity, visual studies, and the manifestation of white smoke in Asterra.',
      },
      ru: {
        folioTitle: 'Архив I — Sydney Smoke',
        folioSubtitle: 'Том персонажа · Главная героиня WHITEWAKE',
        speciesAndWorld: 'Elyren · Asterra',
        synopsis:
          'Индивидуальные записи, посвящённые главной героине WHITEWAKE: её облику Elyren, визуальным материалам и проявлению белого дыма в Asterra.',
      },
    },
    chapters: [
      {
        id: 'identity-species',
        code: 'I',
        localized: {
          'pt-BR': {
            title: 'Identidade e espécie',
            summary: 'Presença de Sydney Smoke e os traços característicos dos Elyren.',
            canonicalRef: 'Registro I · Sydney Smoke',
            paragraphs: [
              'Sydney Smoke, de 21 anos, ocupa o centro de WHITEWAKE. Sua trajetória atravessa um mundo de fantasia sombria, mistério e horror metafísico em Asterra.',
              'Pertencente à espécie Elyren, apresenta cabelos branco-prateados em corte wolfcut curto, olhos dracônicos vermelho-âmbar, pequenas orelhas com extremidade superior discretamente pontiaguda e ausência de chifres.',
              'Cada detalhe de sua composição reflete o contraste entre lucidez e inquietação — uma figura que caminha por paisagens urbanas crepusculares e salões silenciosos em busca de sentido.',
            ],
          },
          en: {
            title: 'Identity and species',
            summary: 'Sydney Smoke’s presence and defining Elyren characteristics.',
            canonicalRef: 'Record I · Sydney Smoke',
            paragraphs: [
              'Sydney Smoke, twenty-one years old, stands at the center of WHITEWAKE. Her path winds through dark fantasy, mystery, and metaphysical horror across Asterra.',
              'Belonging to the Elyren species, she is distinguished by a short silver-white wolfcut, red-amber draconic eyes, small ears with subtly pointed tips, and the absence of horns.',
              'Every element of her presence reflects a tension between clarity and enigma — moving beneath twin moons and across silent chambers shaped by memory.',
            ],
          },
          ru: {
            title: 'Личность и вид',
            summary: 'Образ Sydney Smoke и характерные черты вида Elyren.',
            canonicalRef: 'Запись I · Sydney Smoke',
            paragraphs: [
              'Sydney Smoke (21 год) — центральная фигура WHITEWAKE. Её путь проходит через мир тёмного фэнтези, мистики и метафизического ужаса Asterra.',
              'Принадлежа к виду Elyren, она отличается короткими серебристо-белыми волосами в стрижке Wolfcut, красно-янтарными драконьими глазами, небольшими ушами со слегка заострёнными кончиками и отсутствием рогов.',
              'В её облике соединяются внутренняя собранность и тревожная тайна, сопровождающая её под двумя лунами и среди безмолвных залов.',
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
            summary: 'Um fenômeno silencioso associado diretamente à protagonista.',
            canonicalRef: 'Registro II · Fenômeno',
            paragraphs: [
              'Em meio aos fenômenos incomuns de Asterra, Sydney Smoke manifesta fios e véus de fumaça branca ao redor de suas mãos e contornos.',
              'Nas ilustrações da obra, a fumaça branca ora surge concentrada junto aos dedos erguidos, ora se dispersa pela penumbra noturna das vias urbanas.',
              'Sua natureza exata permanece envolta nas questões centrais da narrativa, entrelaçando memória e existência.',
            ],
          },
          en: {
            title: 'The Manifestation of White Smoke',
            summary: 'A quiet phenomenon intimately tied to Sydney Smoke.',
            canonicalRef: 'Record II · Phenomenon',
            paragraphs: [
              'Among the unexplained phenomena of Asterra, Sydney Smoke manifests drifting tendrils of white smoke rising from her raised hand and silhouette.',
              'Across official artworks, pale smoke gathers deliberately between her fingers or dissolves slowly through twilight streets.',
              'Its deeper significance remains woven into the central mystery connecting memory and existence in WHITEWAKE.',
            ],
          },
          ru: {
            title: 'Проявление белого дыма',
            summary: 'Необычное явление, неразрывно связанное с главной героиней.',
            canonicalRef: 'Запись II · Явление',
            paragraphs: [
              'Среди необъяснимых явлений Asterra особое место занимает способность Sydney Smoke вызывать струи и дымку белого дыма.',
              'На иллюстрациях белый дым то собирается у её поднятой руки, то рассеивается в вечерних сумерках среди городских огней.',
              'Смысл и происхождение этого явления вплетены в центральную загадку памяти и существования.',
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
            summary: 'Os três eixos que conduzem a travessia literária de WHITEWAKE.',
            canonicalRef: 'Registro III · A Obra',
            paragraphs: [
              'WHITEWAKE nasce de uma interrogação persistente: o que resta quando a memória se perde? A partir dessa pergunta, memória, identidade e existência entrelaçam-se no destino de Sydney.',
              'Ambientada em Asterra — um mundo sob duas luas — a obra observa cidades, ruínas e instituições humanas sob tensão metafísica constante.',
              'O Volume I, em desenvolvimento, inaugura a travessia literária desse universo.',
            ],
          },
          en: {
            title: 'Memory, Identity and Existence',
            summary: 'Three interlocking questions guiding WHITEWAKE.',
            canonicalRef: 'Record III · The Work',
            paragraphs: [
              'WHITEWAKE opens with a lingering question: what remains when memory is lost? Around it, memory, identity, and existence shape every step of Sydney’s journey.',
              'Set in Asterra — a world beneath two moons — the narrative moves between weathered chambers, sunlit squares, and monolithic horizons.',
              'Volume I, currently in development, marks the first literary chapter of this world.',
            ],
          },
          ru: {
            title: 'Память, идентичность и существование',
            summary: 'Три смысловые оси литературного мира WHITEWAKE.',
            canonicalRef: 'Запись III · Произведение',
            paragraphs: [
              'WHITEWAKE начинается с вопроса: что остаётся, когда память утрачена? Вокруг этого вопроса переплетаются память, идентичность и существование.',
              'Действие разворачивается в Asterra — мире под двумя лунами, где древние покои и современные улицы хранят следы неразгаданных событий.',
              'Volume I, находящийся в разработке, откроет первую крупную главу этой истории.',
            ],
          },
        },
      },
      {
        id: 'visual-insignias',
        code: 'IV',
        localized: {
          'pt-BR': {
            title: 'Estudos Visuais e Figurino',
            summary: 'Linguagem cromática e referências de vestuário de Sydney Smoke.',
            canonicalRef: 'Registro IV · Acervo',
            paragraphs: [
              'Os retratos e folhas de referência alternam o traje cerimonial branco, preto e dourado — marcado por insígnias em cruz estelar e cordões trançados — com vestimentas urbanas em preto/âmbar, azul-petróleo/laranja e branco/violeta.',
              'Reunido na Galeria Oficial e nos estudos do perfil individual, esse acervo preserva cada traço expressivo e peça de figurino concebida para a personagem.',
            ],
          },
          en: {
            title: 'Visual Studies and Attire',
            summary: 'Color discipline and wardrobe motifs across official plates.',
            canonicalRef: 'Record IV · Visual Archive',
            paragraphs: [
              'Official portraits and reference sheets alternate Sydney Smoke’s white, black, and gold ceremonial uniform — detailed with star-cross ornaments and braided cords — with modern urban studies in black/amber, teal/orange, and white/violet.',
              'Presented across her dedicated dossier and the Official Gallery, these artworks capture every nuance of posture, light, and attire.',
            ],
          },
          ru: {
            title: 'Визуальные этюды и костюм',
            summary: 'Цветовая палитра и ключевые мотивы образов Sydney Smoke.',
            canonicalRef: 'Запись IV · Собрание',
            paragraphs: [
              'В портретах и листах персонажа сочетаются церемониальный бело-чёрно-золотой наряд со звёздчатыми орнаментами и современные городские комплекты в чёрно-янтарной, бирюзово-оранжевой и бело-фиолетовой гамме.',
              'Собранные в индивидуальном профиле и Официальной галерее, эти работы передают характерный силуэт, взгляд и атмосферу героини.',
            ],
          },
        },
      },
    ],
  },
] as const;

export function filterPublishedArchiveBooks(
  entries: readonly ArchiveBookEntry[] = NARRATIVE_ARCHIVE_BOOKS
): ArchiveBookEntry[] {
  return entries.filter(
    (book) => book.status === 'unlocked' && book.editorialStatus === 'published'
  );
}

export function getPublishedArchiveBooks(): ArchiveBookEntry[] {
  return filterPublishedArchiveBooks(NARRATIVE_ARCHIVE_BOOKS);
}

export function getArchiveBookById(
  id: string,
  entries: readonly ArchiveBookEntry[] = NARRATIVE_ARCHIVE_BOOKS
): ArchiveBookEntry | undefined {
  return filterPublishedArchiveBooks(entries).find((book) => book.id === id);
}
