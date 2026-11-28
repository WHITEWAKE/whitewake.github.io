import type { Locale } from '../lib/localization';

export interface CharacterFact {
  label: string;
  value: string;
}

export interface CharacterLocaleData {
  name: string;
  roleTitle: string;
  speciesLabel: string;
  universeLabel: string;
  summary: string;
  manifestationNote: string;
  portraitAlt: string;
  facts: CharacterFact[];
  visualTags: string[];
}

export interface CharacterEntry {
  id: string;
  slug: string;
  status: 'published' | 'draft';
  portraitSrc: string;
  portraitSrcSet: string;
  portraitWidth: number;
  portraitHeight: number;
  keyArtSrc: string;
  keyArtWidth: number;
  keyArtHeight: number;
  profileRoutes: Record<Locale, string>;
  dossierUrl: string;
  locales: Record<Locale, CharacterLocaleData>;
}

export const CHARACTERS: readonly CharacterEntry[] = [
  {
    id: 'sydney-smoke',
    slug: 'sydney-smoke',
    status: 'published',
    portraitSrc: '/assets/images/sydney.webp',
    portraitSrcSet:
      '/assets/images/sydney-480.webp 480w, /assets/images/sydney-720.webp 720w, /assets/images/sydney-960.webp 960w, /assets/images/sydney.webp 1087w',
    portraitWidth: 1087,
    portraitHeight: 1447,
    keyArtSrc: '/assets/images/img-01.webp',
    keyArtWidth: 1600,
    keyArtHeight: 800,
    profileRoutes: {
      'pt-BR': '/sydney-smoke.html',
      en: '/en/sydney-smoke.html',
      ru: '/ru/sydney-smoke.html',
    },
    dossierUrl:
      'https://whitewake.notion.site/Sydney-Smoke-42426126ca5681d8a67bdd7ef92f8a81',
    locales: {
      'pt-BR': {
        name: 'Sydney Smoke',
        roleTitle: 'Protagonista de WHITEWAKE',
        speciesLabel: 'Elyren',
        universeLabel: 'Asterra',
        summary:
          'Pertencente à espécie Elyren, Sydney Smoke atravessa os mistérios que ligam memória, identidade e existência. Sua habilidade publicamente conhecida é a manifestação de fumaça branca.',
        manifestationNote: 'Manifestação de fumaça branca',
        portraitAlt: 'Retrato oficial de Sydney Smoke em traje branco, preto e dourado',
        facts: [
          { label: 'Nome', value: 'Sydney Smoke' },
          { label: 'Idade', value: '21 anos' },
          { label: 'Espécie', value: 'Elyren' },
          { label: 'Universo', value: 'Asterra' },
          { label: 'Cabelos', value: 'Branco-prateados · Corte wolfcut curto' },
          { label: 'Olhos', value: 'Dracônicos vermelho-âmbar' },
          { label: 'Traços Elyren', value: 'Pequenas orelhas pontiagudas · Ausência de chifres' },
          { label: 'Habilidade conhecida', value: 'Manifestação de fumaça branca' },
        ],
        visualTags: ['Branco-prateado', 'Vermelho-âmbar', 'Fumaça branca'],
      },
      en: {
        name: 'Sydney Smoke',
        roleTitle: 'Protagonist of WHITEWAKE',
        speciesLabel: 'Elyren',
        universeLabel: 'Asterra',
        summary:
          'A member of the Elyren species, Sydney Smoke navigates the mysteries connecting memory, identity and existence. Her publicly known ability is the manifestation of white smoke.',
        manifestationNote: 'White smoke manifestation',
        portraitAlt: 'Official portrait of Sydney Smoke in a white, black and gold outfit',
        facts: [
          { label: 'Name', value: 'Sydney Smoke' },
          { label: 'Age', value: '21 years' },
          { label: 'Species', value: 'Elyren' },
          { label: 'Universe', value: 'Asterra' },
          { label: 'Hair', value: 'Silver-white · Short wolfcut' },
          { label: 'Eyes', value: 'Draconic red-amber' },
          { label: 'Elyren traits', value: 'Small pointed ears · No horns' },
          { label: 'Known ability', value: 'White smoke manifestation' },
        ],
        visualTags: ['Silver-white', 'Red-amber', 'White smoke'],
      },
      ru: {
        name: 'Сидни Смоук',
        roleTitle: 'Протагонистка WHITEWAKE',
        speciesLabel: 'Элирен',
        universeLabel: 'Астерра',
        summary:
          'Представительница вида Элирен, Сидни Смоук проходит сквозь тайны, связывающие память, идентичность и существование. Её известная способность — проявление белого дыма.',
        manifestationNote: 'Проявление белого дыма',
        portraitAlt: 'Официальный портрет Сидни Смоук в белом, чёрном и золотом облачении',
        facts: [
          { label: 'Имя', value: 'Сидни Смоук (Sydney Smoke)' },
          { label: 'Возраст', value: '21 год' },
          { label: 'Вид', value: 'Элирен (Elyren)' },
          { label: 'Вселенная', value: 'Астерра (Asterra)' },
          { label: 'Волосы', value: 'Серебристо-белые · Короткая стрижка вульфкат' },
          { label: 'Глаза', value: 'Драконьи красно-янтарные' },
          { label: 'Особенности вида', value: 'Небольшие заострённые уши · Без рогов' },
          { label: 'Известная способность', value: 'Проявление белого дыма' },
        ],
        visualTags: ['Серебристо-белый', 'Красно-янтарный', 'Белый дым'],
      },
    },
  },
];

export function getPublishedCharacters(): CharacterEntry[] {
  return CHARACTERS.filter((char) => char.status === 'published');
}

