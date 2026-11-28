import { OFFICIAL_URLS, getCanonicalUrl, type Locale } from '../localization';

export interface StructuredDataInput {
  locale: Locale;
  pageUrl: string;
  title: string;
  description: string;
  includeCharacter?: boolean;
  characterImageUrl?: string;
  characterProfileUrl?: string;
}

export function buildStructuredDataJson(input: StructuredDataInput): string {
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Organization',
      '@id': `${OFFICIAL_URLS.site}/#organization`,
      name: 'WHITEWAKE',
      url: `${OFFICIAL_URLS.site}/`,
      logo: `${OFFICIAL_URLS.site}/assets/images/whitewake-wordmark.png`,
      sameAs: [
        OFFICIAL_URLS.github,
        OFFICIAL_URLS.encyclopedia,
        OFFICIAL_URLS.medium,
        OFFICIAL_URLS.pinterest,
      ],
      email: 'whitewakeofficial@gmail.com',
    },
    {
      '@type': 'WebSite',
      '@id': `${OFFICIAL_URLS.site}/#website`,
      url: `${OFFICIAL_URLS.site}/`,
      name: 'WHITEWAKE',
      publisher: { '@id': `${OFFICIAL_URLS.site}/#organization` },
      inLanguage: ['pt-BR', 'en', 'ru'],
    },
    {
      '@type': 'WebPage',
      '@id': `${input.pageUrl}#page`,
      url: input.pageUrl,
      name: input.title,
      description: input.description,
      inLanguage: input.locale,
      isPartOf: { '@id': `${OFFICIAL_URLS.site}/#website` },
    },
  ];

  if (input.includeCharacter) {
    const profileUrl =
      input.characterProfileUrl ?? getCanonicalUrl('sydney-smoke', input.locale);

    graph.push({
      '@type': 'Thing',
      '@id': `${OFFICIAL_URLS.site}/sydney-smoke.html#character`,
      name: 'Sydney Smoke',
      description:
        input.locale === 'pt-BR'
          ? 'Personagem ficcional protagonista de WHITEWAKE.'
          : input.locale === 'ru'
            ? 'Вымышленная протагонистка вселенной WHITEWAKE.'
            : 'Fictional protagonist of WHITEWAKE.',
      image: input.characterImageUrl ?? `${OFFICIAL_URLS.site}/assets/images/sydney.webp`,
      url: profileUrl,
      sameAs: OFFICIAL_URLS.sydneyEncyclopedia,
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}
