import { OFFICIAL_URLS, type Locale } from '../lib/localization';

export type ReleaseCategoryId =
  | 'comunicados-oficiais'
  | 'artigos-introdutorios'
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
    id: 'artigos-introdutorios',
    labels: {
      'pt-BR': 'Artigos introdutórios',
      en: 'Introductory essays',
      ru: 'Вводные статьи',
    },
  },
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
      ru: 'Отдельные истории',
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
      ru: 'Материалы об Asterra',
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
  editorialGroupId: string;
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

export interface GroupedRelease {
  groupId: string;
  category: ReleaseCategoryId;
  primary: ReleaseItem;
  variants: ReleaseItem[];
  relatedCharacters: string[];
}

const RELEASES: readonly ReleaseItem[] = [
  {
    id: 'rel-medium-whitewake-pt',
    editorialGroupId: 'grp-whitewake-intro',
    slug: 'whitewake-universo-memoria-identidade-existencia-pt',
    order: 1,
    category: 'artigos-introdutorios',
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
          'Official introductory essay published in Portuguese presenting the literary premise of WHITEWAKE, its core themes, and its atmosphere of dark fantasy and mystery.',
        imageAlt: 'Official narrative illustration of Sydney Smoke waking in a weathered room',
        channelLabel: 'Official Medium (PT-BR)',
      },
      ru: {
        title: 'WHITEWAKE: вселенная о памяти, идентичности и существовании',
        summary:
          'Вводная статья на португальском языке, раскрывающая литературную основу WHITEWAKE и атмосферу тёмного фэнтези и метафизического ужаса.',
        imageAlt: 'Официальная сюжетная иллюстрация: Sydney Smoke просыпается в старинной комнате',
        channelLabel: 'Официальный Medium (PT-BR)',
      },
    },
  },
  {
    id: 'rel-medium-whitewake-en',
    editorialGroupId: 'grp-whitewake-intro',
    slug: 'whitewake-original-dark-fantasy-universe-en',
    order: 2,
    category: 'artigos-introdutorios',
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
        title: 'WHITEWAKE: An Original Dark Fantasy Universe Exploring Memory, Identity and Existence',
        summary:
          'Edição em inglês do ensaio introdutório sobre a proposta literária de WHITEWAKE, memória, identidade e existência.',
        imageAlt: 'Arte principal oficial de WHITEWAKE apresentando Sydney Smoke diante de estruturas urbanas',
        channelLabel: 'Medium Oficial (EN)',
      },
      en: {
        title: 'WHITEWAKE: An Original Dark Fantasy Universe Exploring Memory, Identity and Existence',
        summary:
          'Official English introductory essay presenting the WHITEWAKE literary universe, its thematic pillars, and its setting in Asterra.',
        imageAlt: 'Official key visual of WHITEWAKE featuring Sydney Smoke against architectural towers',
        channelLabel: 'Official Medium (EN)',
      },
      ru: {
        title: 'WHITEWAKE: оригинальная вселенная тёмного фэнтези о памяти, идентичности и существовании',
        summary:
          'Вводная статья на английском языке на платформе Medium, представляющая литературную вселенную WHITEWAKE.',
        imageAlt: 'Ключевая официальная иллюстрация WHITEWAKE с Sydney Smoke на фоне городских башен',
        channelLabel: 'Официальный Medium (EN)',
      },
    },
  },
  {
    id: 'rel-medium-sydney-pt',
    editorialGroupId: 'grp-sydney-intro',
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
          'Apresentação editorial da protagonista Elyren de WHITEWAKE, seus traços visuais e sua relação com os mistérios de Asterra.',
        imageAlt: 'Estudo visual oficial das características físicas de Sydney Smoke: olhos dracônicos e orelhas pontiagudas',
        channelLabel: 'Medium Oficial (PT-BR)',
      },
      en: {
        title: 'Quem é Sydney Smoke? Conheça a protagonista de WHITEWAKE',
        summary:
          'Portuguese editorial profile introducing Sydney Smoke, her Elyren traits, and her presence in Asterra.',
        imageAlt: 'Official feature sheet studying Sydney Smoke’s draconic eyes and pointed ears',
        channelLabel: 'Official Medium (PT-BR)',
      },
      ru: {
        title: 'Кто такая Sydney Smoke? Знакомство с главной героиней WHITEWAKE',
        summary:
          'Редакционная статья на португальском языке о Sydney Smoke, её внешности Elyren и месте в мире Asterra.',
        imageAlt: 'Официальный лист деталей внешности Sydney Smoke: драконьи глаза и заострённые уши',
        channelLabel: 'Официальный Medium (PT-BR)',
      },
    },
  },
  {
    id: 'rel-medium-sydney-en',
    editorialGroupId: 'grp-sydney-intro',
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
        title: 'Who Is Sydney Smoke? Meet the Protagonist of WHITEWAKE',
        summary:
          'Versão em inglês do perfil editorial apresentando Sydney Smoke e sua manifestação de fumaça branca.',
        imageAlt: 'Retrato oficial de Sydney Smoke em traje cerimonial branco, preto e dourado',
        channelLabel: 'Medium Oficial (EN)',
      },
      en: {
        title: 'Who Is Sydney Smoke? Meet the Protagonist of WHITEWAKE',
        summary:
          'Official English profile introducing Sydney Smoke, her Elyren appearance, and white smoke manifestation.',
        imageAlt: 'Official portrait of Sydney Smoke in white, black and gold attire',
        channelLabel: 'Official Medium (EN)',
      },
      ru: {
        title: 'Кто такая Sydney Smoke? Познакомьтесь с главной героиней WHITEWAKE',
        summary:
          'Официальный профиль на английском языке, знакомящий читателей с Sydney Smoke и её проявлением белого дыма.',
        imageAlt: 'Официальный портрет Sydney Smoke в белом, чёрном и золотом костюме',
        channelLabel: 'Официальный Medium (EN)',
      },
    },
  },
  {
    id: 'rel-medium-asterra-pt',
    editorialGroupId: 'grp-asterra-intro',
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
        channelLabel: 'Official Medium (PT-BR)',
      },
      ru: {
        title: 'Asterra — мир под двумя лунами: вселенная WHITEWAKE',
        summary:
          'Официальный обзор на португальском языке, посвящённый основам мироустройства Asterra.',
        imageAlt: 'Sydney Smoke на фоне городского пейзажа Asterra под двумя лунами',
        channelLabel: 'Официальный Medium (PT-BR)',
      },
    },
  },
  {
    id: 'rel-notion-official-archive',
    editorialGroupId: 'grp-official-archive',
    slug: 'whitewake-official-archive-notion',
    order: 6,
    category: 'atualizacoes-enciclopedia',
    status: 'published',
    featuredImage: '/assets/images/img-13.webp',
    imageWidth: 1600,
    imageHeight: 900,
    objectPosition: '50% 50%',
    originalLocale: 'pt-BR',
    originalTitle: 'WHITEWAKE Official Archive — Enciclopédia Oficial',
    availableLocales: ['pt-BR', 'en', 'ru'],
    sourceLanguageBadge: 'Notion · Archive',
    relatedCharacters: ['sydney-smoke'],
    link: OFFICIAL_URLS.encyclopedia,
    isExternal: true,
    featured: false,
    localized: {
      'pt-BR': {
        title: 'WHITEWAKE Official Archive — Enciclopédia Oficial',
        summary:
          'Arquivo oficial no Notion reunindo registros sobre Asterra, espécies, fenômenos sobrenaturais e documentação de referência.',
        imageAlt: 'Interior em ruínas com quadros emoldurados apoiados sobre um móvel de madeira',
        channelLabel: 'Enciclopédia Oficial (Notion)',
      },
      en: {
        title: 'WHITEWAKE Official Archive — Official Encyclopedia',
        summary:
          'Official Notion encyclopedia gathering entries on Asterra, species, supernatural phenomena, and worldbuilding lore.',
        imageAlt: 'Weathered interior room with framed pictures resting on a wooden cabinet',
        channelLabel: 'Official Encyclopedia (Notion)',
      },
      ru: {
        title: 'WHITEWAKE Official Archive — Официальная энциклопедия',
        summary:
          'Официальная энциклопедия в Notion со статьями об Asterra, видах и сверхъестественных явлениях.',
        imageAlt: 'Старинная комната с картинами в рамах на деревянном комоде',
        channelLabel: 'Официальная энциклопедия (Notion)',
      },
    },
  },
  {
    id: 'rel-notion-sydney-dossier',
    editorialGroupId: 'grp-sydney-dossier',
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
        channelLabel: 'Enciclopédia Oficial (Notion)',
      },
      en: {
        title: 'Official Dossier — Sydney Smoke',
        summary:
          'Dedicated encyclopedia record for Sydney Smoke covering her physical attributes, white smoke manifestation, and visual references.',
        imageAlt: 'Official costume reference sheet of Sydney Smoke with front, side and back views',
        channelLabel: 'Official Encyclopedia (Notion)',
      },
      ru: {
        title: 'Официальное досье — Sydney Smoke',
        summary:
          'Отдельная статья о Sydney Smoke в официальной энциклопедии с описанием внешности и проявления белого дыма.',
        imageAlt: 'Официальный референс-лист костюма Sydney Smoke в трёх ракурсах',
        channelLabel: 'Официальная энциклопедия (Notion)',
      },
    },
  },
];

export function getPublishedReleases(): ReleaseItem[] {
  return RELEASES.filter((item) => item.status === 'published').sort((a, b) => a.order - b.order);
}

/**
 * Groups language editions under stable editorial topics so the site never
 * displays redundant duplicate cards while preserving exact source URLs/languages.
 */
export function getGroupedReleases(locale: Locale): GroupedRelease[] {
  const published = getPublishedReleases();
  const groupMap = new Map<string, ReleaseItem[]>();

  for (const item of published) {
    const bucket = groupMap.get(item.editorialGroupId);
    if (bucket) {
      bucket.push(item);
    } else {
      groupMap.set(item.editorialGroupId, [item]);
    }
  }

  const result: GroupedRelease[] = [];
  for (const [groupId, items] of groupMap.entries()) {
    const sorted = [...items].sort((a, b) => a.order - b.order);
    const primary =
      sorted.find((entry) => entry.originalLocale === locale) ??
      sorted.find((entry) => entry.availableLocales.includes(locale)) ??
      sorted[0];
    const variants = sorted.filter((entry) => entry.id !== primary.id);

    result.push({
      groupId,
      category: primary.category,
      primary,
      variants,
      relatedCharacters: primary.relatedCharacters,
    });
  }

  return result;
}

export function getFeaturedGroupedRelease(locale: Locale): GroupedRelease {
  const groups = getGroupedReleases(locale);
  return groups.find((g) => g.primary.featured) ?? groups[0];
}

export function getActiveReleaseCategories(): ReleaseCategoryDefinition[] {
  const activeIds = new Set(getPublishedReleases().map((item) => item.category));
  return RELEASE_CATEGORIES.filter((cat) => activeIds.has(cat.id));
}

export function getCategoryLabel(categoryId: ReleaseCategoryId, locale: Locale): string {
  const found = RELEASE_CATEGORIES.find((cat) => cat.id === categoryId);
  return found ? found.labels[locale] : categoryId;
}
