import { getCharacterById, type CharacterLocaleData } from '../characters';
import {
  getGalleryItems,
  getResponsiveImageSrcSet,
  getResponsiveThumbSrc,
  type GalleryItem,
} from '../gallery';
import { getLocalizedPath, type Locale } from '../../lib/localization';
import {
  COLLECTION_SCHEMA_VERSION,
  type ArchiveFilterCategory,
  type CharacterCollectionEntry,
  type CharacterVisualAsset,
} from '../../lib/character-collection/contracts/character';

const baseSydney = getCharacterById('sydney-smoke');
if (!baseSydney) {
  throw new Error('Canonical Sydney Smoke entry missing from src/data/characters.ts');
}

const galleryById = new Map<string, GalleryItem>(
  getGalleryItems()
    .filter((item) => /^img-(0[1-9]|1[0-2])$/.test(item.id))
    .map((item) => [item.id, item] as const)
);

function mapArchiveCategory(item: GalleryItem): Exclude<ArchiveFilterCategory, 'all'> {
  if (item.category === 'key-art') return 'key-art';
  if (item.id === 'img-03' || item.id === 'img-04') return 'sheets';
  if (item.id === 'img-06' || item.id === 'img-12') return 'manifestation';
  if (item.id === 'img-05' || item.id === 'img-09') return 'scenes';
  return 'portraits';
}

function toVisualAssetFromGallery(id: string): CharacterVisualAsset {
  const item = galleryById.get(id);
  if (!item) {
    throw new Error(`Required official artwork "${id}" missing from src/data/gallery.ts`);
  }
  const g = gcd(item.width, item.height);
  return {
    id: item.id,
    src: item.src,
    thumbSrc: getResponsiveThumbSrc(item.id, 640),
    srcset: getResponsiveImageSrcSet(item.id, item.width),
    width: item.width,
    height: item.height,
    aspectRatio: `${item.width / g}:${item.height / g}`,
    hasAlpha: false,
    displayMode: 'illustration',
    objectPosition: item.objectPosition,
    archiveCategory: mapArchiveCategory(item),
    editorialStatus: 'published',
    localized: {
      'pt-BR': {
        tag: item.localized['pt-BR'].tag,
        title: item.localized['pt-BR'].title,
        caption: item.localized['pt-BR'].caption,
        alt: item.localized['pt-BR'].alt,
      },
      en: {
        tag: item.localized.en.tag,
        title: item.localized.en.title,
        caption: item.localized.en.caption,
        alt: item.localized.en.alt,
      },
      ru: {
        tag: item.localized.ru.tag,
        title: item.localized.ru.title,
        caption: item.localized.ru.caption,
        alt: item.localized.ru.alt,
      },
    },
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function toCollectionLocale(
  src: CharacterLocaleData,
  manifTitle: string,
  manifSummary: string,
  manifDisclaimer: string
): CharacterCollectionEntry['localizedContent']['en'] {
  return {
    name: src.name,
    roleTitle: src.roleTitle,
    speciesLabel: src.speciesLabel,
    universeLabel: src.universeLabel,
    summary: src.summary,
    heroQuote: 'MEMORY · IDENTITY · EXISTENCE',
    manifestationTitle: manifTitle,
    manifestationSummary: manifSummary,
    manifestationDisclaimer: manifDisclaimer,
    facts: src.facts.map((f) => ({ id: f.id, label: f.label, value: f.value })),
    visualTags: src.visualTags,
  };
}

// Approved public GOLD visual assets (ART-01, ART-04.01, ART-02.01..05 + shared portal gallery img-01..12)
// Note: ART-03 conceptual candidates remain withheld per EDITORIAL_APPROVAL_REGISTER.json until author sign-off.
const APPROVED_STAGE_AND_EXPRESSION_ASSETS: readonly CharacterVisualAsset[] = [
  {
    id: 'art01-ceremonial',
    src: '/assets/character-collection/sydney-smoke/sprites/art01-ceremonial-1200w.webp',
    thumbSrc: '/assets/character-collection/sydney-smoke/sprites/art01-ceremonial-260w.webp',
    srcset:
      '/assets/character-collection/sydney-smoke/sprites/art01-ceremonial-260w.webp 260w, /assets/character-collection/sydney-smoke/sprites/art01-ceremonial-500w.webp 500w, /assets/character-collection/sydney-smoke/sprites/art01-ceremonial-800w.webp 800w, /assets/character-collection/sydney-smoke/sprites/art01-ceremonial-1200w.webp 1200w',
    width: 1200,
    height: 2160,
    aspectRatio: '5:9',
    hasAlpha: true,
    displayMode: 'transparent-sprite',
    anchors: {
      canvasAspectRatio: '5:9',
      bbox: [340, 180, 1659, 3420],
      headCenter: { x: 0.5, y: 0.167 },
      eyeLine: { y: 0.1625 },
      bodyCenter: { x: 0.5, y: 0.464 },
      groundLine: { y: 0.95 },
    },
    objectPosition: '50% 50%',
    archiveCategory: 'portraits',
    editorialStatus: 'published',
    localized: {
      'pt-BR': {
        tag: 'SPRITE PRINCIPAL · CERIMONIAL',
        title: 'Traje Cerimonial (Corpo Inteiro)',
        caption: 'Sprite transparente oficial de Sydney Smoke em uniforme branco, preto e dourado',
        alt: 'Sprite transparente de corpo inteiro de Sydney Smoke em traje cerimonial branco, preto e dourado',
      },
      en: {
        tag: 'PRIMARY SPRITE · CEREMONIAL',
        title: 'Ceremonial Attire (Full Body)',
        caption: 'Official transparent full-body sprite of Sydney Smoke in white, black and gold attire',
        alt: 'Transparent full-body character sprite of Sydney Smoke in white, black and gold ceremonial attire',
      },
      ru: {
        tag: 'ОСНОВНОЙ СПРАЙТ · ПАРАДНЫЙ',
        title: 'Церемониальный костюм (в полный рост)',
        caption: 'Официальный прозрачный спрайт Sydney Smoke в белом, чёрном и золотом костюме',
        alt: 'Прозрачный полноростовой спрайт Sydney Smoke в белом, чёрном и золотом церемониальном костюме',
      },
    },
  },
  {
    id: 'art04-manifestation',
    src: '/assets/character-collection/sydney-smoke/sprites/art04-manifestation-1200w.webp',
    thumbSrc: '/assets/character-collection/sydney-smoke/sprites/art04-manifestation-260w.webp',
    srcset:
      '/assets/character-collection/sydney-smoke/sprites/art04-manifestation-260w.webp 260w, /assets/character-collection/sydney-smoke/sprites/art04-manifestation-500w.webp 500w, /assets/character-collection/sydney-smoke/sprites/art04-manifestation-800w.webp 800w, /assets/character-collection/sydney-smoke/sprites/art04-manifestation-1200w.webp 1200w',
    width: 1200,
    height: 2160,
    aspectRatio: '5:9',
    hasAlpha: true,
    displayMode: 'transparent-sprite',
    anchors: {
      canvasAspectRatio: '5:9',
      bbox: [186, 180, 1620, 3420],
      headCenter: { x: 0.5, y: 0.167 },
      eyeLine: { y: 0.1625 },
      bodyCenter: { x: 0.5, y: 0.464 },
      groundLine: { y: 0.95 },
      handOrigin: { x: 0.1827, y: 0.2223 },
      faceProtectionArea: { x: 0.5, y: 0.167, rx: 0.18, ry: 0.14 },
      foregroundSafeArea: { xMin: 0.05, xMax: 0.95, yMin: 0.52, yMax: 0.96 },
    },
    objectPosition: '50% 50%',
    archiveCategory: 'manifestation',
    editorialStatus: 'published',
    localized: {
      'pt-BR': {
        tag: 'MANIFESTAÇÃO · FUMAÇA BRANCA',
        title: 'Evocação da Fumaça Branca (Palco Dinâmico)',
        caption: 'Sprite limpo com palma direita elevada calibrada para composição multicamada da Fumaça Branca',
        alt: 'Sprite transparente de Sydney Smoke com mão direita elevada evocando camadas animadas de Fumaça Branca',
      },
      en: {
        tag: 'MANIFESTATION · WHITE SMOKE',
        title: 'White Smoke Manifestation (Interactive Stage)',
        caption: 'Clean standing sprite with raised right palm calibrated for real-time layered White Smoke compositing',
        alt: 'Transparent full-body sprite of Sydney Smoke with raised right hand manifesting animated White Smoke',
      },
      ru: {
        tag: 'ПРОЯВЛЕНИЕ · БЕЛЫЙ ДЫМ',
        title: 'Проявление белого дыма (интерактивная сцена)',
        caption: 'Чистый спрайт с поднятой правой ладонью, откалиброванный для многослойного белого дыма',
        alt: 'Прозрачный спрайт Sydney Smoke с поднятой правой рукой для анимации белого дыма',
      },
    },
  },
  {
    id: 'art02-neutral',
    src: '/assets/character-collection/sydney-smoke/expressions/art02-neutral-1024w.webp',
    thumbSrc: '/assets/character-collection/sydney-smoke/expressions/art02-neutral-240w.webp',
    srcset:
      '/assets/character-collection/sydney-smoke/expressions/art02-neutral-240w.webp 240w, /assets/character-collection/sydney-smoke/expressions/art02-neutral-640w.webp 640w, /assets/character-collection/sydney-smoke/expressions/art02-neutral-1024w.webp 1024w',
    width: 1024,
    height: 1024,
    aspectRatio: '1:1',
    hasAlpha: true,
    displayMode: 'expression-portrait',
    objectPosition: '50% 42%',
    archiveCategory: 'portraits',
    editorialStatus: 'published',
    localized: {
      'pt-BR': {
        tag: 'EXPRESSÃO 01 · NEUTRA',
        title: 'Neutra',
        caption: 'Expressão padrão de referência com olhar atento e confiança contida',
        alt: 'Retrato transparente de Sydney Smoke com expressão neutra serena',
      },
      en: {
        tag: 'EXPRESSION 01 · NEUTRAL',
        title: 'Neutral Confidence',
        caption: 'Primary baseline expression with steady gaze and calm composure',
        alt: 'Transparent facial portrait of Sydney Smoke with a calm neutral expression',
      },
      ru: {
        tag: 'ЭМОЦИЯ 01 · НЕЙТРАЛЬНАЯ',
        title: 'Спокойная уверенность',
        caption: 'Базовое выражение лица с внимательным и сдержанным взглядом',
        alt: 'Прозрачный портрет Sydney Smoke со спокойным нейтральным выражением лица',
      },
    },
  },
  {
    id: 'art02-calm',
    src: '/assets/character-collection/sydney-smoke/expressions/art02-calm-1024w.webp',
    thumbSrc: '/assets/character-collection/sydney-smoke/expressions/art02-calm-240w.webp',
    srcset:
      '/assets/character-collection/sydney-smoke/expressions/art02-calm-240w.webp 240w, /assets/character-collection/sydney-smoke/expressions/art02-calm-640w.webp 640w, /assets/character-collection/sydney-smoke/expressions/art02-calm-1024w.webp 1024w',
    width: 1024,
    height: 1024,
    aspectRatio: '1:1',
    hasAlpha: true,
    displayMode: 'expression-portrait',
    objectPosition: '50% 42%',
    archiveCategory: 'portraits',
    editorialStatus: 'published',
    localized: {
      'pt-BR': {
        tag: 'EXPRESSÃO 02 · SERENA',
        title: 'Serena',
        caption: 'Pálpebras suavizadas e serenidade tranquila',
        alt: 'Retrato transparente de Sydney Smoke com expressão calma e serena',
      },
      en: {
        tag: 'EXPRESSION 02 · CALM',
        title: 'Calm',
        caption: 'Softened eyelids and tranquil composure',
        alt: 'Transparent facial portrait of Sydney Smoke with a calm serene expression',
      },
      ru: {
        tag: 'ЭМОЦИЯ 02 · СПОКОЙСТВИЕ',
        title: 'Умиротворение',
        caption: 'Мягкий прищур и безмятежное спокойствие',
        alt: 'Прозрачный портрет Sydney Smoke со спокойным умиротворённым выражением',
      },
    },
  },
  {
    id: 'art02-guarded',
    src: '/assets/character-collection/sydney-smoke/expressions/art02-guarded-1024w.webp',
    thumbSrc: '/assets/character-collection/sydney-smoke/expressions/art02-guarded-240w.webp',
    srcset:
      '/assets/character-collection/sydney-smoke/expressions/art02-guarded-240w.webp 240w, /assets/character-collection/sydney-smoke/expressions/art02-guarded-640w.webp 640w, /assets/character-collection/sydney-smoke/expressions/art02-guarded-1024w.webp 1024w',
    width: 1024,
    height: 1024,
    aspectRatio: '1:1',
    hasAlpha: true,
    displayMode: 'expression-portrait',
    objectPosition: '50% 42%',
    archiveCategory: 'portraits',
    editorialStatus: 'published',
    localized: {
      'pt-BR': {
        tag: 'EXPRESSÃO 03 · CAUTELOSA',
        title: 'Cautelosa',
        caption: 'Reserva controlada e vigilância moderada no olhar',
        alt: 'Retrato transparente de Sydney Smoke com expressão cautelosa e reservada',
      },
      en: {
        tag: 'EXPRESSION 03 · GUARDED',
        title: 'Guarded',
        caption: 'Measured reserve and attentive caution',
        alt: 'Transparent facial portrait of Sydney Smoke with a guarded expression',
      },
      ru: {
        tag: 'ЭМОЦИЯ 03 · НАСТОРОЖЁННОСТЬ',
        title: 'Сдержанность',
        caption: 'Осторожная внимательность и эмоциональная закрытость',
        alt: 'Прозрачный портрет Sydney Smoke с насторожённым взглядом',
      },
    },
  },
  {
    id: 'art02-sharp-gaze',
    src: '/assets/character-collection/sydney-smoke/expressions/art02-sharp-gaze-1024w.webp',
    thumbSrc: '/assets/character-collection/sydney-smoke/expressions/art02-sharp-gaze-240w.webp',
    srcset:
      '/assets/character-collection/sydney-smoke/expressions/art02-sharp-gaze-240w.webp 240w, /assets/character-collection/sydney-smoke/expressions/art02-sharp-gaze-640w.webp 640w, /assets/character-collection/sydney-smoke/expressions/art02-sharp-gaze-1024w.webp 1024w',
    width: 1024,
    height: 1024,
    aspectRatio: '1:1',
    hasAlpha: true,
    displayMode: 'expression-portrait',
    objectPosition: '50% 42%',
    archiveCategory: 'portraits',
    editorialStatus: 'published',
    localized: {
      'pt-BR': {
        tag: 'EXPRESSÃO 04 · OLHAR PENETRANTE',
        title: 'Olhar Penetrante',
        caption: 'Determinação firme, precisão visual e postura incisiva',
        alt: 'Retrato transparente de Sydney Smoke com olhar penetrante e determinado',
      },
      en: {
        tag: 'EXPRESSION 04 · SHARP GAZE',
        title: 'Sharp Gaze',
        caption: 'Resolute focus and commanding poise',
        alt: 'Transparent facial portrait of Sydney Smoke with a sharp determined gaze',
      },
      ru: {
        tag: 'ЭМОЦИЯ 04 · ПРОНИЦАТЕЛЬНЫЙ ВЗГЛЯД',
        title: 'Острый взгляд',
        caption: 'Решительность, высокая концентрация и твёрдость',
        alt: 'Прозрачный портрет Sydney Smoke с проницательным решительным взглядом',
      },
    },
  },
  {
    id: 'art02-soft-smile',
    src: '/assets/character-collection/sydney-smoke/expressions/art02-soft-smile-1024w.webp',
    thumbSrc: '/assets/character-collection/sydney-smoke/expressions/art02-soft-smile-240w.webp',
    srcset:
      '/assets/character-collection/sydney-smoke/expressions/art02-soft-smile-240w.webp 240w, /assets/character-collection/sydney-smoke/expressions/art02-soft-smile-640w.webp 640w, /assets/character-collection/sydney-smoke/expressions/art02-soft-smile-1024w.webp 1024w',
    width: 1024,
    height: 1024,
    aspectRatio: '1:1',
    hasAlpha: true,
    displayMode: 'expression-portrait',
    objectPosition: '50% 42%',
    archiveCategory: 'portraits',
    editorialStatus: 'published',
    localized: {
      'pt-BR': {
        tag: 'EXPRESSÃO 05 · SORRISO SUAVE',
        title: 'Sorriso Suave',
        caption: 'Acolhimento discreto preservando os caninos Elyren característicos',
        alt: 'Retrato transparente de Sydney Smoke com sorriso suave e acolhedor',
      },
      en: {
        tag: 'EXPRESSION 05 · SOFT SMILE',
        title: 'Soft Smile',
        caption: 'Gentle warmth revealing subtle canonical Elyren canines',
        alt: 'Transparent facial portrait of Sydney Smoke with a soft warm smile',
      },
      ru: {
        tag: 'ЭМОЦИЯ 05 · ЛЁГКАЯ УЛЫБКА',
        title: 'Мягкая улыбка',
        caption: 'Сдержанное тепло с деликатным акцентом на клыках Elyren',
        alt: 'Прозрачный портрет Sydney Smoke с мягкой тёплой улыбкой',
      },
    },
  },
];

const PORTAL_GALLERY_ASSETS: readonly CharacterVisualAsset[] = [
  'img-01',
  'img-02',
  'img-03',
  'img-04',
  'img-05',
  'img-06',
  'img-07',
  'img-08',
  'img-09',
  'img-10',
  'img-11',
  'img-12',
].map((id) => toVisualAssetFromGallery(id));

export const SYDNEY_SMOKE_COLLECTION_ENTRY: CharacterCollectionEntry = {
  schemaVersion: COLLECTION_SCHEMA_VERSION,
  id: baseSydney.id,
  slug: baseSydney.slug,
  publicationStatus: baseSydney.status,
  identity: {
    codeName: 'ELYREN // 01',
    canonicalName: baseSydney.locales.en.name,
    species: baseSydney.locales.en.speciesLabel,
    universe: baseSydney.locales.en.universeLabel,
    portalProfileUrl: baseSydney.profileRoutes as Record<Locale, string>,
  },
  localizedContent: {
    'pt-BR': toCollectionLocale(
      baseSydney.locales['pt-BR'],
      'Manifestação de Fumaça Branca',
      'A fumaça branca constitui a manifestação pública mais distinta associada a Sydney Smoke, registrada nas artes oficiais enquanto evoca fios claros que se dispersam ao redor de sua presença.',
      'Efeitos de partículas e neblina nesta cena representam composição ambiental estilística da interface — não constituem simulação física ou demonstração de acontecimentos narrativos inéditos.'
    ),
    en: toCollectionLocale(
      baseSydney.locales.en,
      'White Smoke Manifestation',
      'White smoke stands as the signature public manifestation associated with Sydney Smoke, emerging as luminous pale wisps around her posture in official visual works.',
      'Atmospheric fog and floating wisps represent stylized UI composition—neither narrative spoilers nor unrevealed lore mechanics.'
    ),
    ru: toCollectionLocale(
      baseSydney.locales.ru,
      'Проявление белого дыма',
      'Белый дым — наиболее узнаваемое публичное проявление Sydney Smoke, запечатлённое на официальных иллюстрациях в виде светлых вьющихся нитей вокруг её фигуры.',
      'Частицы и дымка на экране служат художественной атмосферной композицией интерфейса и не раскрывают неопубликованных сюжетных подробностей.'
    ),
  },
  appearance: {
    palette: [
      {
        hex: '#EAEAF0',
        role: { 'pt-BR': 'Cabelos branco-prateados', en: 'Silver-white hair', ru: 'Серебристо-белые волосы' },
      },
      {
        hex: '#D9531E',
        role: { 'pt-BR': 'Íris vermelho-âmbar', en: 'Red-amber iris', ru: 'Красно-янтарная радужка' },
      },
      {
        hex: '#F5F3EF',
        role: { 'pt-BR': 'Marfim cerimonial', en: 'Ceremonial ivory', ru: 'Парадный светлый тон' },
      },
      {
        hex: '#121215',
        role: { 'pt-BR': 'Obsidiana profunda', en: 'Deep obsidian', ru: 'Глубокий обсидиан' },
      },
      {
        hex: '#BFA06A',
        role: { 'pt-BR': 'Ouro institucional', en: 'Institutional gold', ru: 'Институциональное золото' },
      },
    ],
    focusPoints: [
      {
        id: 'hair-wolfcut',
        assetId: 'art02-neutral',
        focusXPercent: 50,
        focusYPercent: 32,
        recommendedZoom: 1.55,
        maxSafeZoom: 2.2,
        localized: {
          'pt-BR': {
            title: 'Cabelos Branco-Prateados · Wolfcut Curto',
            subtitle: 'Camadas repicadas em retrato alinhado',
            detail:
              'Mechas branco-prateadas com corte wolfcut curto repicado que emolduram o rosto preservando a visualização das orelhas Elyren.',
            zoomNote: 'Enquadramento controlado 1,55× sobre retrato alinhado.',
          },
          en: {
            title: 'Silver-White Hair · Short Wolfcut',
            subtitle: 'Layered framing on aligned portrait',
            detail:
              'Layered silver-white short wolfcut framing Sydney’s temples while keeping the compact Elyren ears unobstructed.',
            zoomNote: 'Controlled 1.55× framing over aligned portrait.',
          },
          ru: {
            title: 'Серебристо-белые волосы · Короткий Wolfcut',
            subtitle: 'Многослойная текстура прядей',
            detail:
              'Серебристо-белые пряди с рваной текстурой обрамляют лицо, не скрывая компактные уши Elyren.',
            zoomNote: 'Контролируемое приближение 1,55× на выровненном портрете.',
          },
        },
      },
      {
        id: 'draconic-eyes',
        assetId: 'img-03',
        focusXPercent: 85,
        focusYPercent: 18,
        recommendedZoom: 2.1,
        maxSafeZoom: 2.6,
        localized: {
          'pt-BR': {
            title: 'Olhos Dracônicos Vermelho-Âmbar',
            subtitle: 'Pupila vertical canônica em detalhe',
            detail:
              'Degradê ígneo entre vermelho intenso e âmbar luminoso com pupila vertical escura registrada na folha de anatomia.',
            zoomNote: 'Quadro superior direito da folha oficial 1254×1254 (ampliação segura 2,1×).',
          },
          en: {
            title: 'Draconic Red-Amber Eyes',
            subtitle: 'Canonical vertical-slit iris study',
            detail:
              'Luminous red-to-amber gradient with a sharp vertical pupil documented on the official trait sheet.',
            zoomNote: 'Top-right inset of the official 1254×1254 anatomy sheet (2.1× safe zoom).',
          },
          ru: {
            title: 'Драконьи красно-янтарные глаза',
            subtitle: 'Канонический крупный план радужки',
            detail:
              'Красно-янтарный градиент и вертикальный зрачок, зафиксированные на официальном листе внешности.',
            zoomNote: 'Верхний правый фрагмент официального листа 1254×1254 (2,1× без потери чёткости).',
          },
        },
      },
      {
        id: 'elyren-ears',
        assetId: 'img-03',
        focusXPercent: 85,
        focusYPercent: 50,
        recommendedZoom: 2.15,
        maxSafeZoom: 2.6,
        localized: {
          'pt-BR': {
            title: 'Orelhas Elyren Compactas',
            subtitle: 'Extremidade superior pontiaguda · Sem chifres',
            detail:
              'Pequenas orelhas próximas ao crânio com ponta superior discretamente afilada para cima, distintas de orelhas élficas longas e sem presença de chifres.',
            zoomNote: 'Quadro central direito da folha oficial 1254×1254 (2,15×).',
          },
          en: {
            title: 'Compact Elyren Ears',
            subtitle: 'Upward pointed tip · Absence of horns',
            detail:
              'Small, compact ears resting close to the head with an upward-tapered upper tip—strictly distinct from elongated elven ears and without horns.',
            zoomNote: 'Middle-right inset of the official 1254×1254 anatomy sheet (2.15×).',
          },
          ru: {
            title: 'Компактные уши Elyren',
            subtitle: 'Заострённый верхний кончик · Без рогов',
            detail:
              'Небольшие уши с аккуратно заострённым вверх кончиком — принципиально отличаются от длинных эльфийских ушей; рога отсутствуют.',
            zoomNote: 'Средний правый фрагмент официального листа 1254×1254 (2,15×).',
          },
        },
      },
      {
        id: 'full-silhouette',
        assetId: 'art01-ceremonial',
        focusXPercent: 50,
        focusYPercent: 48,
        recommendedZoom: 1.0,
        maxSafeZoom: 2.2,
        localized: {
          'pt-BR': {
            title: 'Silhueta de Corpo Inteiro (1,59 m)',
            subtitle: 'Proporções e postura oficiais',
            detail:
              'Apresentação integral em sprite transparente do traje cerimonial branco, preto e dourado com proporções canônicas de 1,59 m.',
            zoomNote: 'Enquadramento integral alinhado em proporção 5:9.',
          },
          en: {
            title: 'Full-Body Silhouette (1.59 m)',
            subtitle: 'Official proportions and posture',
            detail:
              'Complete transparent full-body presentation of the white, black and gold ceremonial attire at 1.59 m proportions.',
            zoomNote: 'Aligned full-length 5:9 transparent presentation.',
          },
          ru: {
            title: 'Силуэт в полный рост (1,59 м)',
            subtitle: 'Официальные пропорции и осанка',
            detail:
              'Полноростовой прозрачный спрайт парадного белого с чёрным и золотым костюма с каноническими пропорциями.',
            zoomNote: 'Выровненная полноростовая сцена 5:9.',
          },
        },
      },
      {
        id: 'three-view-sheet',
        assetId: 'img-04',
        focusXPercent: 50,
        focusYPercent: 50,
        recommendedZoom: 1.0,
        maxSafeZoom: 2.4,
        localized: {
          'pt-BR': {
            title: 'Folha Ortográfica (3 Vistas)',
            subtitle: 'Frente, perfil lateral e dorso do figurino',
            detail:
              'Referência completa de construção do uniforme cerimonial, mantendo alinhamento proporcional entre todas as vistas e emblema no ombro.',
            zoomNote: 'Prancha completa em alta resolução (1535×1024).',
          },
          en: {
            title: 'Three-View Model Sheet',
            subtitle: 'Front, side profile, and back costume construction',
            detail:
              'Complete structural reference preserving emblem placement, seam lines, and proportions across three orthographic angles.',
            zoomNote: 'Full high-resolution reference sheet (1535×1024).',
          },
          ru: {
            title: 'Ортографический лист (3 ракурса)',
            subtitle: 'Вид спереди, профиль и вид со спины',
            detail:
              'Полный конструктивный референс костюма с точным расположением наплечной эмблемы, швов и пропорций.',
            zoomNote: 'Полный лист в высоком разрешении (1535×1024).',
          },
        },
      },
    ],
  },
  visualAssets: [...APPROVED_STAGE_AND_EXPRESSION_ASSETS, ...PORTAL_GALLERY_ASSETS],
  wardrobe: [
    {
      id: 'ceremonial-white-gold',
      category: 'ceremonial',
      editorialStatus: 'published',
      presentationKind: 'interactive-sprite',
      primaryAssetId: 'art01-ceremonial',
      referenceArtworkId: 'img-04',
      paletteSwatches: ['#F5F3EF', '#121215', '#BFA06A'],
      isDefault: true,
      poses: [
        {
          id: 'pose-sprite-ceremonial',
          assetId: 'art01-ceremonial',
          framingKind: 'full-body',
          localized: {
            'pt-BR': { label: 'Sprite no Palco' },
            en: { label: 'Stage Sprite' },
            ru: { label: 'Спрайт сцены' },
          },
        },
        {
          id: 'pose-portrait',
          assetId: 'img-02',
          framingKind: 'portrait',
          localized: {
            'pt-BR': { label: 'Retrato Oficial' },
            en: { label: 'Official Portrait' },
            ru: { label: 'Офиц. портрет' },
          },
        },
        {
          id: 'pose-sheet',
          assetId: 'img-04',
          framingKind: 'reference-sheet',
          localized: {
            'pt-BR': { label: 'Três Vistas' },
            en: { label: 'Three Views' },
            ru: { label: 'Три ракурса' },
          },
        },
        {
          id: 'pose-staircase',
          assetId: 'img-08',
          framingKind: 'portrait',
          localized: {
            'pt-BR': { label: 'Escadaria' },
            en: { label: 'Staircase' },
            ru: { label: 'На лестнице' },
          },
        },
        {
          id: 'pose-grand-hall',
          assetId: 'img-11',
          framingKind: 'portrait',
          localized: {
            'pt-BR': { label: 'Saguão' },
            en: { label: 'Grand Hall' },
            ru: { label: 'В зале' },
          },
        },
      ],
      localized: {
        'pt-BR': {
          name: 'Traje Cerimonial',
          description:
            'Indumentária cerimonial canônica branca, preta e dourada documentada na folha de três vistas e retratos oficiais.',
          paletteNote: 'Branco-marfim · Obsidiana · Ouro metálico',
        },
        en: {
          name: 'Ceremonial Attire',
          description:
            'Canonical white, black and gold ceremonial attire documented on the three-view model sheet and official portraits.',
          paletteNote: 'Ivory white · Obsidian · Metallic gold',
        },
        ru: {
          name: 'Церемониальный костюм',
          description:
            'Канонический парадный костюм в белом, чёрном и золотом цветах по официальному референс-листу.',
          paletteNote: 'Слоновая кость · Обсидиан · Золотая отделка',
        },
      },
    },
    {
      id: 'urban-black-amber',
      category: 'streetwear',
      editorialStatus: 'published',
      presentationKind: 'official-illustration',
      primaryAssetId: 'img-07',
      referenceArtworkId: 'img-07',
      paletteSwatches: ['#18181D', '#E8DFCF', '#D99B38'],
      poses: [
        {
          id: 'pose-urban',
          assetId: 'img-07',
          framingKind: 'portrait',
          localized: {
            'pt-BR': { label: 'Ilustração Oficial' },
            en: { label: 'Official Illustration' },
            ru: { label: 'Официальный арт' },
          },
        },
      ],
      localized: {
        'pt-BR': {
          name: 'Preto e Âmbar',
          description:
            'Conjunto contemporâneo em jaqueta estruturada preta e acentos âmbar registrado na ilustração oficial (img-07).',
          paletteNote: 'Preto · Creme · Âmbar',
        },
        en: {
          name: 'Black & Amber',
          description:
            'Contemporary streetwear pairing a tailored black jacket and amber highlights preserved in official artwork (img-07).',
          paletteNote: 'Black · Cream · Amber',
        },
        ru: {
          name: 'Чёрный и Янтарь',
          description:
            'Современный городской комплект с чёрной курткой и янтарными деталями из официальной иллюстрации (img-07).',
          paletteNote: 'Чёрный · Кремовый · Янтарный',
        },
      },
    },
    {
      id: 'walkway-teal-orange',
      category: 'technical',
      editorialStatus: 'published',
      presentationKind: 'official-illustration',
      primaryAssetId: 'img-10',
      referenceArtworkId: 'img-10',
      paletteSwatches: ['#1B5E68', '#2A2D34', '#E57A35'],
      poses: [
        {
          id: 'pose-walkway',
          assetId: 'img-10',
          framingKind: 'portrait',
          localized: {
            'pt-BR': { label: 'Ilustração Oficial' },
            en: { label: 'Official Illustration' },
            ru: { label: 'Официальный арт' },
          },
        },
      ],
      localized: {
        'pt-BR': {
          name: 'Azul-petróleo e Laranja',
          description:
            'Jaqueta curta azul-petróleo com forro e tiras em laranja contrastante preservada em sua ilustração oficial (img-10).',
          paletteNote: 'Azul-petróleo · Grafite · Laranja',
        },
        en: {
          name: 'Teal & Orange',
          description:
            'Cropped teal technical jacket accented with crisp orange lining preserved in its original artwork (img-10).',
          paletteNote: 'Deep teal · Graphite · Orange',
        },
        ru: {
          name: 'Бирюза и Оранжевый',
          description:
            'Укороченная бирюзовая куртка с оранжевой подкладкой из официальной иллюстрации (img-10).',
          paletteNote: 'Бирюзовый · Графит · Оранжевый',
        },
      },
    },
    {
      id: 'twilight-white-violet',
      category: 'technical',
      editorialStatus: 'published',
      presentationKind: 'official-illustration',
      primaryAssetId: 'img-12',
      referenceArtworkId: 'img-12',
      paletteSwatches: ['#F2F1F7', '#7A56B8', '#14141A'],
      poses: [
        {
          id: 'pose-twilight',
          assetId: 'img-12',
          framingKind: 'portrait',
          localized: {
            'pt-BR': { label: 'Ilustração Oficial' },
            en: { label: 'Official Illustration' },
            ru: { label: 'Официальный арт' },
          },
        },
      ],
      localized: {
        'pt-BR': {
          name: 'Branco e Violeta',
          description:
            'Jaqueta branca e violeta com fivelas escuras apresentada na composição noturna oficial (img-12).',
          paletteNote: 'Branco · Violeta · Obsidiana',
        },
        en: {
          name: 'White & Violet',
          description:
            'White and violet ensemble with dark straps presented in the official twilight artwork (img-12).',
          paletteNote: 'White · Violet · Obsidian',
        },
        ru: {
          name: 'Белый и Фиолетовый',
          description:
            'Бело-фиолетовая куртка с тёмными пряжками из вечерней официальной иллюстрации (img-12).',
          paletteNote: 'Белый · Фиолетовый · Обсидиан',
        },
      },
    },
    {
      id: 'manifestation-dark-gold',
      category: 'manifestation',
      editorialStatus: 'published',
      presentationKind: 'official-illustration',
      primaryAssetId: 'img-06',
      referenceArtworkId: 'img-06',
      paletteSwatches: ['#EFECE6', '#1B1B20', '#C6A366'],
      poses: [
        {
          id: 'pose-smoke',
          assetId: 'img-06',
          framingKind: 'portrait',
          localized: {
            'pt-BR': { label: 'Ilustração Oficial' },
            en: { label: 'Official Illustration' },
            ru: { label: 'Официальный арт' },
          },
        },
      ],
      localized: {
        'pt-BR': {
          name: 'Traje Branco e Preto (Ilustração)',
          description:
            'Indumentária registrada na ilustração oficial da Manifestação da Fumaça Branca (img-06), preservada em seu formato artístico integral.',
          paletteNote: 'Branco · Preto · Trança dourada',
        },
        en: {
          name: 'White & Black Wrapped Attire (Artwork)',
          description:
            'Attire documented in the Manifestation of White Smoke illustration (img-06), preserved in its original full artwork format.',
          paletteNote: 'White · Charcoal · Braided gold',
        },
        ru: {
          name: 'Бело-чёрный костюм (иллюстрация)',
          description:
            'Костюм с перекрёстными лентами и золотым плетением, сохранённый в формате официальной иллюстрации (img-06).',
          paletteNote: 'Белый · Угольный · Золотое плетение',
        },
      },
    },
  ],
  expressions: [
    {
      id: 'neutral',
      editorialStatus: 'published',
      assetId: 'art02-neutral',
      localized: {
        'pt-BR': { name: 'Neutra', description: 'Olhar atento e serenidade natural' },
        en: { name: 'Neutral', description: 'Steady gaze and composed focus' },
        ru: { name: 'Нейтральная', description: 'Внимательный и спокойный взгляд' },
      },
    },
    {
      id: 'calm',
      editorialStatus: 'published',
      assetId: 'art02-calm',
      localized: {
        'pt-BR': { name: 'Serena', description: 'Relaxamento sereno das feições' },
        en: { name: 'Calm', description: 'Softened repose and quiet ease' },
        ru: { name: 'Спокойная', description: 'Мягкое умиротворённое выражение' },
      },
    },
    {
      id: 'guarded',
      editorialStatus: 'published',
      assetId: 'art02-guarded',
      localized: {
        'pt-BR': { name: 'Cautelosa', description: 'Reserva emocional e cautela discreta' },
        en: { name: 'Guarded', description: 'Measured caution and quiet reserve' },
        ru: { name: 'Насторожённая', description: 'Сдержанная насторожённость' },
      },
    },
    {
      id: 'sharp-gaze',
      editorialStatus: 'published',
      assetId: 'art02-sharp-gaze',
      localized: {
        'pt-BR': { name: 'Olhar Penetrante', description: 'Foco incisivo e presença determinada' },
        en: { name: 'Sharp Gaze', description: 'Resolute intensity and command' },
        ru: { name: 'Проницательный взгляд', description: 'Решительная концентрация' },
      },
    },
    {
      id: 'soft-smile',
      editorialStatus: 'published',
      assetId: 'art02-soft-smile',
      localized: {
        'pt-BR': { name: 'Sorriso Suave', description: 'Calor contido com caninos sutis' },
        en: { name: 'Soft Smile', description: 'Gentle warmth with subtle canines' },
        ru: { name: 'Мягкая улыбка', description: 'Тёплая полуулыбка' },
      },
    },
  ],
  manifestations: {
    primaryAssetId: 'art04-manifestation',
    relatedAssetIds: ['img-06', 'img-12'],
    ambientPreset: 'white-smoke',
    effectLayers: {
      handSmokeSrc: '/assets/character-collection/sydney-smoke/effects/white-smoke-hand.webp',
      rearSmokeSrc: '/assets/character-collection/sydney-smoke/effects/white-smoke-rear.webp',
      foregroundSmokeSrc: '/assets/character-collection/sydney-smoke/effects/white-smoke-foreground.webp',
      wispSrcs: [
        '/assets/character-collection/sydney-smoke/effects/white-smoke-wisp-01.webp',
        '/assets/character-collection/sydney-smoke/effects/white-smoke-wisp-02.webp',
        '/assets/character-collection/sydney-smoke/effects/white-smoke-wisp-03.webp',
        '/assets/character-collection/sydney-smoke/effects/white-smoke-wisp-04.webp',
        '/assets/character-collection/sydney-smoke/effects/white-smoke-wisp-05.webp',
      ],
      handSmokeWidthRatio: 0.34,
      rearScale: 1.75,
      foreScale: 1.6,
    },
  },
  voiceArchive: [],
  narrativeLinks: [
    {
      id: 'portal-profile',
      type: 'portal-profile',
      url: baseSydney.profileRoutes['pt-BR'],
      isExternal: false,
      editorialStatus: 'published',
      localized: {
        'pt-BR': {
          eyebrow: 'PERFIL INSTITUCIONAL',
          title: 'Ficha Oficial — Sydney Smoke',
          summary:
            'Retorne ao dossiê biográfico público de Sydney Smoke com estudos de aparência e publicações relacionadas.',
          ctaLabel: 'Abrir Perfil Oficial',
        },
        en: {
          eyebrow: 'OFFICIAL PORTAL',
          title: 'Canonical Profile — Sydney Smoke',
          summary:
            'Open Sydney Smoke’s canonical portal dossier with public biography and visual study sheets.',
          ctaLabel: 'Open Official Profile',
        },
        ru: {
          eyebrow: 'ОФИЦИАЛЬНЫЙ ПОРТАЛ',
          title: 'Официальный профиль — Sydney Smoke',
          summary:
            'Перейти к канонической биографии и визуальным листам Sydney Smoke на портале.',
          ctaLabel: 'Открыть профиль',
        },
      },
    },
    {
      id: 'volume-1',
      type: 'volume',
      url: getLocalizedPath('volumes', 'pt-BR'),
      isExternal: false,
      coverSrc: '/assets/images/whitewake-volume-01-cover.png',
      editorialStatus: 'published',
      localized: {
        'pt-BR': {
          eyebrow: 'OBRA LITERÁRIA I',
          title: 'WHITEWAKE — VOLUME I',
          summary:
            'Primeiro volume literário ambientado no universo de Asterra, atualmente em desenvolvimento, inaugurando a jornada de Sydney Smoke entre memória, identidade e existência.',
          ctaLabel: 'Ver Volumes no Portal',
          meta: 'Em desenvolvimento',
        },
        en: {
          eyebrow: 'LITERARY WORK I',
          title: 'WHITEWAKE — VOLUME I',
          summary:
            'The opening literary volume set in Asterra, currently in development, inaugurating Sydney Smoke’s journey across memory, identity, and existence.',
          ctaLabel: 'View Volumes on Portal',
          meta: 'In development',
        },
        ru: {
          eyebrow: 'ЛИТЕРАТУРНОЕ ИЗДАНИЕ I',
          title: 'WHITEWAKE — VOLUME I',
          summary:
            'Первый литературный том во вселенной Asterra, находящийся в разработке и открывающий путь Sydney Smoke среди тайн памяти, идентичности и существования.',
          ctaLabel: 'Тома на портале',
          meta: 'В разработке',
        },
      },
    },
    {
      id: 'encyclopedia-dossier',
      type: 'encyclopedia',
      url: baseSydney.dossierUrl,
      isExternal: true,
      editorialStatus: 'published',
      localized: {
        'pt-BR': {
          eyebrow: 'ENCICLOPÉDIA OFICIAL',
          title: 'Dossiê Oficial — Notion',
          summary:
            'Entrada pública de referência de Sydney Smoke na enciclopédia oficial WHITEWAKE Official Archive.',
          ctaLabel: 'Consultar Enciclopédia',
        },
        en: {
          eyebrow: 'OFFICIAL ENCYCLOPEDIA',
          title: 'Official Dossier — Notion',
          summary:
            'Public reference entry for Sydney Smoke inside the official WHITEWAKE Notion encyclopedia.',
          ctaLabel: 'Open Encyclopedia',
        },
        ru: {
          eyebrow: 'ОФИЦИАЛЬНАЯ ЭНЦИКЛОПЕДИЯ',
          title: 'Официальное досье — Notion',
          summary:
            'Открытая справочная запись о Sydney Smoke в официальной энциклопедии WHITEWAKE Official Archive.',
          ctaLabel: 'Открыть энциклопедию',
        },
      },
    },
    {
      id: 'narrative-archive',
      type: 'archive',
      url: getLocalizedPath('archive', 'pt-BR'),
      isExternal: false,
      editorialStatus: 'published',
      localized: {
        'pt-BR': {
          eyebrow: 'NARRATIVE ARCHIVE',
          title: 'Leitura no Arquivo Narrativo',
          summary:
            'Experiência oficial de leitura dos capítulos introdutórios publicados de WHITEWAKE.',
          ctaLabel: 'Acessar Narrative Archive',
        },
        en: {
          eyebrow: 'NARRATIVE ARCHIVE',
          title: 'Read in Narrative Archive',
          summary:
            'Official chapter reading experience for published introductory chapters of WHITEWAKE.',
          ctaLabel: 'Open Narrative Archive',
        },
        ru: {
          eyebrow: 'НАРРАТИВНЫЙ АРХИВ',
          title: 'Читать в Narrative Archive',
          summary:
            'Официальный интерфейс чтения опубликованных вводных глав WHITEWAKE.',
          ctaLabel: 'Открыть архив',
        },
      },
    },
    {
      id: 'medium-sydney-essay',
      type: 'essay',
      url: 'https://medium.com/@whitewakeofficial/who-is-sydney-smoke-meet-the-protagonist-of-whitewake-19ed72e0fb63',
      isExternal: true,
      editorialStatus: 'published',
      localized: {
        'pt-BR': {
          eyebrow: 'PUBLICAÇÃO OFICIAL · MEDIUM',
          title: 'Quem é Sydney Smoke? Conheça a protagonista de WHITEWAKE',
          summary:
            'Ensaio introdutório oficial publicado pela equipe editorial apresentando a protagonista e sua relação com Asterra.',
          ctaLabel: 'Ler no Medium',
        },
        en: {
          eyebrow: 'OFFICIAL ESSAY · MEDIUM',
          title: 'Who Is Sydney Smoke? Meet the Protagonist of WHITEWAKE',
          summary:
            'Official introductory essay presenting the protagonist of WHITEWAKE, her Elyren traits, and white smoke manifestation.',
          ctaLabel: 'Read on Medium',
        },
        ru: {
          eyebrow: 'ОФИЦИАЛЬНАЯ СТАТЬЯ · MEDIUM',
          title: 'Кто такая Sydney Smoke? Знакомьтесь с главной героиней WHITEWAKE',
          summary:
            'Официальная вводная публикация о главной героине WHITEWAKE и проявлении белого дыма.',
          ctaLabel: 'Читать на Medium',
        },
      },
    },
  ],
  presentationTheme: {
    id: 'theme-sydney-smoke',
    primaryColor: '#080809',
    secondaryColor: '#F5F3EF',
    accentColor: '#BFA06A',
    mistColor: 'rgba(240, 238, 246, 0.22)',
    mistGlowColor: 'rgba(212, 183, 130, 0.14)',
    particleCountDesktop: 44,
    particleCountMobile: 18,
    orbitalRingOpacity: 0.24,
    ambientDirection: 'Silver-white mist over deep obsidian & subtle gold arcs',
  },
  rendererConfiguration: {
    defaultMode: 'STATIC_IMAGE',
    preferredPortraitAssetId: 'img-02',
    preferredSpriteAssetId: 'art01-ceremonial',
    preferredFullBodyAssetId: 'art01-ceremonial',
    preferredHeroAssetId: 'art01-ceremonial',
    layered2DReady: false,
    live2DReady: false,
  },
};

export function localizeNarrativeUrl(
  linkId: string,
  defaultUrl: string,
  locale: Locale
): string {
  if (linkId === 'portal-profile') return baseSydney!.profileRoutes[locale];
  if (linkId === 'volume-1') return getLocalizedPath('volumes', locale);
  if (linkId === 'narrative-archive') return getLocalizedPath('archive', locale);
  return defaultUrl;
}
