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
    credit: string;
  };
  homeSections: {
    latestRelease: {
      eyebrow: string;
      heading: string;
      allReleasesLink: string;
      readExternal: string;
      readInternal: string;
      originalLanguageNote: string;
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
      imageCaption: string;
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
    lead: string;
    rosterTitle: string;
    rosterHint: string;
    factsHeading: string;
    profileCta: string;
    dossierCta: string;
    archiveNote: string;
  };
  releasesPage: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    heading: string;
    lead: string;
    listHeading: string;
    filterAll: string;
    filterLabel: string;
    emptyTitle: string;
    emptyBody: string;
    resetFilter: string;
    availableIn: string;
    originalTitleLabel: string;
    openRelease: string;
    mediumNotice: string;
  };
  asterraPage: {
    eyebrow: string;
    heading: string;
    lead: string;
    imageAlt: string;
    imageCaption: string;
    worldEyebrow: string;
    worldHeading: string;
    worldLead: string;
    worldParagraphs: string[];
    encyclopediaCta: string;
    categoriesEyebrow: string;
    categoriesHeading: string;
    categoriesLead: string;
    categories: Array<{ title: string; status: string; summary: string }>;
    mediumLinkLabel: string;
  };
  sydneyPage: {
    eyebrow: string;
    heading: string;
    sub: string;
    lead: string;
    portraitAlt: string;
    portraitCaption: string;
    encyclopediaCta: string;
    archiveCta: string;
    identityEyebrow: string;
    identityHeading: string;
    sections: Array<{ title: string; body: string }>;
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
    pubEyebrow: string;
    title: string;
    status: string;
    provisionalNote: string;
    pubLead: string;
    pubBody: string;
    pubPolicyNote: string;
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
    lead: string;
    modeNotice: string;
    booksHeading: string;
    chaptersHeading: string;
    selectBookLabel: string;
    selectChapterLabel: string;
    prevChapter: string;
    nextChapter: string;
    viewProfileCta: string;
    encyclopediaCta: string;
    technicalNoteTitle: string;
    technicalNoteBody: string;
  };
  notFoundPage: {
    eyebrow: string;
    heading: string;
    lead: string;
    body: string;
    homeCta: string;
    releasesCta: string;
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
    copyright: string;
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
      'Uma franquia literária independente de fantasia sombria, mistério e horror metafísico, ambientada no universo de Asterra.',
    primaryCta: 'Explorar o universo',
    secondaryCta: 'Conhecer personagens',
    imageAlt: 'Sydney Smoke sob as duas luas de Asterra',
    credit: 'WHITEWAKE / ARTE OFICIAL',
  },
  homeSections: {
    latestRelease: {
      eyebrow: 'PUBLICAÇÃO EM DESTAQUE',
      heading: 'Lançamentos oficiais',
      allReleasesLink: 'Ver todos os lançamentos',
      readExternal: 'Ler no canal oficial',
      readInternal: 'Acessar conteúdo',
      originalLanguageNote: 'Idioma original do registro:',
    },
    about: {
      eyebrow: '01 / A OBRA',
      heading: 'O que resta quando a memória se perde?',
      lead: 'WHITEWAKE é uma obra literária independente construída em torno da memória, dos limites da identidade e das consequências da própria existência.',
      body: 'Com narrativa, dossiês de personagens, estudos visuais e construção de mundo contínua em Asterra, este portal reúne o cânone público aprovado e as atualizações oficiais da franquia.',
      cta: 'Explorar Asterra e os volumes',
    },
    characterHighlight: {
      eyebrow: '02 / ELENCO OFICIAL',
      selectorLabel: 'Seleção de personagens autorizados',
      rosterLabel: 'Personagens',
      profileCta: 'Acessar perfil de Sydney Smoke',
      dossierCta: 'Dossiê na enciclopédia',
      allCharactersCta: 'Abrir seleção de personagens',
    },
    asterra: {
      eyebrow: '03 / UNIVERSO',
      heading: 'Asterra — um mundo sob duas luas',
      lead: 'Civilizações, espécies, organizações e fenômenos sobrenaturais coexistem em um universo em expansão controlada.',
      body: 'Geografia, cartografia pública e registros conceituais de Asterra integram o arquivo oficial sem antecipar revelações centrais da narrativa.',
      pillars: [
        {
          title: 'Espécies & Civilizações',
          detail: 'Registros públicos sobre os povos e estruturas sociais de Asterra.',
        },
        {
          title: 'Fenômenos Sobrenaturais',
          detail: 'Manifestações e leis particulares documentadas no cânone aberto.',
        },
        {
          title: 'Enciclopédia Híbrida',
          detail: 'Integração contínua com o arquivo institucional oficial no Notion.',
        },
      ],
      cta: 'Explorar Asterra',
      encyclopediaCta: 'Consultar enciclopédia',
      imageAlt:
        'Ilustração oficial de ambiente em WHITEWAKE mostrando um interior desgastado com quadros emoldurados sobre um móvel de madeira sob a luz da janela',
      imageCaption: 'Ilustração oficial de ambiente do universo de WHITEWAKE.',
    },
    volumeOne: {
      eyebrow: '04 / OBRA LITERÁRIA',
      title: 'WHITEWAKE — VOLUME I',
      status: 'Em desenvolvimento',
      provisionalNote:
        'Representação tipográfica institucional provisória — capa definitiva não divulgada',
      lead: 'O primeiro volume literário ambientado no universo de Asterra.',
      body: 'Datas de publicação, especificações editoriais e capa oficial serão anunciadas exclusivamente pelos canais oficiais quando definidas.',
      cta: 'Página de volumes',
    },
    narrativeArchive: {
      eyebrow: '05 / NARRATIVE ARCHIVE',
      heading: 'Biblioteca narrativa oficial',
      lead: 'Infraestrutura editorial dedicada aos arquivos individuais de personagens, registros literários e documentos autorizados.',
      body: 'Estruturada em leitura editorial 2D acessível e preparada para futuras edições interativas em três dimensões sem abrir mão do conteúdo textual em HTML.',
      folioSpineLeft: 'ARQUIVO NARRATIVO',
      folioSpineRight: '01 / ELYREN',
      bookTitle: 'Arquivo I — Sydney Smoke',
      bookSubtitle: 'Dossiê público e registros introdutórios',
      bookStateLabel: 'Modo editorial 2D ativo · Suporte futuro 3D modular',
      cta: 'Abrir biblioteca narrativa',
      encyclopediaCta: 'Arquivo oficial completo',
    },
    recentArticles: {
      eyebrow: '06 / ARTIGOS & REGISTROS',
      heading: 'Leituras e atualizações oficiais',
      lead: 'Publicações introdutórias e dossiês publicados no Medium oficial e no acervo institucional de WHITEWAKE.',
      viewAllCta: 'Explorar centro de lançamentos',
    },
    galleryPreview: {
      eyebrow: '07 / ACERVO VISUAL',
      heading: 'Galeria oficial',
      lead: 'Ilustrações canônicas, estudos de figurino e ambientes de Asterra preservados em sua composição original.',
      cta: 'Abrir galeria completa',
      items: [
        {
          id: 'img-01',
          src: '/assets/images/img-01.webp',
          alt: 'WHITEWAKE — Arte principal de Sydney Smoke diante de estruturas urbanas',
          caption: 'Arte principal',
          width: 1600,
          height: 800,
          objectPosition: '42% 20%',
        },
        {
          id: 'img-08',
          src: '/assets/images/img-08.webp',
          alt: 'WHITEWAKE — Sydney Smoke em traje branco e dourado sobre uma escadaria iluminada',
          caption: 'Figurino branco e dourado',
          width: 1087,
          height: 1447,
          objectPosition: '50% 14%',
        },
        {
          id: 'img-09',
          src: '/assets/images/img-09.webp',
          alt: 'WHITEWAKE — Ilustração em ambiente externo com Sydney Smoke e dois gatos em uma praça',
          caption: 'Ambiente externo',
          width: 1600,
          height: 900,
          objectPosition: '50% 18%',
        },
        {
          id: 'img-13',
          src: '/assets/images/img-13.webp',
          alt: 'WHITEWAKE — Interior antigo com quadros emoldurados apoiados sobre um móvel de madeira',
          caption: 'Ilustração de ambiente',
          width: 1600,
          height: 900,
          objectPosition: '50% 50%',
        },
      ],
    },
  },
  charactersPage: {
    metaTitle: 'Personagens — WHITEWAKE',
    metaDescription:
      'Elenco público oficial de WHITEWAKE. Conheça Sydney Smoke e os registros autorizados do universo de Asterra.',
    eyebrow: 'WHITEWAKE / PERSONAGENS',
    heading: 'Elenco oficial',
    lead: 'Personagens publicamente consolidados do universo de Asterra. Novos perfis serão incorporados à medida que forem autorizados para divulgação.',
    rosterTitle: 'Personagens publicados',
    rosterHint:
      'Selecione um personagem para inspecionar o registro resumido ou abrir sua página dedicada.',
    factsHeading: 'Ficha pública autorizada',
    profileCta: 'Acessar perfil de Sydney Smoke',
    dossierCta: 'Dossiê na enciclopédia',
    archiveNote: 'As informações exibidas respeitam estritamente o cânone público aprovado.',
  },
  releasesPage: {
    metaTitle: 'Lançamentos e Publicações — WHITEWAKE',
    metaDescription:
      'Centro editorial oficial de WHITEWAKE: comunicados, artigos publicados, dossiês, ilustrações oficiais e novidades de Asterra.',
    eyebrow: 'WHITEWAKE / CENTRO EDITORIAL',
    heading: 'Lançamentos e registros',
    lead: 'Publicações oficiais, artigos introdutórios, dossiês e comunicados verificados da franquia WHITEWAKE.',
    listHeading: 'Publicações oficiais registradas',
    filterAll: 'Todas as categorias',
    filterLabel: 'Filtrar lançamentos por categoria',
    emptyTitle: 'Nenhum registro publicado nesta categoria',
    emptyBody: 'Novas publicações serão adicionadas aqui assim que liberadas oficialmente pelo autor.',
    resetFilter: 'Exibir todos os registros',
    availableIn: 'Disponível em:',
    originalTitleLabel: 'Título original',
    openRelease: 'Acessar publicação',
    mediumNotice:
      'Artigos externos publicados no canal oficial de WHITEWAKE no Medium preservam seu idioma original.',
  },
  asterraPage: {
    eyebrow: 'WHITEWAKE / ASTERRA',
    heading: 'Asterra',
    lead: 'Um mundo sob duas luas.',
    imageAlt: 'Sydney Smoke diante da paisagem urbana de Asterra sob duas luas',
    imageCaption: 'Ilustração oficial do universo de WHITEWAKE.',
    worldEyebrow: '01 / O UNIVERSO',
    worldHeading: 'Além do visível',
    worldLead:
      'Asterra é o mundo ficcional de WHITEWAKE, onde civilizações, espécies, organizações e fenômenos sobrenaturais coexistem.',
    worldParagraphs: [
      'Geografia, história, cultura e estruturas de poder integram um projeto contínuo de construção de mundo sob divulgação controlada.',
      'Este portal apresenta apenas as categorias e referências publicamente autorizadas, preservando as revelações da obra literária.',
    ],
    encyclopediaCta: 'Consultar a enciclopédia oficial',
    categoriesEyebrow: '02 / ESTRUTURA DE CONSTRUÇÃO DE MUNDO',
    categoriesHeading: 'Eixos do arquivo de Asterra',
    categoriesLead:
      'Estrutura preparada para receber novos registros públicos à medida que forem liberados oficialmente.',
    categories: [
      {
        title: 'Visão geral',
        status: 'Publicado',
        summary: 'Panorama introdutório de Asterra como cenário de fantasia sombria, mistério e horror metafísico.',
      },
      {
        title: 'Geografia',
        status: 'Em expansão controlada',
        summary: 'Regiões e paisagens autorizadas disponibilizadas gradualmente no arquivo oficial.',
      },
      {
        title: 'Cartografia',
        status: 'Reservado à enciclopédia',
        summary: 'Registros geográficos públicos vinculados às liberações editoriais.',
      },
      {
        title: 'Espécies',
        status: 'Registro público: Elyren',
        summary: 'Documentação aberta sobre a espécie Elyren e suas características físicas conhecidas.',
      },
      {
        title: 'Civilizações',
        status: 'Em expansão controlada',
        summary: 'Estruturas sociais e comunidades de Asterra publicadas conforme o avanço da obra.',
      },
      {
        title: 'Organizações',
        status: 'Em expansão controlada',
        summary: 'Instituições e agrupamentos canônicos documentados sem spoilers.',
      },
      {
        title: 'Conceitos públicos',
        status: 'Publicado no Notion',
        summary: 'Terminologia e noções fundamentais aprovadas para leitura pública.',
      },
      {
        title: 'Fenômenos sobrenaturais',
        status: 'Registro público: Fumaça branca',
        summary: 'Manifestações documentadas no cânone aberto, preservando suas origens narrativas.',
      },
      {
        title: 'Arquivos complementares',
        status: 'Integrado ao Archive',
        summary: 'Ensaios no Medium, dossiês e registros vinculados ao WHITEWAKE Narrative Archive.',
      },
    ],
    mediumLinkLabel: 'Ler ensaio introdutório sobre Asterra no Medium',
  },
  sydneyPage: {
    eyebrow: 'WHITEWAKE / PERSONAGEM OFICIAL',
    heading: 'Sydney Smoke',
    sub: 'ELYREN / ASTERRA',
    lead: 'Sydney Smoke é a protagonista de WHITEWAKE. Sua jornada atravessa os mistérios que ligam memória, identidade e existência.',
    portraitAlt: 'Sydney Smoke em traje branco, preto e dourado',
    portraitCaption: 'Retrato oficial de Sydney Smoke.',
    encyclopediaCta: 'Ler artigo na enciclopédia',
    archiveCta: 'Abrir livro no Narrative Archive',
    identityEyebrow: '01 / IDENTIDADE PÚBLICA',
    identityHeading: 'Perfil da personagem',
    sections: [
      {
        title: 'Aparência',
        body: 'Pertencente à espécie Elyren, Sydney apresenta cabelos branco-prateados em corte wolfcut curto, olhos dracônicos vermelho-âmbar, pequenas orelhas pontiagudas e ausência de chifres.',
      },
      {
        title: 'Fumaça branca',
        body: 'Sua capacidade publicamente conhecida é a manifestação de fumaça branca. Os detalhes sobre sua origem e natureza são preservados pela narrativa.',
      },
      {
        title: 'Arquivo oficial',
        body: 'O registro completo na enciclopédia e no Narrative Archive reúne apenas os dados públicos aprovados e os estudos visuais canônicos.',
      },
    ],
    visualEyebrow: '02 / IDENTIDADE VISUAL',
    visualHeading: 'Estudos e ilustrações oficiais',
    galleryCta: 'Ver galeria completa',
    dossiersEyebrow: '03 / DOSSIÊS E ARTIGOS',
    dossiersHeading: 'Leituras oficiais associadas',
  },
  volumesPage: {
    eyebrow: 'WHITEWAKE / PUBLICAÇÕES LITERÁRIAS',
    heading: 'Volumes',
    lead: 'A obra literária original de WHITEWAKE ambientada em Asterra.',
    pubEyebrow: 'PUBLICAÇÃO 01',
    title: 'WHITEWAKE — VOLUME I',
    status: 'Em desenvolvimento',
    provisionalNote:
      'Representação tipográfica institucional provisória — a capa oficial ainda não foi divulgada.',
    pubLead: 'O primeiro volume da obra literária oficial de WHITEWAKE.',
    pubBody:
      'Datas de lançamento, número de páginas, formatos de edição e capa definitiva ainda não foram divulgados e serão comunicados exclusivamente pelos canais oficiais quando definidos.',
    pubPolicyNote:
      'Nenhuma sinopse detalhada ou revelação do enredo é antecipada nesta página para preservar a experiência literária.',
    encyclopediaCta: 'Acompanhar o arquivo oficial',
    archiveCta: 'Acessar Narrative Archive',
  },
  galleryPage: {
    eyebrow: 'WHITEWAKE / ACERVO VISUAL',
    heading: 'Galeria oficial',
    lead: 'Ilustrações canônicas, retratos, estudos de figurino e ambientes de Sydney Smoke e do universo de WHITEWAKE.',
    filterAll: 'Todas as categorias',
    filterLabel: 'Filtrar ilustrações por categoria',
    enlargePrefix: 'Ampliar',
    closeLabel: 'Fechar visualização',
    prevLabel: 'Ilustração anterior',
    nextLabel: 'Próxima ilustração',
    dialogAriaLabel: 'Visualizador de ilustração oficial',
    emptyTitle: 'Nenhuma ilustração nesta categoria',
    emptyBody: 'Selecione outra categoria ou exiba todo o acervo disponível.',
    resetFilter: 'Exibir todas as ilustrações',
  },
  archivePage: {
    eyebrow: 'WHITEWAKE / NARRATIVE ARCHIVE',
    heading: 'Narrative Archive',
    lead: 'Biblioteca narrativa oficial dedicada aos dossiês individuais de personagens e registros autorizados de Asterra.',
    modeNotice: 'Modo editorial 2D ativo · Textos completos disponíveis em HTML acessível.',
    booksHeading: 'Volumes do arquivo',
    chaptersHeading: 'Registros e capítulos públicos',
    selectBookLabel: 'Selecionar livro do arquivo',
    selectChapterLabel: 'Navegação entre capítulos do livro',
    prevChapter: 'Registro anterior',
    nextChapter: 'Próximo registro',
    viewProfileCta: 'Perfil de Sydney Smoke',
    encyclopediaCta: 'Abrir enciclopédia no Notion',
    technicalNoteTitle: 'Arquitetura preparatória 2D / 3D',
    technicalNoteBody:
      'Esta biblioteca opera integralmente em HTML semântico acessível e está estruturada para receber modelos glTF/GLB produzidos posteriormente pelo autor no Blender, carregados apenas sob demanda.',
  },
  notFoundPage: {
    eyebrow: 'WHITEWAKE / 404',
    heading: 'Página não encontrada',
    lead: 'O endereço solicitado não está disponível neste portal.',
    body: 'Verifique o endereço digitado ou retorne às seções oficiais de WHITEWAKE.',
    homeCta: 'Voltar ao início',
    releasesCta: 'Ver lançamentos',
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
    copyright:
      '© 2026 WHITEWAKE. Todos os direitos reservados. Os materiais literários e visuais originais não são disponibilizados sob licença aberta.',
  },
  routeMeta: {
    home: {
      title: 'WHITEWAKE — Universo literário oficial',
      description:
        'Uma obra de fantasia sombria, mistério e horror metafísico, ambientada no universo de Asterra.',
    },
    asterra: {
      title: 'Asterra — O universo de WHITEWAKE',
      description: 'Conheça Asterra, o mundo ficcional de WHITEWAKE sob duas luas.',
    },
    characters: {
      title: 'Personagens — WHITEWAKE',
      description: 'Seleção oficial de personagens de WHITEWAKE no universo de Asterra.',
    },
    'sydney-smoke': {
      title: 'Sydney Smoke — Personagem oficial de WHITEWAKE',
      description:
        'Sydney Smoke é a protagonista Elyren de WHITEWAKE. Conheça sua aparência, manifestação de fumaça branca e ilustrações oficiais.',
    },
    volumes: {
      title: 'Volumes — WHITEWAKE',
      description: 'Conheça WHITEWAKE — VOLUME I, em desenvolvimento.',
    },
    releases: {
      title: 'Lançamentos — WHITEWAKE',
      description:
        'Centro editorial oficial de lançamentos, artigos, dossiês e comunicados de WHITEWAKE.',
    },
    gallery: {
      title: 'Galeria oficial — WHITEWAKE',
      description:
        'Galeria oficial de Sydney Smoke: ilustrações e estudos visuais de WHITEWAKE.',
    },
    archive: {
      title: 'Narrative Archive — WHITEWAKE',
      description: 'Arquivo narrativo oficial de personagens e registros de WHITEWAKE.',
    },
    '404': {
      title: '404 — WHITEWAKE',
      description: 'Página não encontrada.',
    },
  },
};
