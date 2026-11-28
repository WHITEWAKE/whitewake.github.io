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
          'Protagonista de WHITEWAKE, Sydney Smoke é uma Elyren cuja jornada atravessa os mistérios da memória, da identidade e da existência. Sua manifestação de fumaça branca constitui uma de suas características mais singulares.',
        manifestationNote: 'Manifestação de fumaça branca',
        portraitAlt: 'Retrato oficial de Sydney Smoke em traje branco, preto e dourado',
        facts: [
          { label: 'Nome', value: 'Sydney Smoke' },
          { label: 'Idade', value: '21 anos' },
          { label: 'Altura', value: '1,59 m' },
          { label: 'Peso', value: '61 kg' },
          { label: 'Espécie', value: 'Elyren' },
          { label: 'Universo', value: 'Asterra' },
          { label: 'Cabelos', value: 'Branco-prateados · Corte wolfcut curto' },
          { label: 'Olhos', value: 'Dracônicos vermelho-âmbar' },
          {
            label: 'Traços Elyren',
            value: 'Pequenas orelhas com extremidade superior pontiaguda · Ausência de chifres',
          },
          { label: 'Manifestação', value: 'Fumaça branca' },
        ],
        visualTags: ['Branco-prateado', 'Vermelho-âmbar', 'Fumaça branca'],
      },
      en: {
        name: 'Sydney Smoke',
        roleTitle: 'Protagonist of WHITEWAKE',
        speciesLabel: 'Elyren',
        universeLabel: 'Asterra',
        summary:
          'Protagonist of WHITEWAKE, Sydney Smoke is an Elyren whose journey crosses the mysteries of memory, identity, and existence. Her manifestation of white smoke stands among her most distinctive traits.',
        manifestationNote: 'Manifestation of white smoke',
        portraitAlt: 'Official portrait of Sydney Smoke in a white, black and gold outfit',
        facts: [
          { label: 'Name', value: 'Sydney Smoke' },
          { label: 'Age', value: '21 years' },
          { label: 'Height', value: '1.59 m' },
          { label: 'Weight', value: '61 kg' },
          { label: 'Species', value: 'Elyren' },
          { label: 'Universe', value: 'Asterra' },
          { label: 'Hair', value: 'Silver-white · Short wolfcut' },
          { label: 'Eyes', value: 'Draconic red-amber' },
          {
            label: 'Elyren traits',
            value: 'Small pointed-tip ears · Absence of horns',
          },
          { label: 'Manifestation', value: 'White smoke' },
        ],
        visualTags: ['Silver-white', 'Red-amber', 'White smoke'],
      },
      ru: {
        name: 'Sydney Smoke',
        roleTitle: 'Главная героиня WHITEWAKE',
        speciesLabel: 'Elyren',
        universeLabel: 'Asterra',
        summary:
          'Главная героиня WHITEWAKE, Sydney Smoke принадлежит к виду Elyren; её путь пролегает сквозь тайны памяти, идентичности и существования. Проявление белого дыма — одна из её самых примечательных черт.',
        manifestationNote: 'Проявление белого дыма',
        portraitAlt: 'Официальный портрет Sydney Smoke в белом, чёрном и золотом костюме',
        facts: [
          { label: 'Имя', value: 'Sydney Smoke' },
          { label: 'Возраст', value: '21 год' },
          { label: 'Рост', value: '1,59 м' },
          { label: 'Вес', value: '61 кг' },
          { label: 'Вид', value: 'Elyren' },
          { label: 'Вселенная', value: 'Asterra' },
          { label: 'Волосы', value: 'Серебристо-белые · Короткий Wolfcut' },
          { label: 'Глаза', value: 'Драконьи красно-янтарные' },
          {
            label: 'Черты Elyren',
            value: 'Небольшие уши со слегка заострённым кончиком · Отсутствие рогов',
          },
          { label: 'Способность', value: 'Проявление белого дыма' },
        ],
        visualTags: ['Серебристо-белый', 'Красно-янтарный', 'Белый дым'],
      },
    },
  },
];

export function getPublishedCharacters(): CharacterEntry[] {
  return CHARACTERS.filter((char) => char.status === 'published');
}
