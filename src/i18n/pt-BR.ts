import type { Locale, RouteKey } from '../lib/localization';

export interface SiteDictionary {
  locale: Locale;
  skipToContent: string;
  brandAria: string;
  breadcrumbsAriaLabel: string;
  menuOpen: string;
  menuClose: string;
  navAriaLabel: string;
  languageSelectorLabel: string;
  localeBanner: {
    promptByTarget: Record<Locale, string>;
    switchActionByTarget: Record<Locale, string>;
    dismissLabel: string;
  };
  nav: {
    home: string;
    universe: string;
    characters: string;
    volumes: string;
    releases: string;
    gallery: string;
    archive: string;
    encyclopedia: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    tagline: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    imageAlt: string;
  };
  homeSections: {
    latestRelease: {
      eyebrow: string;
      heading: string;
      allReleasesLink: string;
      readExternal: string;
      readInternal: string;
      variantsLabel: string;
    };
    about: {
      eyebrow: string;
      heading: string;
      lead: string;
      body: string;
      cta: string;
    };
    characterHighlight: {
      eyebrow: string;
      selectorLabel: string;
      rosterLabel: string;
      profileCta: string;
      collectionCta: string;
      dossierCta: string;
      allCharactersCta: string;
    };
    asterra: {
      eyebrow: string;
      heading: string;
      lead: string;
      body: string;
      pillars: Array<{ title: string; detail: string }>;
      cta: string;
      encyclopediaCta: string;
      imageAlt: string;
    };
    volumeOne: {
      eyebrow: string;
      title: string;
      status: string;
      provisionalNote: string;
      lead: string;
      body: string;
      cta: string;
    };
    narrativeArchive: {
      eyebrow: string;
      heading: string;
      lead: string;
      body: string;
      folioSpineLeft: string;
      folioSpineRight: string;
      bookTitle: string;
      bookSubtitle: string;
      bookStateLabel: string;
      cta: string;
      encyclopediaCta: string;
    };
    recentArticles: {
      eyebrow: string;
      heading: string;
      lead: string;
      viewAllCta: string;
    };
    galleryPreview: {
      eyebrow: string;
      heading: string;
      lead: string;
      cta: string;
      items: Array<{
        id: string;
        src: string;
        alt: string;
        caption: string;
        width: number;
        height: number;
        objectPosition: string;
      }>;
    };
  };
  charactersPage: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    heading: string;
    selectorLabel: string;
    profileCta: string;
    collectionEyebrow: string;
    collectionCta: string;
    archiveCta: string;
    dossierCta: string;
  };
  releasesPage: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    heading: string;
    lead: string;
    featuredEyebrow: string;
    listHeading: string;
    filterAll: string;
    filterLabel: string;
    emptyTitle: string;
    emptyBody: string;
    resetFilter: string;
    variantsLabel: string;
    originalTitleLabel: string;
    openRelease: string;
    mediumNotice: string;
  };
  asterraPage: {
    eyebrow: string;
    heading: string;
    lead: string;
    imageAlt: string;
    worldEyebrow: string;
    worldHeading: string;
    worldLead: string;
    worldParagraphs: string[];
    encyclopediaCta: string;
    archiveCta: string;
    mediumLinkLabel: string;
    featuredEyebrow: string;
    featuredHeading: string;
    featuredEntries: Array<{
      tag: string;
      title: string;
      summary: string;
      ctaLabel: string;
      hrefType: 'sydney' | 'archive' | 'encyclopedia';
    }>;
    realmsEyebrow: string;
    realmsHeading: string;
    realmsLead: string;
    realms: Array<{ title: string; summary: string }>;
    cartographyEyebrow: string;
    cartographyHeading: string;
    cartographyBody: string;
  };
  sydneyPage: {
    eyebrow: string;
    heading: string;
    sub: string;
    lead: string;
    heroImageAlt: string;
    portraitAlt: string;
    encyclopediaCta: string;
    archiveCta: string;
    viewerEyebrow: string;
    viewerCta: string;
    identityEyebrow: string;
    identityHeading: string;
    appearanceEyebrow: string;
    appearanceHeading: string;
    appearanceLead: string;
    smokeEyebrow: string;
    smokeHeading: string;
    smokeLead: string;
    smokeBody: string;
    smokeImageAlt: string;
    visualEyebrow: string;
    visualHeading: string;
    galleryCta: string;
    dossiersEyebrow: string;
    dossiersHeading: string;
  };
  volumesPage: {
    eyebrow: string;
    heading: string;
    lead: string;
    stageLabel: string;
    encyclopediaCta: string;
    archiveCta: string;
  };
  galleryPage: {
    eyebrow: string;
    heading: string;
    lead: string;
    filterAll: string;
    filterLabel: string;
    enlargePrefix: string;
    closeLabel: string;
    prevLabel: string;
    nextLabel: string;
    dialogAriaLabel: string;
    emptyTitle: string;
    emptyBody: string;
    resetFilter: string;
  };
  archivePage: {
    eyebrow: string;
    heading: string;
    libraryTitle: string;
    lead: string;
    enterReaderCta: string;
    backToLibraryCta: string;
    chaptersHeading: string;
    selectChapterLabel: string;
    progressLabel: string;
    prevChapter: string;
    nextChapter: string;
    viewProfileCta: string;
    encyclopediaCta: string;
  };
  notFoundPage: {
    eyebrow: string;
    heading: string;
    lead: string;
    body: string;
    homeCta: string;
    secondaryCta: string;
  };
  footer: {
    tagline: string;
    portalHeading: string;
    channelsHeading: string;
    encyclopedia: string;
    sydneyEncyclopedia: string;
    medium: string;
    pinterest: string;
    github: string;
    contact: string;
    mediaCenter: string;
    copyright: string;
  };
  experience: {
    boot: {
      ariaLabel: string;
      skipLabel: string;
    };
    modes: {
      groupLabel: string;
      cinematic: string;
      balanced: string;
      reduced: string;
      soundEnable: string;
      soundDisable: string;
      scrollCue: string;
    };
    navExtras: {
      backToTop: string;
    };
    characterVisuals: {
      collectionEyebrow: string;
      collectionHeading: string;
      collectionLead: string;
      prevArt: string;
      nextArt: string;
      fullscreenArt: string;
      keyVisualTabsLabel: string;
    };
    galleryModes: {
      viewLabel: string;
      gridView: string;
      exhibitionView: string;
      exhibitionLabel: string;
    };
    archiveTools: {
      immersiveEnter: string;
      immersiveExit: string;
      fontLabel: string;
      fontSmall: string;
      fontMedium: string;
      fontLarge: string;
      bookmarkAdd: string;
      bookmarkRemove: string;
      bookmarkedBadge: string;
      resumeCta: string;
    };
    releasesExtras: {
      showingLabel: string;
    };
  };
  routeMeta: Record<RouteKey, { title: string; description: string }>;
}

export const ptBR: SiteDictionary = {
  locale: 'pt-BR',
  skipToContent: 'Pular para o conteúdo',
  brandAria: 'WHITEWAKE — Início',
  breadcrumbsAriaLabel: 'Trilha de navegação',
  menuOpen: 'Menu',
  menuClose: 'Fechar menu',
  navAriaLabel: 'Navegação principal',
  languageSelectorLabel: 'Selecionar idioma',
  localeBanner: {
    promptByTarget: {
      'pt-BR': 'Esta página também está disponível em português do Brasil.',
      en: 'This page is also available in English.',
      ru: 'Эта страница также доступна на русском языке.',
    },
    switchActionByTarget: {
      'pt-BR': 'Ler em Português',
      en: 'Switch to English',
      ru: 'Перейти на русский',
    },
    dismissLabel: 'Dispensar sugestão de idioma',
  },
  nav: {
    home: 'Início',
    universe: 'Universo',
    characters: 'Personagens',
    volumes: 'Volumes',
    releases: 'Lançamentos',
    gallery: 'Galeria',
    archive: 'Arquivo',
    encyclopedia: 'Enciclopédia',
  },
  hero: {
    eyebrow: 'UNIVERSO LITERÁRIO OFICIAL',
    title: 'WHITEWAKE',
    tagline: 'Memória. Identidade. Existência.',
    description:
      'Uma obra de fantasia sombria, mistério e horror metafísico, ambientada no universo de Asterra.',
    primaryCta: 'Explorar o universo',
    secondaryCta: 'Conhecer personagens',
    imageAlt: 'Sydney Smoke sob as duas luas de Asterra',
  },
  homeSections: {
    latestRelease: {
      eyebrow: 'DESTAQUE EDITORIAL',
      heading: 'Leitura introdutória',
      allReleasesLink: 'Ver todos os lançamentos',
      readExternal: 'Ler publicação',
      readInternal: 'Acessar registro',
      variantsLabel: 'Edições disponíveis',
    },
    about: {
      eyebrow: 'A OBRA',
      heading: 'O que resta quando a memória se perde?',
      lead: 'WHITEWAKE explora os limites da memória, da identidade e da própria existência em um mundo onde nem tudo é aquilo que aparenta ser.',
      body: 'Entre mistérios, civilizações e fenômenos inexplicáveis, Asterra guarda histórias que transcendem o tempo e a compreensão de seus habitantes.',
      cta: 'Explorar Asterra e os volumes',
    },
    characterHighlight: {
      eyebrow: 'PROTAGONISTA',
      selectorLabel: 'Seleção de personagens',
      rosterLabel: 'Personagens',
      profileCta: 'Perfil de Sydney Smoke',
      collectionCta: 'Character Collection',
      dossierCta: 'Enciclopédia Oficial',
      allCharactersCta: 'Explorar personagens',
    },
    asterra: {
      eyebrow: 'UNIVERSO',
      heading: 'Asterra — um mundo sob duas luas',
      lead: 'Civilizações, espécies, organizações e fenômenos sobrenaturais entrelaçam-se sob o céu duplo de Asterra.',
      body: 'De paisagens crepusculares a registros ancestrais, cada fragmento descoberto revela um mundo que se recusa ao esquecimento.',
      pillars: [
        {
          title: 'Espécies & Civilizações',
          detail: 'Os povos, traços singulares e estruturas que moldam Asterra.',
        },
        {
          title: 'Fenômenos Sobrenaturais',
          detail: 'Manifestações inexplicáveis que atravessam a memória e a matéria.',
        },
        {
          title: 'Enciclopédia Oficial',
          detail: 'Acervo vivo de verbetes, histórias e registros de Asterra no Notion.',
        },
      ],
      cta: 'Explorar Asterra',
      encyclopediaCta: 'Consultar enciclopédia',
      imageAlt:
        'Paisagem noturna panorâmica de Asterra sob duas luas, com montanhas, vale arborizado, cursos d’água e neblina',
    },
    volumeOne: {
      eyebrow: 'OBRA LITERÁRIA',
      title: 'WHITEWAKE — VOLUME I',
      status: 'Em desenvolvimento',
      provisionalNote: 'Capa oficial apresentada. Selecione a edição para ampliar.',
      lead: 'O primeiro volume literário ambientado no universo de Asterra.',
      body: 'Detalhes editoriais completos e o anúncio de publicação serão compartilhados pelos canais oficiais de WHITEWAKE.',
      cta: 'Explorar volumes',
    },
    narrativeArchive: {
      eyebrow: 'NARRATIVE ARCHIVE',
      heading: 'Cada existência guarda uma história.',
      lead: 'Explore os arquivos individuais dos personagens de WHITEWAKE. Dossiês, registros e histórias reunidos em uma biblioteca em constante expansão.',
      body: 'Entre diretamente no primeiro volume dedicado a Sydney Smoke ou percorra os registros ligados à enciclopédia oficial.',
      folioSpineLeft: 'ARQUIVO NARRATIVO',
      folioSpineRight: '01 / ELYREN',
      bookTitle: 'Arquivo I — Sydney Smoke',
      bookSubtitle: 'Identidade, espécie, fumaça branca e estudos visuais',
      bookStateLabel: 'Volume inaugural disponível para leitura',
      cta: 'Entrar na biblioteca',
      encyclopediaCta: 'Arquivo oficial no Notion',
    },
    recentArticles: {
      eyebrow: 'LEITURAS SELECIONADAS',
      heading: 'Publicações do universo',
      lead: 'Ensaios, apresentações de personagem e entradas fundamentais publicadas no Medium oficial e na enciclopédia de WHITEWAKE.',
      viewAllCta: 'Abrir centro editorial',
    },
    galleryPreview: {
      eyebrow: 'EXPOSIÇÃO VISUAL',
      heading: 'Galeria oficial',
      lead: 'Ilustrações originais, estudos de figurino e cenários de WHITEWAKE preservados com fidelidade artística.',
      cta: 'Ver exposição completa',
      items: [
        {
          id: 'img-01',
          src: '/assets/images/img-01.webp',
          alt: 'WHITEWAKE — Arte principal de Sydney Smoke diante de estruturas urbanas',
          caption: 'Horizonte de Asterra',
          width: 1600,
          height: 800,
          objectPosition: '42% 20%',
        },
        {
          id: 'img-08',
          src: '/assets/images/img-08.webp',
          alt: 'WHITEWAKE — Sydney Smoke em traje branco e dourado sobre uma escadaria iluminada',
          caption: 'Traje Cerimonial na Escadaria',
          width: 1087,
          height: 1447,
          objectPosition: '50% 14%',
        },
        {
          id: 'img-09',
          src: '/assets/images/img-09.webp',
          alt: 'WHITEWAKE — Ilustração em ambiente externo com Sydney Smoke e dois gatos em uma praça',
          caption: 'Praça Ensolarada e Gatos',
          width: 1600,
          height: 900,
          objectPosition: '50% 18%',
        },
        {
          id: 'img-13',
          src: '/assets/images/img-13.webp',
          alt: 'WHITEWAKE — Interior antigo com quadros emoldurados apoiados sobre um móvel de madeira',
          caption: 'Sala em Ruínas e Molduras',
          width: 1600,
          height: 900,
          objectPosition: '50% 50%',
        },
      ],
    },
  },
  charactersPage: {
    metaTitle: 'Personagens — WHITEWAKE',
    metaDescription: 'Conheça Sydney Smoke e as figuras de WHITEWAKE no universo de Asterra.',
    eyebrow: 'ELENCO DE WHITEWAKE',
    heading: 'Personagens',
    selectorLabel: 'Seleção de personagens',
    profileCta: 'Explorar perfil de Sydney Smoke',
    collectionEyebrow: 'CHARACTER COLLECTION',
    collectionCta: 'Explorar personagem',
    archiveCta: 'Abrir no Narrative Archive',
    dossierCta: 'Verbete na Enciclopédia',
  },
  releasesPage: {
    metaTitle: 'Lançamentos e Publicações — WHITEWAKE',
    metaDescription:
      'Centro editorial de WHITEWAKE: artigos introdutórios, dossiês de personagens e novidades de Asterra.',
    eyebrow: 'CENTRO EDITORIAL',
    heading: 'Lançamentos e publicações',
    lead: 'Artigos, apresentações oficiais e entradas enciclopédicas que aprofundam o universo de WHITEWAKE.',
    featuredEyebrow: 'EM EVIDÊNCIA',
    listHeading: 'Publicações reunidas por tema',
    filterAll: 'Todas as categorias',
    filterLabel: 'Filtrar publicações por categoria',
    emptyTitle: 'Nenhuma publicação nesta categoria ainda',
    emptyBody: 'Novas entradas serão incorporadas conforme o avanço da franquia.',
    resetFilter: 'Exibir todas',
    variantsLabel: 'Idiomas disponíveis:',
    originalTitleLabel: 'Título original',
    openRelease: 'Ler publicação',
    mediumNotice:
      'Os textos publicados no Medium oficial preservam o idioma original de cada edição.',
  },
  asterraPage: {
    eyebrow: 'O MUNDO DE WHITEWAKE',
    heading: 'ASTERRA',
    lead: 'Um mundo sob duas luas.',
    imageAlt:
      'Representação ambiental oficial de Asterra sob duas luas: vale extenso, montanhas, neblina atmosférica e cursos d’água',
    worldEyebrow: 'ATMOSFERA',
    worldHeading: 'Além do visível',
    worldLead:
      'Asterra é um mundo onde memórias fragmentadas, antigas linhagens e fenômenos silenciosos moldam o destino de quem nele desperta.',
    worldParagraphs: [
      'Sob duas luas, cidades contemporâneas erguem-se sobre ruínas esquecidas enquanto instituições, espécies e forças inexplicáveis coexistem em equilíbrio frágil.',
      'Dos registros sobre os Elyren às manifestações de fumaça branca, cada detalhe de Asterra expande o mistério central de WHITEWAKE.',
    ],
    encyclopediaCta: 'Consultar Enciclopédia Oficial',
    archiveCta: 'Explorar Narrative Archive',
    mediumLinkLabel: 'Ler ensaio sobre Asterra no Medium',
    featuredEyebrow: 'REGISTROS EM DESTAQUE',
    featuredHeading: 'Portas de entrada no mundo',
    featuredEntries: [
      {
        tag: 'ESPÉCIE · ELYREN',
        title: 'Sydney Smoke e os Elyren',
        summary:
          'Cabelos branco-prateados, olhos dracônicos vermelho-âmbar e pequenas orelhas pontiagudas definem a figura visível dos Elyren em Asterra.',
        ctaLabel: 'Abrir perfil de Sydney',
        hrefType: 'sydney',
      },
      {
        tag: 'FENÔMENO · FUMAÇA BRANCA',
        title: 'A Manifestação da Fumaça Branca',
        summary:
          'Fios de fumaça pálida que respondem à presença de Sydney Smoke sem revelar ainda sua lei oculta.',
        ctaLabel: 'Ler no Archive',
        hrefType: 'archive',
      },
      {
        tag: 'ACERVO · NOTION',
        title: 'Enciclopédia Oficial de Asterra',
        summary:
          'Referência externa contínua com verbetes de universo, conceitos fundamentais e arquivos complementares.',
        ctaLabel: 'Acessar enciclopédia',
        hrefType: 'encyclopedia',
      },
    ],
    realmsEyebrow: 'HORIZONTES DE ASTERRA',
    realmsHeading: 'Territórios e áreas do universo',
    realmsLead:
      'Domínios que compõem o mapa vivo de Asterra e recebem novos registros ao longo da obra.',
    realms: [
      {
        title: 'Geografia',
        summary: 'Relevo, climas e regiões distintas distribuídas sob as duas luas.',
      },
      {
        title: 'Cartografia',
        summary: 'Mapas regionais e rotas em preparação para consulta direta.',
      },
      {
        title: 'Civilizações',
        summary: 'Sociedades urbanas, costumes e legados históricos de Asterra.',
      },
      {
        title: 'Organizações',
        summary: 'Ordens, instituições e forças que atuam nos bastidores do mundo.',
      },
      {
        title: 'Conceitos',
        summary: 'Noções filosóficas e metafísicas que regem memória e identidade.',
      },
      {
        title: 'Registros complementares',
        summary: 'Ensaios, notas visuais e livros interligados ao acervo oficial.',
      },
    ],
    cartographyEyebrow: 'CARTOGRAFIA OFICIAL',
    cartographyHeading: 'Mapas de Asterra',
    cartographyBody:
      'Os mapas ilustrados oficiais e visões regionais de Asterra serão integrados nesta seção assim que disponibilizados para consulta.',
  },
  sydneyPage: {
    eyebrow: 'PERSONAGEM CENTRAL',
    heading: 'Sydney Smoke',
    sub: 'ELYREN · ASTERRA',
    lead: 'Protagonista de WHITEWAKE, cuja jornada atravessa memória, identidade e existência sob o céu de duas luas.',
    heroImageAlt: 'Sydney Smoke diante das torres urbanas de Asterra',
    portraitAlt: 'Retrato oficial de Sydney Smoke em uniforme cerimonial branco, preto e dourado',
    encyclopediaCta: 'Dossiê na Enciclopédia',
    archiveCta: 'Ler no Narrative Archive',
    viewerEyebrow: 'VISUALIZADOR INTERATIVO',
    viewerCta: 'Explorar Sydney Smoke',
    identityEyebrow: 'FICHA DA PERSONAGEM',
    identityHeading: 'Identidade e presença',
    appearanceEyebrow: 'DOSSIÊ DE APARÊNCIA',
    appearanceHeading: 'Anatomia Elyren e estudos de figurino',
    appearanceLead:
      'Folhas oficiais de referência preservadas em visão integral para destacar traços faciais, orelhas pontiagudas, olhos dracônicos e emblemas do uniforme.',
    smokeEyebrow: 'FENÔMENO SINGULAR',
    smokeHeading: 'Manifestação de fumaça branca',
    smokeLead:
      'Entre os enigmas que envolvem Sydney Smoke, sua habilidade mais visível manifesta-se como fios densos de fumaça branca.',
    smokeBody:
      'Nas composições oficiais, a fumaça branca emerge junto à sua mão erguida ou acompanha seus passos ao anoitecer — um sinal cuja origem permanece entre os grandes mistérios de WHITEWAKE.',
    smokeImageAlt:
      'Ilustração oficial de Sydney Smoke evocando fios de fumaça branca na mão direita',
    visualEyebrow: 'ESTUDOS SELECIONADOS',
    visualHeading: 'Retratos e composições recentes',
    galleryCta: 'Ver toda a galeria',
    dossiersEyebrow: 'LEITURAS ASSOCIADAS',
    dossiersHeading: 'Ensaios e dossiês sobre a personagem',
  },
  volumesPage: {
    eyebrow: 'EXPOSIÇÃO LITERÁRIA',
    heading: 'Volumes',
    lead: 'As edições literárias que inauguram a travessia de WHITEWAKE em Asterra.',
    stageLabel: 'Estágio atual',
    encyclopediaCta: 'Acompanhar enciclopédia',
    archiveCta: 'Abrir Narrative Archive',
  },
  galleryPage: {
    eyebrow: 'EXPOSIÇÃO VISUAL',
    heading: 'Galeria oficial',
    lead: 'Ilustrações originais, retratos, folhas de referência e cenários de Sydney Smoke em Asterra.',
    filterAll: 'Todas as obras',
    filterLabel: 'Filtrar obras por categoria',
    enlargePrefix: 'Ampliar obra',
    closeLabel: 'Fechar visualização',
    prevLabel: 'Ilustração anterior',
    nextLabel: 'Próxima ilustração',
    dialogAriaLabel: 'Visualização ampliada de obra oficial',
    emptyTitle: 'Nenhuma obra nesta categoria',
    emptyBody: 'Selecione outra categoria ou retorne à exposição completa.',
    resetFilter: 'Mostrar todas as obras',
  },
  archivePage: {
    eyebrow: 'BIBLIOTECA DE WHITEWAKE',
    heading: 'Narrative Archive',
    libraryTitle: 'Cada existência guarda uma história.',
    lead: 'Explore os arquivos individuais dos personagens de WHITEWAKE. Dossiês, registros e histórias reunidos em uma biblioteca em constante expansão.',
    enterReaderCta: 'Abrir arquivo',
    backToLibraryCta: 'Retornar à biblioteca',
    chaptersHeading: 'Índice de leitura',
    selectChapterLabel: 'Navegação entre capítulos do livro',
    progressLabel: 'Progresso de leitura',
    prevChapter: 'Capítulo anterior',
    nextChapter: 'Próximo capítulo',
    viewProfileCta: 'Perfil de Sydney Smoke',
    encyclopediaCta: 'Enciclopédia no Notion',
  },
  notFoundPage: {
    eyebrow: 'AUSÊNCIA',
    heading: 'Nem tudo permanece.',
    lead: 'Página não encontrada.',
    body: 'O caminho que você procura não está mais aqui.',
    homeCta: 'Retornar ao início',
    secondaryCta: 'Explorar o universo',
  },
  footer: {
    tagline: 'Memória. Identidade. Existência.',
    portalHeading: 'Portal',
    channelsHeading: 'Canais Oficiais',
    encyclopedia: 'Enciclopédia Oficial (Notion)',
    sydneyEncyclopedia: 'Dossiê Sydney Smoke',
    medium: 'Medium Oficial',
    pinterest: 'Pinterest Oficial',
    github: 'GitHub',
    contact: 'Contato institucional',
    mediaCenter: 'Imprensa',
    copyright:
      '© 2026 WHITEWAKE. Todos os direitos reservados. Os materiais literários e visuais originais são protegidos por direitos autorais.',
  },
  experience: {
    boot: {
      ariaLabel: 'Introdução cinematográfica de WHITEWAKE',
      skipLabel: 'Pular introdução',
    },
    modes: {
      groupLabel: 'Intensidade visual',
      cinematic: 'CINEMATIC',
      balanced: 'BALANCED',
      reduced: 'REDUCED',
      soundEnable: 'Ativar som sutil de interface',
      soundDisable: 'Silenciar som de interface',
      scrollCue: 'Descer para explorar',
    },
    navExtras: {
      backToTop: 'Voltar ao topo',
    },
    characterVisuals: {
      collectionEyebrow: 'COLEÇÃO VISUAL OFICIAL',
      collectionHeading: 'Ilustrações e estudos autorizados',
      collectionLead: 'Explore em detalhe cada retrato e composição preservando proporções e atmosfera originais.',
      prevArt: 'Ilustração anterior',
      nextArt: 'Próxima ilustração',
      fullscreenArt: 'Abrir em tela cheia',
      keyVisualTabsLabel: 'Seleção visual de personagem',
    },
    galleryModes: {
      viewLabel: 'Modo de exibição',
      gridView: 'Grade editorial',
      exhibitionView: 'Exposição',
      exhibitionLabel: 'Sala de exposição visual',
    },
    archiveTools: {
      immersiveEnter: 'Leitura imersiva',
      immersiveExit: 'Sair do modo imersivo',
      fontLabel: 'Tamanho da leitura',
      fontSmall: 'P',
      fontMedium: 'M',
      fontLarge: 'G',
      bookmarkAdd: 'Marcar capítulo',
      bookmarkRemove: 'Capítulo marcado',
      bookmarkedBadge: 'Marcado',
      resumeCta: 'Retomar última leitura',
    },
    releasesExtras: {
      showingLabel: 'publicações exibidas',
    },
  },
  routeMeta: {
    home: {
      title: 'WHITEWAKE — Universo literário oficial',
      description:
        'Uma obra de fantasia sombria, mistério e horror metafísico, ambientada no universo de Asterra.',
    },
    asterra: {
      title: 'Asterra — O universo de WHITEWAKE',
      description: 'Conheça Asterra, o mundo sob duas luas onde se passa WHITEWAKE.',
    },
    characters: {
      title: 'Personagens — WHITEWAKE',
      description: 'Conheça Sydney Smoke e os personagens do universo de WHITEWAKE.',
    },
    'sydney-smoke': {
      title: 'Sydney Smoke — WHITEWAKE',
      description:
        'Sydney Smoke é a protagonista Elyren de WHITEWAKE. Conheça sua identidade, estudos visuais e a manifestação de fumaça branca.',
    },
    'character-collection': {
      title: 'WHITEWAKE — Character Collection | Sydney Smoke',
      description:
        'Apresentação interativa em tela cheia dos personagens oficiais de WHITEWAKE: sprites transparentes, figurinos autorizados, expressões faciais e manifestação de fumaça branca.',
    },
    volumes: {
      title: 'Volumes — WHITEWAKE',
      description: 'Conheça WHITEWAKE — VOLUME I, atualmente em desenvolvimento.',
    },
    releases: {
      title: 'Lançamentos — WHITEWAKE',
      description:
        'Centro editorial de artigos, dossiês e novidades oficiais de WHITEWAKE.',
    },
    gallery: {
      title: 'Galeria oficial — WHITEWAKE',
      description:
        'Exposição visual oficial de Sydney Smoke e dos cenários de WHITEWAKE.',
    },
    archive: {
      title: 'Narrative Archive — WHITEWAKE',
      description:
        'Biblioteca narrativa com os arquivos individuais dos personagens de WHITEWAKE.',
    },
    'media-center': {
      title: 'Imprensa & Media Center Oficial — WHITEWAKE',
      description:
        'Central oficial de imprensa da franquia WHITEWAKE: dossiers em PDF, Fact Sheet, diretrizes visuais, logotipos, perfil de Sydney Smoke, Asterra, Volume I, comunicados e pacotes de distribuição.',
    },
    '404': {
      title: '404 — Nem tudo permanece — WHITEWAKE',
      description: 'Página não encontrada em WHITEWAKE.',
    },
  },
};
