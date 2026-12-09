import type { Locale } from '../../lib/localization';

export interface PressReleaseItem {
  id: 'PR-01' | 'PR-02' | 'PR-03' | 'PR-04' | 'PR-05';
  category: string;
  headline: string;
  subheadline: string;
  lead: string;
  body: readonly string[];
}

export interface BoilerplateItem {
  id: string;
  label: string;
  text: string;
}

export interface MediaCenterCopy {
  eyebrow: string;
  heading: string;
  lead: string;
  versionBadge: string;
  ctaPrimaryPackage: string;
  ctaExploreArtwork: string;
  sections: {
    pdfsEyebrow: string;
    pdfsHeading: string;
    pdfsLead: string;
    factSheetEyebrow: string;
    factSheetHeading: string;
    factSheetLead: string;
    factSheetOmission: string;
    brandEyebrow: string;
    brandHeading: string;
    brandLead: string;
    brandLimitationTitle: string;
    brandLimitationBody: string;
    brandClearspaceTitle: string;
    brandClearspaceBody: string;
    brandBgRuleTitle: string;
    brandBgRuleBody: string;
    logoDownloadTitle: string;
    tokensTitle: string;
    characterEyebrow: string;
    characterLead: string;
    characterReferenceNote: string;
    worldEyebrow: string;
    worldHeading: string;
    worldLead: string;
    worldParagraphs: readonly string[];
    literaryEyebrow: string;
    literaryCoverNote: string;
    artworkEyebrow: string;
    artworkHeading: string;
    artworkLead: string;
    artworkViewOnlyNote: string;
    releasesEyebrow: string;
    releasesHeading: string;
    boilerplatesHeading: string;
    socialEyebrow: string;
    socialHeading: string;
    socialLead: string;
    packagesEyebrow: string;
    packagesHeading: string;
    packagesLead: string;
    qrTitle: string;
    qrLead: string;
    rightsEyebrow: string;
    rightsHeading: string;
    rightsBanner: string;
    rightsClauses: ReadonlyArray<{ title: string; text: string }>;
  };
  ui: {
    downloadPdf: string;
    downloadMd: string;
    downloadHtml: string;
    downloadFile: string;
    downloadZip: string;
    copyText: string;
    copiedText: string;
    previewDark: string;
    previewLight: string;
    allCategories: string;
    searchPlaceholder: string;
    enlargeArtwork: string;
    closeDialog: string;
    readRelease: string;
    noArtworkMatches: string;
    dossierCta: string;
    profilePageCta: string;
    volumesPageCta: string;
    asterraPageCta: string;
  };
  boilerplates: readonly BoilerplateItem[];
  pressReleases: readonly PressReleaseItem[];
}

export const MEDIA_CENTER_COPY: Record<Locale, MediaCenterCopy> = {
  'pt-BR': {
    eyebrow: 'IMPRENSA & MEDIA CENTER OFICIAL · VERSÃO 1.0',
    heading: 'Central Oficial de Imprensa WHITEWAKE',
    lead: 'Dossiês institucionais em PDF, Fact Sheet, diretrizes de marca, logotipos transparentes, perfil canônico de Sydney Smoke, materiais de Asterra e do Volume I, comunicados editáveis e pacotes de mídia v1.0.',
    versionBadge: 'WHITEWAKE PRESS & MEDIA KIT · V1.0 · PT-BR / EN / RU',
    ctaPrimaryPackage: 'Baixar Press Kit PT-BR v1.0 (.zip)',
    ctaExploreArtwork: 'Explorar coleção visual',
    sections: {
      pdfsEyebrow: 'PMK-01 // BIBLIOTECA EDITORIAL EM PDF (V1.0)',
      pdfsHeading: 'Dossiês em PDF & fontes editáveis',
      pdfsLead: 'Arquivos oficiais gerados a partir da base canônica do portal com tamanho otimizado para download rápido e consulta jornalística.',
      factSheetEyebrow: 'PMK-02 // FICHA TÉCNICA INSTITUCIONAL',
      factSheetHeading: 'Ficha Oficial — WHITEWAKE',
      factSheetLead: 'Síntese factual pública baseada exclusivamente em registros oficiais confirmados da propriedade intelectual.',
      factSheetOmission:
        'Informações comerciais não definidas pelo autor (como ISBN, preço, editora ou data exata de lançamento) permanecem omitidas até pronunciamento oficial.',
      brandEyebrow: 'PMK-03 & PMK-04 // IDENTIDADE VISUAL E WORDMARK',
      brandHeading: 'Diretrizes de Marca & Coleção de Logotipos',
      brandLead: 'Especificações de aplicação visual e derivações proporcionais transparentes da wordmark oficial.',
      brandLimitationTitle: 'Ativo mestre & limitação vetorial',
      brandLimitationBody:
        'O ativo principal autorizado é whitewake-wordmark.png (2048 × 682 px, PNG transparente). Não há mestre vetorial (.svg / .ai / .eps) nem variante em tinta escura disponível; todas as derivações abaixo são reduções proporcionais sem vetorização automática nem ampliação artificial.',
      brandClearspaceTitle: 'Área de proteção & tamanho mínimo',
      brandClearspaceBody:
        'Preservar respiro mínimo de 16% da altura aplicada em todos os quatro lados. Largura mínima recomendada: 120 px em telas e 30 mm em impressão.',
      brandBgRuleTitle: 'Contrastes e fundos permitidos',
      brandBgRuleBody:
        'Aplicar sobre Preto Absoluto (#080809), Superfície Obsidiana (#121215) ou superfícies escuras com alto contraste. Evitar fundos claros sem placa escura de contenção.',
      logoDownloadTitle: 'Arquivos transparentes autorizados (PNG / WebP)',
      tokensTitle: 'Paleta oficial & tokens (copiar)',
      characterEyebrow: 'PMK-05 // PERFIL DE IMPRENSA — FICHA ÚNICA DO PORTAL',
      characterLead:
        'Dados integrados diretamente do registro canônico de personagens do portal oficial, sem duplicação divergente.',
      characterReferenceNote:
        'Folhas conceituais e estudos anatômicos devem ser reproduzidos integralmente sem recortes para preservar olhos dracônicos, orelhas Elyren e insígnias.',
      worldEyebrow: 'PMK-06 // APRESENTAÇÃO DE UNIVERSO',
      worldHeading: 'Asterra — Um Mundo Sob Duas Luas',
      worldLead:
        'Ambientação oficial de WHITEWAKE, onde cidades contemporâneas, civilizações e fenômenos silenciosos coexistem sob duas luas.',
      worldParagraphs: [
        'Em Asterra, vales enevoados sob o céu duplo de luas conectam-se a estruturas urbanas crepusculares e aposentos antigos preservados no tempo.',
        'O panorama oficial documenta exclusivamente a paisagem canônica sob duas luas, sem fabricação especulativa de mapas ou cartografias não anunciadas.',
      ],
      literaryEyebrow: 'PMK-07 // MATERIAIS LITERÁRIOS',
      literaryCoverNote:
        'Apenas a capa frontal oficial (whitewake-volume-01-cover.png, 1009 × 1559 px) encontra-se autorizada e disponível. Nenhuma contracapa, lombada tridimensional fictícia, ISBN, preço ou data comercial é fabricada.',
      artworkEyebrow: 'PMK-08 // ACERVO VISUAL OFICIAL (CONSULTA PÚBLICA)',
      artworkHeading: 'Artes oficiais e estudos selecionados',
      artworkLead:
        'Visualização pública das artes canônicas do portal utilizando miniaturas otimizadas e Lightbox integral.',
      artworkViewOnlyNote:
        'Classificação PUBLIC_VIEW_ONLY: exibição autorizada para consulta pública e cobertura jornalística mediante crédito (© WHITEWAKE). Arquivos mestres para uso gráfico específico devem ser solicitados por e-mail institucional.',
      releasesEyebrow: 'PMK-09 // COMUNICADOS EDITÁVEIS (PR-01 — PR-05)',
      releasesHeading: 'Comunicados oficiais & boilerplates',
      boilerplatesHeading: 'Descrições institucionais reutilizáveis (copiar)',
      socialEyebrow: 'PMK-10 // SOCIAL MEDIA READY CARDS (V1.0)',
      socialHeading: 'Comunicações visuais em seis formatos internacionais',
      socialLead: 'Peças PNG prontas para referência jornalística e redes editoriais com proporções 1:1, 4:5, 9:16, 16:9, 1.91:1 e 3:1.',
      packagesEyebrow: 'PMK-12 // PACOTES OFICIAIS V1.0 PARA DOWNLOAD',
      packagesHeading: 'Pacotes ZIP & manifestos públicos',
      packagesLead: 'Pacotes compactos organizados por idioma ou categoria, livres de materiais internos ou conteúdo restrito.',
      qrTitle: 'QR Code Institucional Oficial',
      qrLead: 'Direciona exclusivamente para https://whitewake.github.io/ (totalmente independente de quaisquer rotas editoriais impressas).',
      rightsEyebrow: 'AVISO INFORMATIVO DE DIREITOS RESERVADOS',
      rightsHeading: 'Propriedade Intelectual & Solicitações',
      rightsBanner:
        'Aviso informativo (não constitui parecer jurídico). © WHITEWAKE. Todos os direitos reservados.',
      rightsClauses: [
        {
          title: '1. Direitos Autorais Reservados',
          text: 'Textos literários, personagens, design de Sydney Smoke, universo de Asterra, ilustrações oficiais e wordmark pertencem exclusivamente a WHITEWAKE (© WHITEWAKE). Não se aplica licença Creative Commons ou de software.',
        },
        {
          title: '2. Alcance do Download & Solicitações',
          text: 'O download destina-se à consulta informativa e referência jornalística direta, sem concessão automática de direitos comerciais, de modificação, derivação, redistribuição ou treinamento de modelos de IA. Solicitações de autorização: whitewakeofficial@gmail.com.',
        },
        {
          title: '3. Crédito e Integridade Visual',
          text: 'Publicações devem manter proporções íntegras sem distorção ou recorte anatômico de personagens e citar © WHITEWAKE (https://whitewake.github.io/).',
        },
      ],
    },
    ui: {
      downloadPdf: 'Baixar PDF v1.0',
      downloadMd: 'Markdown (.md)',
      downloadHtml: 'HTML editável',
      downloadFile: 'Baixar arquivo',
      downloadZip: 'Baixar ZIP v1.0',
      copyText: 'Copiar',
      copiedText: 'Copiado',
      previewDark: 'Fundo Escuro (#080809)',
      previewLight: 'Contraste Claro (#F5F3EF)',
      allCategories: 'Todas as categorias',
      searchPlaceholder: 'Buscar por título, código ou categoria...',
      enlargeArtwork: 'Ampliar no Lightbox',
      closeDialog: 'Fechar visualização',
      readRelease: 'Expandir / Baixar',
      noArtworkMatches: 'Nenhuma arte corresponde à busca atual.',
      dossierCta: 'Dossiê no Notion',
      profilePageCta: 'Ver página de Sydney Smoke',
      volumesPageCta: 'Ver página de Volumes',
      asterraPageCta: 'Explorar página de Asterra',
    },
    boilerplates: [
      {
        id: 'short_40w',
        label: 'Curta (~40 palavras)',
        text: 'WHITEWAKE é uma obra original de fantasia sombria, mistério e horror metafísico ambientada em Asterra, um mundo sob duas luas. Centrada em Memória, Identidade e Existência, acompanha Sydney Smoke, uma Elyren cuja jornada atravessa segredos que desafiam o esquecimento.',
      },
      {
        id: 'medium_100w',
        label: 'Média (~100 palavras)',
        text: 'WHITEWAKE é uma propriedade intelectual literária e visual original de fantasia sombria, mistério e horror metafísico ambientada no universo de Asterra — um mundo sob duas luas. Explorando os pilares da Memória, da Identidade e da Existência, a obra acompanha a protagonista Sydney Smoke, uma Elyren caracterizada por cabelos branco-prateados, olhos dracônicos vermelho-âmbar e uma enigmática manifestação de fumaça branca. Enquanto WHITEWAKE — Volume I segue em desenvolvimento, o universo é apresentado no portal oficial trilíngue (PT-BR, EN e RU), na enciclopédia pública no Notion e no Narrative Archive.',
      },
      {
        id: 'full_200w',
        label: 'Completa (~200 palavras)',
        text: 'WHITEWAKE é uma obra original de fantasia sombria, mistério e horror metafísico que investiga uma pergunta essencial: o que resta quando a memória se perde? Ambientada em Asterra, um mundo sob duas luas onde paisagens crepusculares convivem com estruturas modernas e ruínas silenciosas, a narrativa articula Memória, Identidade e Existência. No centro dessa travessia está Sydney Smoke (21 anos, 1,59 m, 61 kg), protagonista Elyren marcada pelos cabelos branco-prateados em corte wolfcut curto, olhos dracônicos vermelho-âmbar, pequenas orelhas pontiagudas sem chifres e pela manifestação de fumaça branca. Concebida com direção artística editorial inspirada em anime e light novels contemporâneos (sem adaptação audiovisual em produção anunciada), WHITEWAKE reúne em https://whitewake.github.io/ o leitor Narrative Archive, galeria integral sem recortes, estudos de figurino, textos introdutórios no Medium e a enciclopédia no Notion.',
      },
      {
        id: 'social',
        label: 'Redes Sociais',
        text: 'WHITEWAKE | Universo literário original de fantasia sombria, mistério e horror metafísico sob as duas luas de Asterra. Memória. Identidade. Existência. Conheça Sydney Smoke e o Volume I (em desenvolvimento): https://whitewake.github.io/',
      },
      {
        id: 'seo_meta',
        label: 'Meta Descrição (SEO)',
        text: 'WHITEWAKE é uma obra original de fantasia sombria, mistério e horror metafísico no universo de Asterra. Explore o perfil de Sydney Smoke, Volume I e a enciclopédia oficial.',
      },
      {
        id: 'email_intro',
        label: 'Apresentação por E-mail',
        text: 'Prezado(a), compartilhamos a Central de Imprensa oficial de WHITEWAKE — universo literário original ambientado em Asterra e protagonizado por Sydney Smoke. Dossiês, comunicados e contato editorial: whitewakeofficial@gmail.com.',
      },
    ],
    pressReleases: [
      {
        id: 'PR-01',
        category: 'Apresentação Institucional',
        headline: 'WHITEWAKE consolida apresentação internacional de seu universo literário de fantasia sombria e mistério',
        subheadline: 'Portal trilíngue integra Memória, Identidade e Existência com arquivo visual canônico e documentação pública',
        lead: 'A propriedade intelectual WHITEWAKE reúne em sua Central de Imprensa a premissa central da obra, o universo de Asterra, a protagonista Sydney Smoke e canais oficiais em Português, Inglês e Russo.',
        body: [
          'Estruturada entre fantasia sombria, mistério e horror metafísico, a obra investiga o que permanece quando a memória se dissipa, aliando sobriedade literária a ilustrações autorais inspiradas em anime e light novels.',
          'Em https://whitewake.github.io/, leitores e profissionais de mídia acessam a galeria preservada sem recortes, estudos de figurino, o Narrative Archive e links oficiais no Medium e no Notion.',
        ],
      },
      {
        id: 'PR-02',
        category: 'Universo Narrativo',
        headline: 'Asterra: conheça o cenário sob duas luas onde se desenrola WHITEWAKE',
        subheadline: 'Panorama oficial e registros enciclopédicos introduzem atmosferas crepusculares, espécies e mistérios',
        lead: 'O universo de Asterra combina horizontes noturnos sob duas luas, torres urbanas modernas e interiores antigos marcados pelo tempo.',
        body: [
          'Entre os elementos públicos confirmados estão o povo Elyren e fenômenos silenciosos ligados à memória e à matéria, como a manifestação de fumaça branca.',
          'Verbetes contínuos seguem publicados na enciclopédia oficial de WHITEWAKE no Notion.',
        ],
      },
      {
        id: 'PR-03',
        category: 'Protagonista',
        headline: 'Sydney Smoke: ficha canônica, traços Elyren e manifestação de fumaça branca',
        subheadline: 'Retratos oficiais e folhas integrais de referência em três vistas apresentam detalhes visuais completos',
        lead: 'Aos 21 anos, 1,59 m e 61 kg, Sydney Smoke pertence à espécie Elyren e distingue-se pelos cabelos branco-prateados em wolfcut curto e olhos dracônicos vermelho-âmbar.',
        body: [
          'Sua anatomia Elyren inclui pequenas orelhas com extremidade superior pontiaguda e ausência de chifres, acompanhada pela assinatura visual de fios de fumaça branca.',
          'Os estudos de referência permanecem preservados em enquadramento integral no portal oficial.',
        ],
      },
      {
        id: 'PR-04',
        category: 'Obra Literária',
        headline: 'WHITEWAKE — Volume I apresenta capa frontal oficial durante etapa de desenvolvimento',
        subheadline: 'Ilustração principal destaca Sydney Smoke no primeiro volume ambientado em Asterra',
        lead: 'Enquanto o manuscrito segue em desenvolvimento, WHITEWAKE — Volume I conta com capa frontal oficial divulgada nos canais institucionais.',
        body: [
          'Detalhes sobre formato de edição, lançamento e distribuição serão anunciados oportunamente exclusivamente pelos canais oficiais da obra.',
        ],
      },
      {
        id: 'PR-05',
        category: 'Ecossistema Digital',
        headline: 'Portal oficial WHITEWAKE integra Media Center em três idiomas, Narrative Archive e acervo no Notion',
        subheadline: 'Infraestrutura estática oferece consulta unificada em Português, Inglês e Russo',
        lead: 'Desenvolvido com geração estática moderna, o portal https://whitewake.github.io/ centraliza documentos, artes oficiais e referências canônicas.',
        body: [
          'A atualização v2.1.2 incorpora o Press & Media Center oficial diretamente à arquitetura do portal mantendo o conteúdo institucional sincronizado.',
        ],
      },
    ],
  },
  en: {
    eyebrow: 'OFFICIAL PRESS & MEDIA CENTER · VERSION 1.0',
    heading: 'WHITEWAKE Official Media Center',
    lead: 'Multilingual PDF dossiers, Fact Sheet, Brand Guidelines, transparent wordmark downloads, Sydney Smoke canonical press record, Asterra & Volume I materials, editable press releases, and v1.0 press bundles.',
    versionBadge: 'WHITEWAKE PRESS & MEDIA KIT · V1.0 · PT-BR / EN / RU',
    ctaPrimaryPackage: 'Download EN Press Kit v1.0 (.zip)',
    ctaExploreArtwork: 'Inspect official artwork',
    sections: {
      pdfsEyebrow: 'PMK-01 // EDITORIAL PDF LIBRARY (V1.0)',
      pdfsHeading: 'PDF dossiers & editable press files',
      pdfsLead: 'Streamlined digital PDF editions compiled from a single canonical registry for fast press download and reference.',
      factSheetEyebrow: 'PMK-02 // INSTITUTIONAL FACT SHEET',
      factSheetHeading: 'Official Fact Sheet — WHITEWAKE',
      factSheetLead: 'Concise factual overview grounded strictly in confirmed public WHITEWAKE records.',
      factSheetOmission:
        'Commercial fields not defined by the author (such as ISBN, retail pricing, publisher, or release dates) remain intentionally omitted until officially announced.',
      brandEyebrow: 'PMK-03 & PMK-04 // BRAND IDENTITY & WORDMARK',
      brandHeading: 'Brand Guidelines & Logo Collection',
      brandLead: 'Reproduction standards and downscaled transparent wordmark files.',
      brandLimitationTitle: 'Master file & vector limitation',
      brandLimitationBody:
        'The authorized primary brand file is whitewake-wordmark.png (2048 × 682 px, transparent PNG). No original vector master (.svg / .ai / .eps) or dark-ink variant is currently available; all derivatives are proportionally downscaled without auto-tracing or upscaling.',
      brandClearspaceTitle: 'Clear space & minimum size',
      brandClearspaceBody:
        'Maintain clear space on all four sides equal to at least 16% of rendered height. Minimum recommended reproduction width: 120 px digital or 30 mm print.',
      brandBgRuleTitle: 'Background & contrast guidance',
      brandBgRuleBody:
        'Place over Absolute Void Black (#080809), Obsidian (#121215), or high-contrast dark scrims. Do not place light lettering directly onto white/ivory backgrounds without a dark backing plate.',
      logoDownloadTitle: 'Authorized transparent brand files (PNG / WebP)',
      tokensTitle: 'Official color palette & copyable tokens',
      characterEyebrow: 'PMK-05 // CHARACTER PRESS PROFILE — SINGLE PORTAL RECORD',
      characterLead:
        'Synchronized directly from the portal canonical character registry to ensure one consistent record across the entire website.',
      characterReferenceNote:
        'Uncropped model sheets and anatomy studies must preserve facial details, draconic red-amber eyes, pointed Elyren ears, and costume insignia.',
      worldEyebrow: 'PMK-06 // WORLD INTRODUCTION',
      worldHeading: 'Asterra — A World Beneath Two Moons',
      worldLead:
        'The core setting of WHITEWAKE, where contemporary skylines, ancient traces, and unexplained phenomena unfold beneath twin moons.',
      worldParagraphs: [
        'Across Asterra, misted nocturnal ridges lit by two moons coexist with modern towers, sunlit courtyards, and weathered rooms holding fragments of memory.',
        'Official artwork presents the twin-moon nocturnal panorama strictly as revealed, without invented cartography or unofficial regional maps.',
      ],
      literaryEyebrow: 'PMK-07 // LITERARY PRESS MATERIALS',
      literaryCoverNote:
        'Only the authorized official front cover artwork (whitewake-volume-01-cover.png, 1009 × 1559 px) is supplied. No fabricated back cover, 3D mock spine, ISBN, retail pricing, or publication date is included.',
      artworkEyebrow: 'PMK-08 // OFFICIAL ARTWORK COLLECTION (PUBLIC VIEW)',
      artworkHeading: 'Canonical illustrations & reference studies',
      artworkLead:
        'Public exhibition browser powered by existing portal responsive thumbnails and full-composition Lightbox inspection.',
      artworkViewOnlyNote:
        'PUBLIC_VIEW_ONLY classification: authorized for public viewing and direct journalistic reference with attribution (© WHITEWAKE). Requests for print masters or special clearance: whitewakeofficial@gmail.com.',
      releasesEyebrow: 'PMK-09 // EDITABLE PRESS RELEASES (PR-01 — PR-05)',
      releasesHeading: 'Official releases & reusable boilerplates',
      boilerplatesHeading: 'Copyable institutional descriptions',
      socialEyebrow: 'PMK-10 // SOCIAL MEDIA READY CARDS (V1.0)',
      socialHeading: 'Editorial visuals across six standard ratios',
      socialLead: 'Ready-to-reference PNG compositions spanning 1:1, 4:5, 9:16, 16:9, 1.91:1, and 3:1 aspect ratios.',
      packagesEyebrow: 'PMK-12 // V1.0 PUBLIC DISTRIBUTION PACKAGES',
      packagesHeading: 'ZIP bundles & integrity manifests',
      packagesLead: 'Compact v1.0 bundles organized by language or media type with all internal or withheld files excluded.',
      qrTitle: 'Official Institutional QR Code',
      qrLead: 'Links exclusively to the public portal https://whitewake.github.io/ (completely independent of printed-volume editorial routes).',
      rightsEyebrow: 'INFORMATIONAL COPYRIGHT NOTICE',
      rightsHeading: 'All Rights Reserved & Press Requests',
      rightsBanner:
        'Informational copyright notice (not legal advice). © WHITEWAKE. All rights reserved.',
      rightsClauses: [
        {
          title: '1. Reserved Intellectual Property',
          text: 'All literary text, characters, Sydney Smoke designs, Asterra worldbuilding, official artwork, and the WHITEWAKE wordmark remain the exclusive intellectual property of WHITEWAKE (© WHITEWAKE). No Creative Commons or software license applies.',
        },
        {
          title: '2. Scope of Download & Clearance',
          text: 'Files are shared strictly for informational reference and direct journalistic coverage. Downloading files does not grant commercial rights, modification permissions, derivative rights, third-party redistribution, or AI training clearance. Direct permission requests to whitewakeofficial@gmail.com.',
        },
        {
          title: '3. Attribution & Proportion Integrity',
          text: 'Editorial references must keep portraits uncropped without distorting traits and visibly credit © WHITEWAKE (https://whitewake.github.io/).',
        },
      ],
    },
    ui: {
      downloadPdf: 'Download PDF v1.0',
      downloadMd: 'Markdown (.md)',
      downloadHtml: 'Editable HTML',
      downloadFile: 'Download file',
      downloadZip: 'Download ZIP v1.0',
      copyText: 'Copy',
      copiedText: 'Copied',
      previewDark: 'Dark Surface (#080809)',
      previewLight: 'Light Contrast (#F5F3EF)',
      allCategories: 'All categories',
      searchPlaceholder: 'Search by title, code, or category...',
      enlargeArtwork: 'Open in Lightbox',
      closeDialog: 'Close viewer',
      readRelease: 'Expand / Files',
      noArtworkMatches: 'No artwork matches the active filter.',
      dossierCta: 'Notion Dossier',
      profilePageCta: 'Open Sydney Smoke profile',
      volumesPageCta: 'Open Volumes page',
      asterraPageCta: 'Explore Asterra page',
    },
    boilerplates: [
      {
        id: 'short_40w',
        label: 'Short (~40 words)',
        text: 'WHITEWAKE is an original work of dark fantasy, mystery, and metaphysical horror set in Asterra, a world beneath two moons. Exploring Memory, Identity, and Existence, it follows Elyren protagonist Sydney Smoke across secrets that refuse oblivion.',
      },
      {
        id: 'medium_100w',
        label: 'Medium (~100 words)',
        text: 'WHITEWAKE is an original literary and visual intellectual property spanning dark fantasy, mystery, and metaphysical horror inside the universe of Asterra — a world beneath two moons. Exploring Memory, Identity, and Existence, the narrative centers on Sydney Smoke, an Elyren defined by silver-white wolfcut hair, draconic red-amber eyes, and a manifestation of white smoke. While WHITEWAKE — Volume I remains in development, its world is accessible through the trilingual official portal (PT-BR, EN, and RU), public Notion encyclopedia, Narrative Archive, and canonical illustration exhibition.',
      },
      {
        id: 'full_200w',
        label: 'Full (~200 words)',
        text: 'WHITEWAKE is an original work of dark fantasy, mystery, and metaphysical horror asking a central question: what remains when memory is lost? Set in Asterra, a world beneath two moons where modern towers overlook weathered rooms and misted valleys, the work weaves together Memory, Identity, and Existence. Protagonist Sydney Smoke (age 21, 1.59 m, 61 kg) belongs to the Elyren species and stands out for her short silver-white wolfcut hair, draconic red-amber eyes, small pointed-tip ears without horns, and white smoke trails. Shaped by refined editorial art direction inspired by anime and contemporary light novels (with no audiovisual adaptation announced in production), WHITEWAKE anchors its digital hub at https://whitewake.github.io/, uniting the Narrative Archive reader, uncropped visual exhibition, Medium essays, and Notion encyclopedia.',
      },
      {
        id: 'social',
        label: 'Social Media Bio / Copy',
        text: 'WHITEWAKE | Original dark fantasy, mystery & metaphysical horror beneath the two moons of Asterra. Memory. Identity. Existence. Discover Sydney Smoke and Volume I (in development): https://whitewake.github.io/',
      },
      {
        id: 'seo_meta',
        label: 'SEO Meta Description',
        text: 'WHITEWAKE is an original dark fantasy, mystery, and metaphysical horror universe set in Asterra. Explore Sydney Smoke, Volume I, and the official Notion encyclopedia.',
      },
      {
        id: 'email_intro',
        label: 'Press Email Intro',
        text: 'Hello, we are pleased to share the official WHITEWAKE Press & Media Center — presenting our dark fantasy, mystery, and metaphysical horror literary universe set in Asterra and starring Sydney Smoke. Press contact: whitewakeofficial@gmail.com.',
      },
    ],
    pressReleases: [
      {
        id: 'PR-01',
        category: 'Institutional Overview',
        headline: 'WHITEWAKE consolidates international press presentation for its dark fantasy and metaphysical horror universe',
        subheadline: 'Trilingual portal pairs Memory, Identity, and Existence with canonical visual archives and press documentation',
        lead: 'Original intellectual property WHITEWAKE brings together its premise, the world of Asterra, protagonist Sydney Smoke, and public editorial channels in Portuguese, English, and Russian.',
        body: [
          'Bridging dark fantasy, mystery, and metaphysical horror, WHITEWAKE opens from what endures when memory fades, uniting literary restraint with anime-inspired editorial character art.',
          'At https://whitewake.github.io/, journalists and readers find uncropped reference plates, Narrative Archive reading chapters, and external essays across Medium and Notion.',
        ],
      },
      {
        id: 'PR-02',
        category: 'Universe',
        headline: 'Asterra: inside the twin-mooned setting shaping the mystery of WHITEWAKE',
        subheadline: 'Official nocturnal panorama and Notion records highlight civilizations, species, and silent phenomena',
        lead: 'Set beneath two moons, Asterra pairs modern urban skylines with misted valleys and weathered interiors untouched by rapid change.',
        body: [
          'Public canon documents the Elyren species alongside quiet metaphysical occurrences centered around the manifestation of white smoke.',
          'Living reference entries continue expanding inside the official WHITEWAKE Notion encyclopedia.',
        ],
      },
      {
        id: 'PR-03',
        category: 'Protagonist',
        headline: 'Sydney Smoke: canonical profile, Elyren traits, and white smoke manifestation',
        subheadline: 'Vertical portraits and three-view uniform reference plates present verified public visual specifications',
        lead: 'Documented at 21 years old, 1.59 m tall, and 61 kg, Elyren protagonist Sydney Smoke features silver-white wolfcut hair and draconic red-amber eyes.',
        body: [
          'Her Elyren characteristics include small ears with pointed upper tips and the absence of horns, paired with pale trails of white smoke across key illustrations.',
          'Uncropped reference sheets remain preserved in the official gallery and Press Center.',
        ],
      },
      {
        id: 'PR-04',
        category: 'Literary Work',
        headline: 'WHITEWAKE — Volume I presents its authorized front cover artwork while in development',
        subheadline: 'Official cover illustration spotlights Sydney Smoke for the opening volume set in Asterra',
        lead: 'As development advances, WHITEWAKE — Volume I displays its official front cover across portal and press materials.',
        body: [
          'Edition formats, ISBNs, pricing, and release milestones have not been announced and will be shared exclusively through official channels.',
        ],
      },
      {
        id: 'PR-05',
        category: 'Digital Ecosystem',
        headline: 'WHITEWAKE portal integrates localized v1.0 Media Center alongside Narrative Archive and Notion compendium',
        subheadline: 'Modular static architecture unites PT-BR, EN, and RU access cleanly inside one directory',
        lead: 'Built on static Astro SSG architecture, https://whitewake.github.io/ now hosts native press resources alongside existing literary and gallery routes.',
        body: [
          'Version 2.1.2 incorporates the Official Press & Media Center cleanly on dedicated localized routes while keeping institutional reading experiences unaffected.',
        ],
      },
    ],
  },
  ru: {
    eyebrow: 'ОФИЦИАЛЬНЫЙ ПРЕСС-ЦЕНТР · ВЕРСИЯ 1.0',
    heading: 'Официальный Пресс-центр WHITEWAKE',
    lead: 'PDF-досье на трёх языках, Fact Sheet, руководство по бренду, прозрачные логотипы, канонический профиль Sydney Smoke, материалы Asterra и Тома I, пресс-релизы и архивы v1.0.',
    versionBadge: 'WHITEWAKE PRESS & MEDIA KIT · V1.0 · PT-BR / EN / RU',
    ctaPrimaryPackage: 'Скачать пресс-кит RU v1.0 (.zip)',
    ctaExploreArtwork: 'Смотреть иллюстрации',
    sections: {
      pdfsEyebrow: 'PMK-01 // БИБЛИОТЕКА РЕДАКЦИОННЫХ PDF (V1.0)',
      pdfsHeading: 'PDF-досье и редактируемые релизы',
      pdfsLead: 'Официальные издания v1.0, сформированные из единого реестра портала и оптимизированные для быстрой загрузки.',
      factSheetEyebrow: 'PMK-02 // ОФИЦИАЛЬНАЯ СПРАВКА',
      factSheetHeading: 'Официальный Fact Sheet — WHITEWAKE',
      factSheetLead: 'Проверенная сводка сведений для СМИ, основанная исключительно на публичных канонических данных.',
      factSheetOmission:
        'Не определённые автором коммерческие сведения (ISBN, цена, издательство или дата выхода) намеренно не указываются до официального анонса.',
      brandEyebrow: 'PMK-03 & PMK-04 // СТИЛЬ И ЛОГОТИП',
      brandHeading: 'Руководство по бренду и коллекция логотипов',
      brandLead: 'Правила воспроизведения и пропорционально уменьшенные прозрачные версии логотипа.',
      brandLimitationTitle: 'Исходный файл и ограничение по вектору',
      brandLimitationBody:
        'Основным активом бренда является whitewake-wordmark.png (2048 × 682 px, прозрачный PNG). Векторный исходник (.svg / .ai / .eps) и тёмная версия логотипа отсутствуют; все файлы получены исключительно пропорциональным уменьшением без автотрассировки.',
      brandClearspaceTitle: 'Охранное поле и минимальный размер',
      brandClearspaceBody:
        'Свободное пространство вокруг логотипа не менее 16% высоты с каждой стороны. Минимальная ширина: 120 px для экранов и 30 мм для печати.',
      brandBgRuleTitle: 'Требования к фону и контрасту',
      brandBgRuleBody:
        'Размещайте логотип на глубоком чёрном (#080809), обсидиановом (#121215) или тёмном высококонтрастном фоне. Не размещайте светлый логотип напрямую на светлой бумаге без тёмной подложки.',
      logoDownloadTitle: 'Авторизованные прозрачные файлы бренда (PNG / WebP)',
      tokensTitle: 'Палитра бренда и копируемые токены',
      characterEyebrow: 'PMK-05 // ПРОФИЛЬ ПЕРСОНАЖА — ЕДИНЫЙ РЕЕСТР ПОРТАЛА',
      characterLead:
        'Сведения подгружаются напрямую из единой канонической карточки портала во избежание расхождений.',
      characterReferenceNote:
        'Анатомические референсы и лист костюма в трёх ракурсах должны воспроизводиться без обрезки, сохраняя глаза, заострённые уши Elyren и детали униформы.',
      worldEyebrow: 'PMK-06 // ПРЕДСТАВЛЕНИЕ ВСЕЛЕННОЙ',
      worldHeading: 'Asterra — Мир под двумя лунами',
      worldLead:
        'Ключевой сеттинг WHITEWAKE, где современные городские башни, древние следы и тихие явления объединены под двумя лунами.',
      worldParagraphs: [
        'В Asterra ночные долины под двумя лунами соседствуют с каменными скверами, стеклянными галереями и обветшалыми комнатами памяти.',
        'Официальная панорама показывает ночной пейзаж под двумя лунами без вымышленной картографии и додуманных региональных карт.',
      ],
      literaryEyebrow: 'PMK-07 // ЛИТЕРАТУРНЫЕ МАТЕРИАЛЫ',
      literaryCoverNote:
        'Доступна исключительно авторизованная лицевая обложка (whitewake-volume-01-cover.png, 1009 × 1559 px). Корешок, задняя обложка, ISBN, цена и дата релиза не моделируются.',
      artworkEyebrow: 'PMK-08 // ОФИЦИАЛЬНАЯ ГАЛЕРЕЯ (ПУБЛИЧНЫЙ ПРОСМОТР)',
      artworkHeading: 'Канонические иллюстрации и референсы',
      artworkLead:
        'Публичный просмотр иллюстраций портала с оптимизированными миниатюрами и полноэкранным просмотрщиком Lightbox.',
      artworkViewOnlyNote:
        'Классификация PUBLIC_VIEW_ONLY: разрешено для публичного просмотра и прямой редакционной ссылки с указанием © WHITEWAKE. Запросы печатных оригиналов: whitewakeofficial@gmail.com.',
      releasesEyebrow: 'PMK-09 // РЕДАКТИРУЕМЫЕ ПРЕСС-РЕЛИЗЫ (PR-01 — PR-05)',
      releasesHeading: 'Официальные пресс-релизы и описания',
      boilerplatesHeading: 'Стандартные описания проекта (копирование)',
      socialEyebrow: 'PMK-10 // МАТЕРИАЛЫ ДЛЯ СОЦСЕТЕЙ (V1.0)',
      socialHeading: 'Готовые PNG-форматы (6 международных пропорций)',
      socialLead: 'Материалы в пропорциях 1:1, 4:5, 9:16, 16:9, 1.91:1 и 3:1.',
      packagesEyebrow: 'PMK-12 // ПУБЛИЧНЫЕ АРХИВЫ V1.0',
      packagesHeading: 'ZIP-пакеты и манифесты целостности',
      packagesLead: 'Компактные архивы v1.0 по языкам и категориям без внутренних рабочих черновиков.',
      qrTitle: 'Официальный QR-код портала',
      qrLead: 'Ведёт исключительно на публичный портал https://whitewake.github.io/ и не связан со специальными печатными маршрутами.',
      rightsEyebrow: 'УВЕДОМЛЕНИЕ ОБ АВТОРСКИХ ПРАВАХ',
      rightsHeading: 'Все права защищены и контакты согласования',
      rightsBanner:
        'Информационное уведомление (не является юридической консультацией). © WHITEWAKE. Все права защищены.',
      rightsClauses: [
        {
          title: '1. Исключительная интеллектуальная собственность',
          text: 'Тексты, образ Sydney Smoke, вселенная Asterra, официальные иллюстрации и логотип охраняются авторским правом © WHITEWAKE. Лицензии Creative Commons или ПО не применяются.',
        },
        {
          title: '2. Объём загрузки и согласование',
          text: 'Загрузка файлов предназначена исключительно для ознакомления и редакционного освещения без автоматической передачи прав на изменение, коммерческое использование, мерч, переупаковку или обучение ИИ. Запросы: whitewakeofficial@gmail.com.',
        },
        {
          title: '3. Атрибуция и сохранение пропорций',
          text: 'Редакционные публикации должны сохранять неискажённые пропорции и указывать кредит © WHITEWAKE (https://whitewake.github.io/).',
        },
      ],
    },
    ui: {
      downloadPdf: 'Скачать PDF v1.0',
      downloadMd: 'Markdown (.md)',
      downloadHtml: 'HTML-исходник',
      downloadFile: 'Скачать файл',
      downloadZip: 'Скачать ZIP v1.0',
      copyText: 'Копировать',
      copiedText: 'Скопировано',
      previewDark: 'Тёмный фон (#080809)',
      previewLight: 'Светлый тест (#F5F3EF)',
      allCategories: 'Все категории',
      searchPlaceholder: 'Поиск по названию, коду или разделу...',
      enlargeArtwork: 'Открыть в Lightbox',
      closeDialog: 'Закрыть просмотр',
      readRelease: 'Открыть / Файлы',
      noArtworkMatches: 'Иллюстрации по запросу не найдены.',
      dossierCta: 'Досье в Notion',
      profilePageCta: 'Профиль Sydney Smoke',
      volumesPageCta: 'Раздел Тома',
      asterraPageCta: 'Раздел Asterra',
    },
    boilerplates: [
      {
        id: 'short_40w',
        label: 'Краткая версия (~40 слов)',
        text: 'WHITEWAKE — оригинальная вселенная тёмного фэнтези, мистики и метафизического ужаса в мире Asterra под двумя лунами. В центре истории о Памяти, Идентичности и Существовании находится Sydney Smoke — героиня вида Elyren.',
      },
      {
        id: 'medium_100w',
        label: 'Средняя версия (~100 слов)',
        text: 'WHITEWAKE — оригинальная литературная и визуальная собственность в жанрах тёмного фэнтези, мистики и метафизического ужаса во вселенной Asterra под двумя лунами. В центре повествования о Памяти, Идентичности и Существовании находится Sydney Smoke из вида Elyren с серебристо-белыми волосами, драконьими красно-янтарными глазами и проявлением белого дыма. Пока Том I находится в разработке, проект доступен на трёхъязычном портале (PT-BR, EN, RU), в энциклопедии Notion и Narrative Archive.',
      },
      {
        id: 'full_200w',
        label: 'Полная версия (~200 слов)',
        text: 'WHITEWAKE — оригинальное произведение в жанрах тёмного фэнтези, мистики и метафизического ужаса, задающее ключевой вопрос: что остаётся, когда память утрачена? В мире Asterra под двумя лунами современные башни соседствуют со старинными залами и туманными хребтами. Главная героиня — 21-летняя Sydney Smoke вида Elyren (1,59 м, 61 кг) с короткой серебристо-белой стрижкой Wolfcut, драконьими красно-янтарными глазами, небольшими заострёнными ушами без рогов и проявлением белого дыма. Эстетика проекта вдохновлена современным аниме и ранобэ без объявленной экранизации. Портал https://whitewake.github.io/ объединяет галерею без обрезки, Narrative Archive, статьи в Medium и энциклопедию Notion.',
      },
      {
        id: 'social',
        label: 'Социальные сети',
        text: 'WHITEWAKE | Оригинальное тёмное фэнтези и мистика в Asterra под двумя лунами. Память. Идентичность. Существование. Sydney Smoke и Том I (в разработке): https://whitewake.github.io/',
      },
      {
        id: 'seo_meta',
        label: 'SEO-описание',
        text: 'WHITEWAKE — оригинальное произведение тёмного фэнтези и мистики во вселенной Asterra. Профиль Sydney Smoke, Том I и официальная энциклопедия.',
      },
      {
        id: 'email_intro',
        label: 'Вступление для писем',
        text: 'Здравствуйте! Представляем официальный Пресс-центр WHITEWAKE — вселенная тёмного фэнтези и мистики в Asterra с главной героиней Sydney Smoke. Контакт для СМИ: whitewakeofficial@gmail.com.',
      },
    ],
    pressReleases: [
      {
        id: 'PR-01',
        category: 'Обзор проекта',
        headline: 'WHITEWAKE представляет консолидированный пресс-центр вселенной тёмного фэнтези и мистики',
        subheadline: 'Трёхъязычный портал объединяет Память, Идентичность и Существование с каноническим архивом',
        lead: 'Оригинальная интеллектуальная собственность WHITEWAKE объединяет в пресс-центре материалы о вселенной Asterra, Sydney Smoke и официальные каналы на трёх языках.',
        body: [
          'На портале https://whitewake.github.io/ представлены референсы без обрезки, библиотека Narrative Archive и энциклопедия в Notion.',
          'WHITEWAKE — Volume I продолжает разрабатываться при уже раскрытой лицевой обложке.',
        ],
      },
      {
        id: 'PR-02',
        category: 'Вселенная',
        headline: 'Asterra: мир под двумя лунами в основе повествования WHITEWAKE',
        subheadline: 'Официальная панорама и энциклопедия раскрывают атмосферу, виды и локации мира',
        lead: 'Под светом двух лун Asterra сочетает современные башни с туманными горами и обветшалыми интерьерами.',
        body: [
          'Открытый канон фиксирует вид Elyren и сверхъестественные проявления вроде белого дыма.',
          'Подробные статьи о мире развиваются в официальной энциклопедии WHITEWAKE в Notion.',
        ],
      },
      {
        id: 'PR-03',
        category: 'Персонаж',
        headline: 'Sydney Smoke: каноническая карточка, черты Elyren и проявление белого дыма',
        subheadline: 'Официальные портреты и развёртки костюма в трёх ракурсах раскрывают точные визуальные детали',
        lead: '21-летняя Sydney Smoke (рост 1,59 м, вес 61 кг) принадлежит к виду Elyren и выделяется серебристо-белой стрижкой Wolfcut и красно-янтарными драконьими глазами.',
        body: [
          'Её черты Elyren — небольшие заострённые уши без рогов — сочетаются с проявлением белого дыма на ключевых артах.',
        ],
      },
      {
        id: 'PR-04',
        category: 'Литературное издание',
        headline: 'WHITEWAKE — Том I: представлена официальная лицевая обложка',
        subheadline: 'Художественная обложка с Sydney Smoke открывает серию во вселенной Asterra',
        lead: 'Пока текст тома находится в работе, официальная обложка WHITEWAKE — Том I доступна в пресс-материалах.',
        body: [
          'Сроки публикации, ISBN и детали выпуска будут объявлены исключительно через официальные каналы проекта.',
        ],
      },
      {
        id: 'PR-05',
        category: 'Цифровая экосистема',
        headline: 'Официальный портал WHITEWAKE интегрирует Пресс-центр v1.0 на трёх языках',
        subheadline: 'Единая статическая платформа объединяет портал, Narrative Archive и материалы для прессы',
        lead: 'Версия 2.1.2 интегрирует Пресс-центр непосредственно в архитектуру https://whitewake.github.io/ для ПТ-BR, EN и RU.',
        body: [
          'Материалы синхронизированы из независимого проекта Press & Media Kit с проверкой целостности SHA-256.',
        ],
      },
    ],
  },
};

