import { OFFICIAL_URLS, type Locale } from '../lib/localization';

export type ReleaseCategoryId =
  | 'comunicados-oficiais'
  | 'novos-personagens'
  | 'dossies'
  | 'historias-individuais'
  | 'ilustracoes-oficiais'
  | 'atualizacoes-enciclopedia'
  | 'novidades-volumes'
  | 'conteudos-asterra'
  | 'projetos-especiais';

export type ReleaseStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export interface ReleaseCategoryDefinition {
  id: ReleaseCategoryId;
  labels: Record<Locale, string>;
}

export const RELEASE_CATEGORIES: readonly ReleaseCategoryDefinition[] = [
  {
    id: 'comunicados-oficiais',
    labels: {
      'pt-BR': 'Comunicados oficiais',
      en: 'Official announcements',
      ru: 'Официальные сообщения',
    },
  },
  {
    id: 'novos-personagens',
    labels: {
      'pt-BR': 'Novos personagens',
      en: 'New characters',
      ru: 'Новые персонажи',
    },
  },
  {
    id: 'dossies',
    labels: {
      'pt-BR': 'Dossiês',
      en: 'Dossiers',
      ru: 'Досье',
    },
  },
  {
    id: 'historias-individuais',
    labels: {
      'pt-BR': 'Histórias individuais',
      en: 'Individual stories',
      ru: 'Индивидуальные истории',
    },
  },
  {
    id: 'ilustracoes-oficiais',
    labels: {
      'pt-BR': 'Ilustrações oficiais',
      en: 'Official illustrations',
      ru: 'Официальные иллюстрации',
    },
  },
  {
    id: 'atualizacoes-enciclopedia',
    labels: {
      'pt-BR': 'Atualizações da enciclopédia',
      en: 'Encyclopedia updates',
      ru: 'Обновления энциклопедии',
    },
  },
  {
    id: 'novidades-volumes',
    labels: {
      'pt-BR': 'Novidades sobre volumes',
      en: 'Volume news',
      ru: 'Новости о томах',
    },
  },
  {
    id: 'conteudos-asterra',
    labels: {
      'pt-BR': 'Conteúdos de Asterra',
      en: 'Asterra lore',
      ru: 'Материалы об Астерре',
    },
  },
  {
    id: 'projetos-especiais',
    labels: {
      'pt-BR': 'Projetos especiais',
      en: 'Special projects',
      ru: 'Специальные проекты',
    },
  },
] as const;

export interface ReleaseItem {
  id: string;
  slug: string;
  order: number;
  category: ReleaseCategoryId;
  status: ReleaseStatus;
  /** Official ISO date (YYYY-MM-DD) only when supplied by the author. Never fabricated. */
  publishedAt?: string;
  featuredImage: string;
  imageWidth: number;
  imageHeight: number;
  objectPosition: string;
  originalLocale: Locale;
  originalTitle: string;
  availableLocales: Locale[];
  sourceLanguageBadge: string;
  relatedCharacters: string[];
  relatedVolume?: string;
  link: string;
  isExternal: boolean;
  featured: boolean;
  localized: Record<
    Locale,
    {
      title: string;
      summary: string;
      imageAlt: string;
      channelLabel: string;
    }
  >;
}

const RELEASES: readonly ReleaseItem[] = [
  {
    id: 'rel-medium-whitewake-pt',
    slug: 'whitewake-universo-memoria-identidade-existencia-pt',
    order: 1,
    category: 'comunicados-oficiais',
    status: 'published',
    featuredImage: '/assets/images/img-05.webp',
    imageWidth: 1600,
    imageHeight: 900,
    objectPosition: '50% 22%',
    originalLocale: 'pt-BR',
    originalTitle: 'WHITEWAKE: um universo sobre memória, identidade e existência',
    availableLocales: ['pt-BR'],
    sourceLanguageBadge: 'PT-BR · Medium',
    relatedCharacters: ['sydney-smoke'],
    relatedVolume: 'WHITEWAKE — VOLUME I',
    link: 'https://medium.com/@whitewakeofficial/whitewake-um-universo-sobre-mem%C3%B3ria-identidade-e-exist%C3%AAncia-3532d1bfbfab',
    isExternal: true,
    featured: true,
    localized: {
      'pt-BR': {
        title: 'WHITEWAKE: um universo sobre memória, identidade e existência',
        summary:
          'Artigo introdutório oficial apresentando a proposta literária de WHITEWAKE, seus eixos temáticos e a atmosfera de fantasia sombria, mistério e horror metafísico.',
        imageAlt: 'Ilustração narrativa oficial de Sydney Smoke despertando em um quarto antigo',
        channelLabel: 'Medium Oficial (PT-BR)',
      },
      en: {
        title: 'WHITEWAKE: A Universe About Memory, Identity and Existence',
        summary:
          'Official introductory essay published in Portuguese presenting the literary premise of WHITEWAKE, its core themes and dark fantasy atmosphere.',
        imageAlt: 'Official narrative illustration of Sydney Smoke waking in a weathered room',
        channelLabel: 'Official Medium (Published in PT-BR)',
      },
      ru: {
        title: 'WHITEWAKE: вселенная о памяти, идентичности и существовании',
        summary:
          'Официальная вводная статья на португальском языке, раскрывающая литературную основу WHITEWAKE и атмосферу тёмного фэнтези и метафизического ужаса.',
        imageAlt: 'Официальная сюжетная иллюстрация: Сидни Смоук просыпается в обветшалой комнате',
        channelLabel: 'Официальный Medium (опубликовано на PT-BR)',
      },
    },
  },
  {
    id: 'rel-medium-whitewake-en',
    slug: 'whitewake-original-dark-fantasy-universe-en',
    order: 2,
    category: 'comunicados-oficiais',
    status: 'published',
    featuredImage: '/assets/images/img-01.webp',
    imageWidth: 1600,
    imageHeight: 800,
    objectPosition: '42% 20%',
    originalLocale: 'en',
    originalTitle:
      'WHITEWAKE: An Original Dark Fantasy Universe Exploring Memory, Identity and Existence',
    availableLocales: ['en'],
    sourceLanguageBadge: 'EN · Medium',
    relatedCharacters: ['sydney-smoke'],
    relatedVolume: 'WHITEWAKE — VOLUME I',
    link: 'https://medium.com/@whitewakeofficial/whitewake-an-original-dark-fantasy-universe-exploring-memory-identity-and-existence-f54c9b0a8858',
    isExternal: true,
    featured: true,
    localized: {
      'pt-BR': {
        title: 'WHITEWAKE: um universo original de fantasia sombria sobre memória, identidade e existência',
        summary:
          'Publicação oficial em inglês no Medium dedicada à apresentação internacional do universo literário de WHITEWAKE.',
        imageAlt: 'Arte principal oficial de WHITEWAKE apresentando Sydney Smoke diante de estruturas urbanas',
        channelLabel: 'Medium Oficial (Publicado em EN)',
      },
      en: {
        title: 'WHITEWAKE: An Original Dark Fantasy Universe Exploring Memory, Identity and Existence',
        summary:
          'Official English-language introductory essay introducing the WHITEWAKE literary universe, its thematic pillars and worldbuilding.',
        imageAlt: 'Official key visual of WHITEWAKE featuring Sydney Smoke against architectural towers',
        channelLabel: 'Official Medium (EN)',
      },
      ru: {
        title: 'WHITEWAKE: оригинальная вселенная тёмного фэнтези о памяти, идентичности и существовании',
        summary:
          'Официальная вводная публикация на английском языке на платформе Medium, представляющая литературную вселенную WHITEWAKE.',
        imageAlt: 'Ключевая официальная иллюстрация WHITEWAKE с Сидни Смоук на фоне городской архитектуры',
        channelLabel: 'Официальный Medium (опубликовано на EN)',
      },
    },
  },
  {
    id: 'rel-medium-sydney-pt',
    slug: 'quem-e-sydney-smoke-pt',
    order: 3,
    category: 'dossies',
    status: 'published',
    featuredImage: '/assets/images/img-03.webp',
    imageWidth: 1254,
    imageHeight: 1254,
    objectPosition: '50% 22%',
    originalLocale: 'pt-BR',
    originalTitle: 'Quem é Sydney Smoke? Conheça a protagonista de WHITEWAKE',
    availableLocales: ['pt-BR'],
    sourceLanguageBadge: 'PT-BR · Medium',
    relatedCharacters: ['sydney-smoke'],
    link: 'https://medium.com/@whitewakeofficial/quem-%C3%A9-sydney-smoke-conhe%C3%A7a-a-protagonista-de-whitewake-409a2856204c',
    isExternal: true,
    featured: false,
    localized: {
      'pt-BR': {
        title: 'Quem é Sydney Smoke? Conheça a protagonista de WHITEWAKE',
        summary:
          'Apresentação editorial da protagonista Elyren de WHITEWAKE, seus traços visuais públicos e sua relação com os mistérios de Asterra.',
        imageAlt: 'Estudo visual oficial das características físicas de Sydney Smoke: olhos dracônicos e orelhas pontiagudas',
        channelLabel: 'Medium Oficial (PT-BR)',
      },
      en: {
        title: 'Who is Sydney Smoke? Meet the Protagonist of WHITEWAKE',
        summary:
          'Official Portuguese editorial essay introducing Sydney Smoke, her public Elyren traits and her place in WHITEWAKE.',
        imageAlt: 'Official feature sheet studying Sydney Smoke’s draconic eyes and pointed ears',
        channelLabel: 'Official Medium (Published in PT-BR)',
      },
      ru: {
        title: 'Кто такая Сидни Смоук? Знакомство с протагонисткой WHITEWAKE',
        summary:
          'Редакционная статья на португальском языке о Сидни Смоук, её внешности вида Элирен и открытых сведениях о персонаже.',
        imageAlt: 'Официальный лист деталей внешности Сидни Смоук: драконьи глаза и заострённые уши',
        channelLabel: 'Официальный Medium (опубликовано на PT-BR)',
      },
    },
  },
  {
    id: 'rel-medium-sydney-en',
    slug: 'who-is-sydney-smoke-en',
    order: 4,
    category: 'dossies',
    status: 'published',
    featuredImage: '/assets/images/img-11.webp',
    imageWidth: 1086,
    imageHeight: 1448,
    objectPosition: '50% 15%',
    originalLocale: 'en',
    originalTitle: 'Who Is Sydney Smoke? Meet the Protagonist of WHITEWAKE',
    availableLocales: ['en'],
    sourceLanguageBadge: 'EN · Medium',
    relatedCharacters: ['sydney-smoke'],
    link: 'https://medium.com/@whitewakeofficial/who-is-sydney-smoke-meet-the-protagonist-of-whitewake-19ed72e0fb63',
    isExternal: true,
    featured: false,
    localized: {
      'pt-BR': {
        title: 'Quem é Sydney Smoke? Conheça a protagonista de WHITEWAKE',
        summary:
          'Artigo oficial publicado em inglês apresentando Sydney Smoke aos leitores internacionais sem antecipar revelações narrativas.',
        imageAlt: 'Retrato oficial de Sydney Smoke em traje cerimonial branco, preto e dourado',
        channelLabel: 'Medium Oficial (Publicado em EN)',
      },
      en: {
        title: 'Who Is Sydney Smoke? Meet the Protagonist of WHITEWAKE',
        summary:
          'Official English profile introducing Sydney Smoke, her Elyren appearance and white smoke manifestation.',
        imageAlt: 'Official portrait of Sydney Smoke in white, black and gold attire',
        channelLabel: 'Official Medium (EN)',
      },
      ru: {
        title: 'Кто такая Сидни Смоук? Познакомьтесь с протагонисткой WHITEWAKE',
        summary:
          'Официальный профиль на английском языке, знакомящий международных читателей с Сидни Смоук без раскрытия спойлеров.',
        imageAlt: 'Официальный портрет Сидни Смоук в белом, чёрном и золотом костюме',
        channelLabel: 'Официальный Medium (опубликовано на EN)',
      },
    },
  },
  {
    id: 'rel-medium-asterra-pt',
    slug: 'asterra-um-mundo-sob-duas-luas-pt',
    order: 5,
    category: 'conteudos-asterra',
    status: 'published',
    featuredImage: '/assets/images/banner-960.webp',
    imageWidth: 960,
    imageHeight: 413,
    objectPosition: '50% 25%',
    originalLocale: 'pt-BR',
    originalTitle: 'Asterra — um mundo sob duas luas: o universo de WHITEWAKE',
    availableLocales: ['pt-BR'],
    sourceLanguageBadge: 'PT-BR · Medium',
    relatedCharacters: ['sydney-smoke'],
    link: 'https://medium.com/@whitewakeofficial/asterra-um-mundo-sob-duas-luas-o-universo-de-whitewake-2d56cc61daef',
    isExternal: true,
    featured: false,
    localized: {
      'pt-BR': {
        title: 'Asterra — um mundo sob duas luas: o universo de WHITEWAKE',
        summary:
          'Introdução oficial à ambientação de Asterra, abordando as fundações do cenário onde se desenrola WHITEWAKE.',
        imageAlt: 'Sydney Smoke diante da paisagem urbana de Asterra sob duas luas',
        channelLabel: 'Medium Oficial (PT-BR)',
      },
      en: {
        title: 'Asterra — A World Beneath Two Moons: The Universe of WHITEWAKE',
        summary:
          'Official overview published in Portuguese introducing the worldbuilding foundations of Asterra.',
        imageAlt: 'Sydney Smoke before the cityscape of Asterra beneath two moons',
        channelLabel: 'Official Medium (Published in PT-BR)',
      },
      ru: {
        title: 'Астерра — мир под двумя лунами: вселенная WHITEWAKE',
        summary:
          'Официальный обзор на португальском языке, посвящённый основам мироустройства Астерры.',
        imageAlt: 'Сидни Смоук на фоне городского пейзажа Астерры под двумя лунами',
        channelLabel: 'Официальный Medium (опубликовано на PT-BR)',
      },
    },
  },
  {
    id: 'rel-notion-official-archive',
    slug: 'whitewake-official-archive-notion',
    order: 6,
    category: 'atualizacoes-enciclopedia',
    status: 'published',
    featuredImage: '/assets/images/img-13.webp',
    imageWidth: 1600,
    imageHeight: 900,
    objectPosition: '50% 50%',
    originalLocale: 'pt-BR',
    originalTitle: 'WHITEWAKE Official Archive — Enciclopédia Institucional',
    availableLocales: ['pt-BR', 'en', 'ru'],
    sourceLanguageBadge: 'Notion · Archive',
    relatedCharacters: ['sydney-smoke'],
    link: OFFICIAL_URLS.encyclopedia,
    isExternal: true,
    featured: false,
    localized: {
      'pt-BR': {
        title: 'WHITEWAKE Official Archive — Enciclopédia Institucional',
        summary:
          'Repositório enciclopédico oficial no Notion com verbetes públicos sobre Asterra, espécies, conceitos e documentação aprovada.',
        imageAlt: 'Interior em ruínas com quadros emoldurados apoiados sobre um móvel de madeira',
        channelLabel: 'Enciclopédia Oficial (Notion)',
      },
      en: {
        title: 'WHITEWAKE Official Archive — Institutional Encyclopedia',
        summary:
          'Official Notion encyclopedia holding approved public entries on Asterra, species, concepts and official lore.',
        imageAlt: 'Weathered interior room with framed pictures resting on a wooden cabinet',
        channelLabel: 'Official Encyclopedia (Notion)',
      },
      ru: {
        title: 'WHITEWAKE Official Archive — Институциональная энциклопедия',
        summary:
          'Официальная энциклопедия в Notion с утверждёнными открытыми статьями об Астерре, видах и концепциях вселенной.',
        imageAlt: 'Обветшалая комната с картинами в рамах на деревянном комоде',
        channelLabel: 'Официальная энциклопедия (Notion)',
      },
    },
  },
  {
    id: 'rel-notion-sydney-dossier',
    slug: 'sydney-smoke-encyclopedia-dossier',
    order: 7,
    category: 'novos-personagens',
    status: 'published',
    featuredImage: '/assets/images/img-04.webp',
    imageWidth: 1535,
    imageHeight: 1024,
    objectPosition: '38% 14%',
    originalLocale: 'pt-BR',
    originalTitle: 'Dossiê Oficial — Sydney Smoke',
    availableLocales: ['pt-BR', 'en', 'ru'],
    sourceLanguageBadge: 'Notion · Character',
    relatedCharacters: ['sydney-smoke'],
    link: OFFICIAL_URLS.sydneyEncyclopedia,
    isExternal: true,
    featured: false,
    localized: {
      'pt-BR': {
        title: 'Dossiê Oficial — Sydney Smoke',
        summary:
          'Entrada dedicada de Sydney Smoke na enciclopédia oficial, reunindo traços físicos, manifestação de fumaça branca e estudos visuais.',
        imageAlt: 'Folha oficial de estudo de figurino de Sydney Smoke em vistas frontal, lateral e posterior',
        channelLabel: 'Notion Oficial',
      },
      en: {
        title: 'Official Dossier — Sydney Smoke',
        summary:
          'Dedicated encyclopedia record for Sydney Smoke covering her physical attributes, white smoke manifestation and visual references.',
        imageAlt: 'Official costume reference sheet of Sydney Smoke with front, side and back views',
        channelLabel: 'Official Notion',
      },
      ru: {
        title: 'Официальное досье — Сидни Смоук',
        summary:
          'Отдельная статья о Сидни Смоук в официальной энциклопедии с описанием внешности и проявления белого дыма.',
        imageAlt: 'Официальный референс-лист костюма Сидни Смоук в трёх ракурсах',
        channelLabel: 'Официальный Notion',
      },
    },
  },
];

/**
 * Strictly returns only records cleared for public visibility (`published`).
 * Draft, scheduled, and archived entries are never emitted to the public bundle.
 */
export function getPublishedReleases(): ReleaseItem[] {
  return RELEASES.filter((item) => item.status === 'published').sort((a, b) => a.order - b.order);
}

/**
 * Selects the primary featured release for a given locale, prioritizing items
 * explicitly published in that locale while maintaining fallback to the top featured entry.
 */
export function getFeaturedReleaseForLocale(locale: Locale): ReleaseItem {
  const published = getPublishedReleases();
  const localeMatch = published.find(
    (item) => item.featured && item.availableLocales.includes(locale)
  );
  if (localeMatch) return localeMatch;
  const anyFeatured = published.find((item) => item.featured);
  return anyFeatured ?? published[0];
}

export function getCategoryLabel(categoryId: ReleaseCategoryId, locale: Locale): string {
  const found = RELEASE_CATEGORIES.find((cat) => cat.id === categoryId);
  return found ? found.labels[locale] : categoryId;
}
