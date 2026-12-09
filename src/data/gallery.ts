import type { Locale } from '../lib/localization';

export type GalleryCategoryId = 'key-art' | 'character-studies' | 'atmosphere-interiors';
export type GalleryAspectVariant = 'wide' | 'portrait' | 'sheet' | 'landscape';

export interface GalleryCategoryDefinition {
  id: GalleryCategoryId;
  labels: Record<Locale, string>;
}

export const GALLERY_CATEGORIES: readonly GalleryCategoryDefinition[] = [
  {
    id: 'key-art',
    labels: {
      'pt-BR': 'Artes Principais',
      en: 'Key Art',
      ru: 'Ключевые иллюстрации',
    },
  },
  {
    id: 'character-studies',
    labels: {
      'pt-BR': 'Estudos de Personagem',
      en: 'Character Studies',
      ru: 'Портреты и костюмы',
    },
  },
  {
    id: 'atmosphere-interiors',
    labels: {
      'pt-BR': 'Cenários e Atmosfera',
      en: 'Environments & Atmosphere',
      ru: 'Локации и атмосфера',
    },
  },
] as const;

export interface GalleryItem {
  id: string;
  order: number;
  code: string;
  src: string;
  width: number;
  height: number;
  objectPosition: string;
  aspectVariant: GalleryAspectVariant;
  category: GalleryCategoryId;
  characterTag: string;
  moodColor: string;
  localized: Record<
    Locale,
    {
      tag: string;
      title: string;
      caption: string;
      alt: string;
    }
  >;
}

export const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: 'img-01',
    order: 1,
    code: '01 / KEY ART',
    src: '/assets/images/img-01.webp',
    width: 1600,
    height: 800,
    objectPosition: '42% 20%',
    aspectVariant: 'wide',
    category: 'key-art',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(64, 46, 86, 0.58)',
    localized: {
      'pt-BR': {
        tag: '01 / ARTE PRINCIPAL',
        title: 'Horizonte de Asterra',
        caption: 'Sydney Smoke diante das torres urbanas ao entardecer',
        alt: 'Ilustração principal oficial de WHITEWAKE mostrando Sydney Smoke diante de torres urbanas iluminadas ao pôr do sol',
      },
      en: {
        tag: '01 / KEY VISUAL',
        title: 'Skyline of Asterra',
        caption: 'Sydney Smoke before sunlit urban towers',
        alt: 'Official WHITEWAKE key visual showing Sydney Smoke standing before illuminated cityscape towers',
      },
      ru: {
        tag: '01 / КЛЮЧЕВОЙ АРТ',
        title: 'Горизонт Asterra',
        caption: 'Sydney Smoke на фоне городских башен на закате',
        alt: 'Ключевая официальная иллюстрация WHITEWAKE с Sydney Smoke на фоне городских башен',
      },
    },
  },
  {
    id: 'img-02',
    order: 2,
    code: '02 / RETRATO',
    src: '/assets/images/img-02.webp',
    width: 1087,
    height: 1447,
    objectPosition: '50% 15%',
    aspectVariant: 'portrait',
    category: 'character-studies',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(84, 70, 54, 0.54)',
    localized: {
      'pt-BR': {
        tag: '02 / RETRATO',
        title: 'Traje Cerimonial',
        caption: 'Retrato vertical de Sydney Smoke em uniforme branco, preto e dourado',
        alt: 'Retrato oficial de Sydney Smoke com cabelos branco-prateados, olhos vermelho-âmbar e uniforme branco com detalhes dourados',
      },
      en: {
        tag: '02 / PORTRAIT',
        title: 'Ceremonial Attire',
        caption: 'Vertical portrait of Sydney Smoke in white, black and gold attire',
        alt: 'Official portrait of Sydney Smoke with silver-white wolfcut hair, red-amber draconic eyes and white-and-gold outfit',
      },
      ru: {
        tag: '02 / ПОРТРЕТ',
        title: 'Церемониальный костюм',
        caption: 'Вертикальный портрет Sydney Smoke в белом, чёрном и золотом костюме',
        alt: 'Официальный портрет Sydney Smoke с серебристо-белыми волосами, красно-янтарными глазами и золотой отделкой костюма',
      },
    },
  },
  {
    id: 'img-03',
    order: 3,
    code: '03 / ESTUDO',
    src: '/assets/images/img-03.webp',
    width: 1254,
    height: 1254,
    objectPosition: '50% 50%',
    aspectVariant: 'sheet',
    category: 'character-studies',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(46, 48, 64, 0.52)',
    localized: {
      'pt-BR': {
        tag: '03 / ANATOMIA',
        title: 'Estudo de Traços Elyren',
        caption: 'Olhos dracônicos vermelho-âmbar e orelhas pontiagudas em detalhe',
        alt: 'Folha de estudo oficial detalhando o rosto, os olhos dracônicos vermelho-âmbar e as pequenas orelhas pontiagudas de Sydney Smoke',
      },
      en: {
        tag: '03 / ANATOMY STUDY',
        title: 'Elyren Trait Study',
        caption: 'Close study of red-amber draconic eyes and pointed ears',
        alt: 'Official feature sheet studying Sydney Smoke’s face, red-amber draconic eyes and pointed ears',
      },
      ru: {
        tag: '03 / ДЕТАЛИ',
        title: 'Исследование черт Elyren',
        caption: 'Крупный план красно-янтарных драконьих глаз и заострённых ушей',
        alt: 'Официальный лист деталей внешности Sydney Smoke с крупным планом драконьих глаз и заострённых ушей',
      },
    },
  },
  {
    id: 'img-04',
    order: 4,
    code: '04 / FIGURINO',
    src: '/assets/images/img-04.webp',
    width: 1535,
    height: 1024,
    objectPosition: '50% 50%',
    aspectVariant: 'sheet',
    category: 'character-studies',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(72, 64, 52, 0.5)',
    localized: {
      'pt-BR': {
        tag: '04 / REFERÊNCIA',
        title: 'Folha de Referência — Três Vistas',
        caption: 'Referência completa do traje branco e dourado com emblemas',
        alt: 'Folha oficial de referência de personagem mostrando Sydney Smoke em vistas frontal, lateral e posterior',
      },
      en: {
        tag: '04 / MODEL SHEET',
        title: 'Three-View Attire Sheet',
        caption: 'Full costume sheet of the white and gold uniform',
        alt: 'Official character costume sheet depicting Sydney Smoke in front, side and back views',
      },
      ru: {
        tag: '04 / РЕФЕРЕНС',
        title: 'Лист костюма — Три ракурса',
        caption: 'Полная развёртка белого с золотом костюма и эмблем',
        alt: 'Официальный референс-лист костюма Sydney Smoke в трёх ракурсах: спереди, сбоку и со спины',
      },
    },
  },
  {
    id: 'img-05',
    order: 5,
    code: '05 / CENA',
    src: '/assets/images/img-05.webp',
    width: 1600,
    height: 900,
    objectPosition: '50% 22%',
    aspectVariant: 'landscape',
    category: 'atmosphere-interiors',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(48, 38, 56, 0.58)',
    localized: {
      'pt-BR': {
        tag: '05 / CENA NARRATIVA',
        title: 'Aposentos em Crepúsculo',
        caption: 'Sydney Smoke sentada em quarto antigo sob luz crepuscular',
        alt: 'Ilustração oficial de Sydney Smoke sentada sobre uma cama em um quarto antigo com frestas luminosas',
      },
      en: {
        tag: '05 / SCENE',
        title: 'Dusk Chambers',
        caption: 'Sydney Smoke seated in an aged room lit by twilight',
        alt: 'Official illustration of Sydney Smoke seated in a weathered chamber under crepuscular light',
      },
      ru: {
        tag: '05 / СЦЕНА',
        title: 'Сумеречные покои',
        caption: 'Sydney Smoke в старинной комнате в лучах сумеречного света',
        alt: 'Официальная иллюстрация Sydney Smoke в старинной спальне при сумеречном освещении',
      },
    },
  },
  {
    id: 'img-06',
    order: 6,
    code: '06 / HABILIDADE',
    src: '/assets/images/img-06.webp',
    width: 1024,
    height: 1536,
    objectPosition: '50% 14%',
    aspectVariant: 'portrait',
    category: 'key-art',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(56, 54, 74, 0.58)',
    localized: {
      'pt-BR': {
        tag: '06 / MANIFESTAÇÃO',
        title: 'Manifestação da Fumaça Branca',
        caption: 'Fios densos de fumaça branca emanando da mão direita elevada',
        alt: 'Ilustração oficial de Sydney Smoke evocando fios de fumaça branca na mão direita em traje branco e preto com trança dourada',
      },
      en: {
        tag: '06 / MANIFESTATION',
        title: 'Manifestation of White Smoke',
        caption: 'Delicate wisps of white smoke rising from her raised hand',
        alt: 'Official artwork of Sydney Smoke summoning white smoke from her raised right hand in dark-and-gold attire',
      },
      ru: {
        tag: '06 / ПРОЯВЛЕНИЕ',
        title: 'Проявление белого дыма',
        caption: 'Струи белого дыма, поднимающиеся от поднятой правой руки',
        alt: 'Официальная иллюстрация Sydney Smoke, вызывающей белый дым поднятой правой рукой',
      },
    },
  },
  {
    id: 'img-07',
    order: 7,
    code: '07 / URBANO',
    src: '/assets/images/img-07.webp',
    width: 1087,
    height: 1447,
    objectPosition: '50% 14%',
    aspectVariant: 'portrait',
    category: 'character-studies',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(82, 62, 38, 0.54)',
    localized: {
      'pt-BR': {
        tag: '07 / FIGURINO URBANO',
        title: 'Jaqueta Preta e Âmbar',
        caption: 'Sydney Smoke em vestimenta urbana sentada em degraus externos',
        alt: 'Ilustração oficial de Sydney Smoke usando jaqueta preta com detalhes amarelos sentada ao ar livre diante de edifícios modernos',
      },
      en: {
        tag: '07 / URBAN STUDY',
        title: 'Black and Amber Jacket',
        caption: 'Sydney Smoke in contemporary streetwear seated outdoors',
        alt: 'Official illustration of Sydney Smoke wearing a black and yellow streetwear jacket outdoors against a city skyline',
      },
      ru: {
        tag: '07 / ГОРОДСКОЙ ОБРАЗ',
        title: 'Чёрно-жёлтая куртка',
        caption: 'Sydney Smoke в повседневной городской одежде на открытой террасе',
        alt: 'Официальная иллюстрация Sydney Smoke в чёрно-жёлтой городской куртке на фоне современного мегаполиса',
      },
    },
  },
  {
    id: 'img-08',
    order: 8,
    code: '08 / ESCADARIA',
    src: '/assets/images/img-08.webp',
    width: 1087,
    height: 1447,
    objectPosition: '50% 14%',
    aspectVariant: 'portrait',
    category: 'character-studies',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(92, 78, 54, 0.52)',
    localized: {
      'pt-BR': {
        tag: '08 / FIGURINO',
        title: 'Traje Branco e Dourado na Escadaria',
        caption: 'Sydney Smoke de olhos fechados em saguão iluminado',
        alt: 'Ilustração oficial de Sydney Smoke vestindo traje branco e dourado parada em uma escadaria iluminada',
      },
      en: {
        tag: '08 / ATTIRE',
        title: 'White and Gold on the Staircase',
        caption: 'Sydney Smoke with eyes closed along a sunlit architectural stair',
        alt: 'Official artwork of Sydney Smoke in white and gold ceremonial attire standing beside a sunlit balustrade',
      },
      ru: {
        tag: '08 / КОСТЮМ',
        title: 'Белый с золотом костюм на лестнице',
        caption: 'Sydney Smoke в парадном костюме в залитом солнцем зале с лестницей',
        alt: 'Официальная иллюстрация Sydney Smoke в белом с золотом костюме на освещённой лестнице',
      },
    },
  },
  {
    id: 'img-09',
    order: 9,
    code: '09 / PRAÇA',
    src: '/assets/images/img-09.webp',
    width: 1600,
    height: 900,
    objectPosition: '50% 18%',
    aspectVariant: 'wide',
    category: 'atmosphere-interiors',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(78, 68, 48, 0.52)',
    localized: {
      'pt-BR': {
        tag: '09 / ATMOSFERA',
        title: 'Praça Ensolarada e Gatos',
        caption: 'Sydney Smoke sentada em jardim urbano acariciando dois gatos',
        alt: 'Ilustração oficial de ambiente externo com Sydney Smoke sentada no calçamento de uma praça acariciando um gato rajado junto a outro gato adormecido',
      },
      en: {
        tag: '09 / ATMOSPHERE',
        title: 'Sunlit Courtyard and Cats',
        caption: 'Sydney Smoke in a leafy urban square accompanied by two cats',
        alt: 'Official outdoor illustration featuring Sydney Smoke seated in a sunlit courtyard greeting two cats',
      },
      ru: {
        tag: '09 / АТМОСФЕРА',
        title: 'Солнечный сквер и коты',
        caption: 'Sydney Smoke на залитой солнцем мостовой сквера рядом с двумя котами',
        alt: 'Официальная иллюстрация открытой локации: Sydney Smoke сидит на площади в окружении цветов рядом с двумя котами',
      },
    },
  },
  {
    id: 'img-10',
    order: 10,
    code: '10 / PASSARELA',
    src: '/assets/images/img-10.webp',
    width: 1087,
    height: 1446,
    objectPosition: '50% 14%',
    aspectVariant: 'portrait',
    category: 'character-studies',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(38, 64, 72, 0.56)',
    localized: {
      'pt-BR': {
        tag: '10 / FIGURINO',
        title: 'Traje Azul-Petróleo e Laranja',
        caption: 'Sydney Smoke olhando por cima do ombro em passarela envidraçada',
        alt: 'Ilustração oficial de Sydney Smoke em passarela moderna envidraçada usando jaqueta azul-petróleo com detalhes em laranja',
      },
      en: {
        tag: '10 / COSTUME',
        title: 'Teal and Orange Jacket',
        caption: 'Sydney Smoke looking back along a glass-lined walkway',
        alt: 'Official illustration of Sydney Smoke turning over her shoulder along a modern glass walkway in a teal and orange jacket',
      },
      ru: {
        tag: '10 / ОБРАЗ',
        title: 'Бирюзовая с оранжевым куртка',
        caption: 'Sydney Smoke оглядывается на современной стеклянной галерее',
        alt: 'Официальная иллюстрация Sydney Smoke в бирюзовой куртке с оранжевыми деталями на стеклянной галерее',
      },
    },
  },
  {
    id: 'img-11',
    order: 11,
    code: '11 / VESTÍBULO',
    src: '/assets/images/img-11.webp',
    width: 1086,
    height: 1448,
    objectPosition: '50% 15%',
    aspectVariant: 'portrait',
    category: 'character-studies',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(76, 62, 48, 0.54)',
    localized: {
      'pt-BR': {
        tag: '11 / RETRATO',
        title: 'Retrato em Saguão Monumental',
        caption: 'Sydney Smoke em traje branco e dourado diante de arcadas',
        alt: 'Retrato oficial de Sydney Smoke vestindo uniforme cerimonial branco, preto e dourado em interior monumental',
      },
      en: {
        tag: '11 / PORTRAIT',
        title: 'Portrait in Grand Hall',
        caption: 'Sydney Smoke in white and gold ceremonial dress before vaulted arches',
        alt: 'Official portrait of Sydney Smoke standing beneath grand vaulted arches in ceremonial attire',
      },
      ru: {
        tag: '11 / ПОРТРЕТ',
        title: 'Портрет в торжественном зале',
        caption: 'Sydney Smoke в белом с золотом костюме под высокими сводами',
        alt: 'Официальный портрет Sydney Smoke в белом, чёрном и золотом костюме в просторном сводчатом зале',
      },
    },
  },
  {
    id: 'img-12',
    order: 12,
    code: '12 / NOTURNO',
    src: '/assets/images/img-12.webp',
    width: 1087,
    height: 1446,
    objectPosition: '50% 14%',
    aspectVariant: 'portrait',
    category: 'key-art',
    characterTag: 'Sydney Smoke',
    moodColor: 'rgba(58, 42, 82, 0.6)',
    localized: {
      'pt-BR': {
        tag: '12 / NOTURNO',
        title: 'Traços de Fumaça ao Crepúsculo',
        caption: 'Sydney Smoke em jaqueta branca e violeta cercada por fumaça branca',
        alt: 'Ilustração oficial de Sydney Smoke ao anoitecer usando jaqueta branca e roxa enquanto fios de fumaça branca se dispersam à sua volta',
      },
      en: {
        tag: '12 / TWILIGHT',
        title: 'Twilight Smoke Trails',
        caption: 'Sydney Smoke in white and violet jacket encircled by white smoke',
        alt: 'Official twilight artwork of Sydney Smoke in a white and violet technical jacket surrounded by drifting white smoke',
      },
      ru: {
        tag: '12 / СУМЕРКИ',
        title: 'Нити дыма в сумерках',
        caption: 'Sydney Smoke в бело-фиолетовой куртке в потоках белого дыма',
        alt: 'Официальная вечерняя иллюстрация Sydney Smoke в бело-фиолетовой куртке, окружённой струями белого дыма',
      },
    },
  },
  {
    id: 'img-13',
    order: 13,
    code: '13 / AMBIENTE',
    src: '/assets/images/img-13.webp',
    width: 1600,
    height: 900,
    objectPosition: '50% 50%',
    aspectVariant: 'landscape',
    category: 'atmosphere-interiors',
    characterTag: 'Asterra',
    moodColor: 'rgba(64, 54, 42, 0.55)',
    localized: {
      'pt-BR': {
        tag: '13 / CENÁRIO',
        title: 'Sala em Ruínas e Molduras',
        caption: 'Interior antigo com quadros emoldurados apoiados sobre móvel de madeira',
        alt: 'Ilustração oficial de ambiente em WHITEWAKE mostrando um interior antigo e desgastado com quadros de paisagens emoldurados sobre um móvel de madeira',
      },
      en: {
        tag: '13 / ENVIRONMENT',
        title: 'Weathered Room and Framed Memory',
        caption: 'Aged interior room with framed landscape paintings on a wooden cabinet',
        alt: 'Official environment illustration showing a weathered interior room with framed landscape pictures resting on a wooden cabinet',
      },
      ru: {
        tag: '13 / ИНТЕРЬЕР',
        title: 'Старинная комната и картины в рамах',
        caption: 'Обветшалый интерьер с пейзажами в рамах на деревянном комоде',
        alt: 'Официальная иллюстрация интерьера WHITEWAKE: обветшалая комната с картинами пейзажей на деревянном комоде',
      },
    },
  },
] as const;

export function getGalleryItems(): GalleryItem[] {
  return [...GALLERY_ITEMS].sort((a, b) => a.order - b.order);
}

export function getGalleryCategoryLabel(categoryId: GalleryCategoryId, locale: Locale): string {
  const match = GALLERY_CATEGORIES.find((c) => c.id === categoryId);
  return match ? match.labels[locale] : categoryId;
}

export const GALLERY_DERIVATIVE_WIDTHS = [320, 480, 640, 960] as const;

export function getResponsiveImageSrcSet(
  imageId: string,
  originalWidth: number,
  widths: readonly number[] = GALLERY_DERIVATIVE_WIDTHS
): string {
  const candidates = widths
    .filter((w) => w < originalWidth)
    .map((w) => `/assets/images/responsive/${imageId}-${w}.webp ${w}w`);
  candidates.push(`/assets/images/${imageId}.webp ${originalWidth}w`);
  return candidates.join(', ');
}

export function getResponsiveThumbSrc(
  imageId: string,
  preferredWidth: 320 | 480 | 640 | 960 = 640
): string {
  return `/assets/images/responsive/${imageId}-${preferredWidth}.webp`;
}
