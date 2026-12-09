import type {
  CharacterEntry,
  CharacterFact,
  CharacterFactId,
  CharacterLocaleData,
} from '../lib/contracts/character';
import { CHARACTER_SCHEMA_VERSION } from '../lib/contracts/character';
import type { Locale } from '../lib/localization';
import { getGalleryItems, type GalleryItem } from './gallery';

export type { CharacterEntry, CharacterFact, CharacterFactId, CharacterLocaleData };

export const CHARACTERS: readonly CharacterEntry[] = [
  {
    schemaVersion: CHARACTER_SCHEMA_VERSION,
    id: 'sydney-smoke',
    slug: 'sydney-smoke',
    status: 'published',
    permissions: {
      allowInShowcase: true,
      allowInStructuredData: true,
      allowExternalSync: true,
    },
    portraitSrc: '/assets/images/sydney.webp',
    portraitSrcSet:
      '/assets/images/sydney-480.webp 480w, /assets/images/sydney-720.webp 720w, /assets/images/sydney-960.webp 960w, /assets/images/sydney.webp 1087w',
    portraitWidth: 1087,
    portraitHeight: 1447,
    keyArtSrc: '/assets/images/img-01.webp',
    keyArtWidth: 1600,
    keyArtHeight: 800,
    compactFactIds: ['height', 'weight', 'species', 'manifestation'],
    visuals: {
      heroArtworkId: 'img-01',
      showcaseArtworkIds: ['img-02', 'img-06', 'img-08', 'img-12'],
      referenceSheetIds: ['img-03', 'img-04'],
      signatureArtworkId: 'img-06',
      studyArtworkIds: ['img-02', 'img-07', 'img-08', 'img-10', 'img-11', 'img-12'],
    },
    profileRoutes: {
      'pt-BR': '/sydney-smoke.html',
      en: '/en/sydney-smoke.html',
      ru: '/ru/sydney-smoke.html',
    },
    dossierUrl:
      'https://whitewake.notion.site/Sydney-Smoke-42426126ca5681d8a67bdd7ef92f8a81',
    seo: {
      entityId: 'https://whitewake.github.io/sydney-smoke.html#character',
      sameAs: ['https://whitewake.notion.site/Sydney-Smoke-42426126ca5681d8a67bdd7ef92f8a81'],
      schemaDescription: {
        'pt-BR': 'Personagem ficcional protagonista de WHITEWAKE.',
        en: 'Fictional protagonist of WHITEWAKE.',
        ru: 'Вымышленная протагонистка вселенной WHITEWAKE.',
      },
    },
    narrativeLinks: [
      { type: 'archive-book', targetId: 'sydney-smoke' },
      {
        type: 'external-dossier',
        targetId: 'notion-sydney-smoke',
        url: 'https://whitewake.notion.site/Sydney-Smoke-42426126ca5681d8a67bdd7ef92f8a81',
      },
    ],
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
          { id: 'name', label: 'Nome', value: 'Sydney Smoke' },
          { id: 'age', label: 'Idade', value: '21 anos' },
          { id: 'height', label: 'Altura', value: '1,59 m' },
          { id: 'weight', label: 'Peso', value: '61 kg' },
          { id: 'species', label: 'Espécie', value: 'Elyren' },
          { id: 'universe', label: 'Universo', value: 'Asterra' },
          { id: 'hair', label: 'Cabelos', value: 'Branco-prateados · Corte wolfcut curto' },
          { id: 'eyes', label: 'Olhos', value: 'Dracônicos vermelho-âmbar' },
          {
            id: 'racialTraits',
            label: 'Traços Elyren',
            value: 'Pequenas orelhas com extremidade superior pontiaguda · Ausência de chifres',
          },
          { id: 'manifestation', label: 'Manifestação', value: 'Fumaça branca' },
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
          { id: 'name', label: 'Name', value: 'Sydney Smoke' },
          { id: 'age', label: 'Age', value: '21 years' },
          { id: 'height', label: 'Height', value: '1.59 m' },
          { id: 'weight', label: 'Weight', value: '61 kg' },
          { id: 'species', label: 'Species', value: 'Elyren' },
          { id: 'universe', label: 'Universe', value: 'Asterra' },
          { id: 'hair', label: 'Hair', value: 'Silver-white · Short wolfcut' },
          { id: 'eyes', label: 'Eyes', value: 'Draconic red-amber' },
          {
            id: 'racialTraits',
            label: 'Elyren traits',
            value: 'Small pointed-tip ears · Absence of horns',
          },
          { id: 'manifestation', label: 'Manifestation', value: 'White smoke' },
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
          { id: 'name', label: 'Имя', value: 'Sydney Smoke' },
          { id: 'age', label: 'Возраст', value: '21 год' },
          { id: 'height', label: 'Рост', value: '1,59 м' },
          { id: 'weight', label: 'Вес', value: '61 кг' },
          { id: 'species', label: 'Вид', value: 'Elyren' },
          { id: 'universe', label: 'Вселенная', value: 'Asterra' },
          { id: 'hair', label: 'Волосы', value: 'Серебристо-белые · Короткий Wolfcut' },
          { id: 'eyes', label: 'Глаза', value: 'Драконьи красно-янтарные' },
          {
            id: 'racialTraits',
            label: 'Черты Elyren',
            value: 'Небольшие уши со слегка заострённым кончиком · Отсутствие рогов',
          },
          { id: 'manifestation', label: 'Способность', value: 'Проявление белого дыма' },
        ],
        visualTags: ['Серебристо-белый', 'Красно-янтарный', 'Белый дым'],
      },
    },
  },
];

export function filterPublishedCharacters(
  entries: readonly CharacterEntry[] = CHARACTERS
): CharacterEntry[] {
  return entries.filter((char) => char.status === 'published');
}

export function getPublishedCharacters(): CharacterEntry[] {
  return filterPublishedCharacters(CHARACTERS);
}

export function getCharacterById(
  id: string,
  entries: readonly CharacterEntry[] = CHARACTERS
): CharacterEntry | undefined {
  return filterPublishedCharacters(entries).find((char) => char.id === id);
}

export function getCharacterFactsByIds(
  character: CharacterEntry,
  locale: Locale,
  factIds: readonly CharacterFactId[]
): CharacterFact[] {
  const facts = character.locales[locale]?.facts ?? [];
  const byId = new Map(facts.map((fact) => [fact.id, fact] as const));
  return factIds
    .map((factId) => byId.get(factId))
    .filter((fact): fact is CharacterFact => Boolean(fact));
}

export interface CharacterGallerySelection {
  hero?: GalleryItem;
  showcase: GalleryItem[];
  referenceSheets: GalleryItem[];
  signature?: GalleryItem;
  studies: GalleryItem[];
  allLightboxItems: GalleryItem[];
}

export function getCharacterGallerySelection(
  character: CharacterEntry,
  galleryItems: readonly GalleryItem[] = getGalleryItems()
): CharacterGallerySelection {
  const byId = new Map(galleryItems.map((item) => [item.id, item] as const));
  const resolveList = (ids: readonly string[]) =>
    ids.map((id) => byId.get(id)).filter((item): item is GalleryItem => Boolean(item));

  const hero = character.visuals.heroArtworkId
    ? byId.get(character.visuals.heroArtworkId)
    : undefined;
  const showcase = resolveList(character.visuals.showcaseArtworkIds);
  const referenceSheets = resolveList(character.visuals.referenceSheetIds);
  const signature = character.visuals.signatureArtworkId
    ? byId.get(character.visuals.signatureArtworkId)
    : undefined;
  const studies = resolveList(character.visuals.studyArtworkIds);

  const collectionItems = [
    ...studies,
    ...(signature ? [signature] : []),
    ...referenceSheets,
  ];
  const allLightboxItems = [
    ...referenceSheets,
    ...(signature ? [signature] : []),
    ...studies,
  ];

  void collectionItems;
  return {
    hero,
    showcase,
    referenceSheets,
    signature,
    studies,
    allLightboxItems,
  };
}
