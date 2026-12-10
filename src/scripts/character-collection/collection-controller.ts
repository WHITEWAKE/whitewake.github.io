import type {
  ArchiveFilterCategory,
  CharacterCategoryId,
  CharacterCollectionEntry,
  CharacterVisualAsset,
  Locale,
} from '../../lib/character-collection/contracts/character';
import type { ExperiencePreset } from '../../lib/character-collection/contracts/design-tokens';
import type { CollectionUiDictionary } from '../../lib/character-collection/i18n';
import { AmbientVisualEngine } from '../../lib/character-collection/engine/ambient-engine';
import { ManifestationCompositor, type ManifestationIntensity } from '../../lib/character-collection/engine/manifestation-compositor';
import { PreferencesManager } from '../../lib/character-collection/engine/preferences';
import { StaticImageRenderer } from '../../lib/character-collection/renderers/static-image-renderer';
import { initBootSequence } from './boot-sequence';
import { LightboxController, type LightboxSlide } from './lightbox';
import { VoiceArchiveController } from './voice-player';

interface RegistryPayload {
  locale: Locale;
  characters: CharacterCollectionEntry[];
  ui: CollectionUiDictionary;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function pickLocale<T>(record: Partial<Record<Locale, T>> | undefined, locale: Locale): T {
  if (!record) throw new Error('Missing localized record');
  const exact = record[locale];
  if (exact !== undefined) return exact;
  const fallback = record.en ?? record['pt-BR'] ?? record.ru;
  if (fallback !== undefined) return fallback;
  const first = Object.values(record).find((v) => v !== undefined);
  if (first !== undefined) return first as T;
  throw new Error('Empty localized record');
}

function computeCategories(entry: CharacterCollectionEntry): CharacterCategoryId[] {
  const cats: CharacterCategoryId[] = ['identity', 'appearance', 'wardrobe'];
  if (entry.expressions.some((e) => e.editorialStatus === 'published')) {
    cats.push('expressions');
  }
  cats.push('manifestation', 'archive');
  if (entry.voiceArchive.some((v) => v.editorialStatus === 'published')) {
    cats.push('voice');
  }
  cats.push('connections');
  return cats;
}

function resolveStageSizes(asset: CharacterVisualAsset): string {
  if (asset.displayMode === 'transparent-sprite') {
    return '(max-width: 767px) 62vw, (max-width: 1280px) 44vw, 560px';
  }
  if (asset.displayMode === 'expression-portrait') {
    return '(max-width: 767px) 84vw, 680px';
  }
  return '(max-width: 1024px) 92vw, 52vw';
}

export function initCharacterCollection(): void {
  const root = document.querySelector<HTMLElement>('[data-cc-app]');
  const payloadScript = document.getElementById('cc-registry-data');
  if (!root || !payloadScript || root.dataset.ccBootstrapped === 'true') return;
  root.dataset.ccBootstrapped = 'true';

  const debugMode =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === '1';
  if (debugMode) {
    root.dataset.debug = 'true';
  }

  const payload = JSON.parse(payloadScript.textContent || '{}') as RegistryPayload;
  const locale = payload.locale;
  const ui = payload.ui;
  const characters = (payload.characters || []).filter((c) => c.publicationStatus === 'published');

  const prefs = new PreferencesManager(locale);
  const currentPrefs = prefs.get();

  const getPrimaryStageAsset = (char: CharacterCollectionEntry | undefined): CharacterVisualAsset | undefined => {
    if (!char) return undefined;
    const prefId =
      char.rendererConfiguration.preferredSpriteAssetId ??
      char.rendererConfiguration.preferredPortraitAssetId;
    return char.visualAssets.find((a) => a.id === prefId && a.editorialStatus === 'published') ?? char.visualAssets[0];
  };

  const bootEl = root.querySelector<HTMLElement>('[data-cc-boot]');
  initBootSequence(bootEl, getPrimaryStageAsset(characters[0])?.src || '', currentPrefs.preset === 'reduced');

  const canvas = root.querySelector<HTMLCanvasElement>('[data-cc-ambient-canvas]');
  const defaultTheme = characters[0]?.presentationTheme ?? {
    id: 'theme-default',
    primaryColor: '#080809',
    secondaryColor: '#F5F3EF',
    accentColor: '#BFA06A',
    mistColor: 'rgba(240, 238, 246, 0.2)',
    mistGlowColor: 'rgba(212, 183, 130, 0.12)',
    particleCountDesktop: 36,
    particleCountMobile: 16,
    orbitalRingOpacity: 0.2,
    ambientDirection: 'Default atmospheric backdrop',
  };
  const ambientEngine = canvas ? new AmbientVisualEngine(canvas, defaultTheme) : null;
  ambientEngine?.setSettings(currentPrefs.preset, currentPrefs.particles);

  const stageViewport = root.querySelector<HTMLElement>('[data-cc-stage-viewport]');
  const anchorBoxEl = root.querySelector<HTMLElement>('[data-cc-anchor-box]');
  const renderer = new StaticImageRenderer();
  const compositor = anchorBoxEl ? new ManifestationCompositor(anchorBoxEl) : null;
  compositor?.setMotionSettings(currentPrefs.preset, currentPrefs.particles);

  if (compositor) {
    renderer.setAnchorResizeListener(() => {
      compositor.resizeCanvas();
    });
  }

  const lightbox = new LightboxController(
    document.querySelector<HTMLDialogElement>('[data-cc-lightbox]')
  );
  const voicePlayer = new VoiceArchiveController();
  const settingsDialog = document.querySelector<HTMLDialogElement>('[data-cc-settings-dialog]');

  const slugParam =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('character') : null;
  const matchedIdx = slugParam ? characters.findIndex((c) => c.slug === slugParam || c.id === slugParam) : -1;
  let activeCharIndex = matchedIdx >= 0 ? matchedIdx : 0;
  let activeCategory: CharacterCategoryId = 'identity';
  let activeWardrobeId =
    characters[0]?.wardrobe.find((w) => w.isDefault)?.id ?? characters[0]?.wardrobe[0]?.id ?? '';
  let activePoseAssetId = '';
  let activeExpressionId = characters[0]?.expressions[0]?.id ?? '';
  let archiveFilter: ArchiveFilterCategory = 'all';
  let manifestationIntensity: ManifestationIntensity = 'active';
  let effectsPaused = false;
  let cinematic = false;
  let photoMode = false;
  let photoUiHidden = false;
  let priorDrawerState: 'collapsed' | 'expanded' = 'collapsed';

  // DOM References
  const categoryRailEl = root.querySelector<HTMLElement>('[data-cc-category-rail]');
  const mobilePillsEl = root.querySelector<HTMLElement>('[data-cc-mobile-pills]');
  const panelEl = root.querySelector<HTMLElement>('[data-cc-context-panel]');
  const selectorListEl = root.querySelector<HTMLElement>('[data-cc-selector-list]');
  const nameEl = root.querySelector<HTMLElement>('[data-cc-char-name]');
  const roleEl = root.querySelector<HTMLElement>('[data-cc-char-role]');
  const codeEl = root.querySelector<HTMLElement>('[data-cc-char-code]');
  const pillarsEl = root.querySelector<HTMLElement>('[data-cc-char-pillars]');
  const profileLinkEl = root.querySelector<HTMLAnchorElement>('[data-cc-profile-link]');
  const watermarkEl = root.querySelector<HTMLElement>('[data-cc-watermark]');
  const artworkTagEl = root.querySelector<HTMLElement>('[data-cc-stage-tag]');
  const artworkTitleEl = root.querySelector<HTMLElement>('[data-cc-stage-title]');
  const zoomReadoutEl = root.querySelector<HTMLElement>('[data-cc-zoom-readout]');
  const fullBodyBtn = root.querySelector<HTMLButtonElement>('[data-cc-preset-fullbody]');
  const returnStageBtn = root.querySelector<HTMLButtonElement>('[data-cc-return-character]');
  const photoOutfitsEl = root.querySelector<HTMLElement>('[data-cc-photo-outfits]');
  const photoPauseBtn = root.querySelector<HTMLButtonElement>('[data-cc-photo-pause]');
  const photoRestoreBtn = root.querySelector<HTMLButtonElement>('[data-cc-photo-restore]');
  const photoSmokeBtn = root.querySelector<HTMLButtonElement>('[data-cc-photo-smoke-btn]');

  const getChar = (): CharacterCollectionEntry | null => characters[activeCharIndex] ?? null;

  const getAsset = (char: CharacterCollectionEntry, id: string): CharacterVisualAsset | undefined =>
    char.visualAssets.find((a) => a.id === id && a.editorialStatus === 'published') ??
    char.visualAssets[0];

  const getWardrobeSpriteAsset = (char: CharacterCollectionEntry): CharacterVisualAsset | undefined => {
    const outfit =
      char.wardrobe.find((w) => w.id === activeWardrobeId && w.editorialStatus === 'published') ??
      char.wardrobe[0];
    return outfit ? getAsset(char, outfit.primaryAssetId) : getPrimaryStageAsset(char);
  };

  const syncArtworkBadge = (asset: CharacterVisualAsset) => {
    const copy = pickLocale(asset.localized, locale);
    const mode = asset.displayMode ?? 'illustration';
    if (artworkTagEl) artworkTagEl.textContent = copy.tag;
    if (artworkTitleEl) artworkTitleEl.textContent = copy.title;
    if (returnStageBtn) {
      returnStageBtn.hidden = mode !== 'illustration';
    }
  };

  const loadAssetOnStage = (char: CharacterCollectionEntry, assetId: string) => {
    const asset = getAsset(char, assetId);
    if (!asset) return;
    const copy = pickLocale(asset.localized, locale);
    syncArtworkBadge(asset);
    if (asset.id === char.manifestations.primaryAssetId && compositor) {
      compositor.configure(char.manifestations.effectLayers, asset.anchors);
    }
    void renderer.load({
      id: asset.id,
      src: asset.src,
      srcset: asset.srcset,
      sizes: resolveStageSizes(asset),
      width: asset.width,
      height: asset.height,
      alt: copy.alt,
      objectPosition: asset.objectPosition,
      displayMode: asset.displayMode ?? 'illustration',
      anchors: asset.anchors,
      crossfade: true,
      label: copy.title,
    });
  };

  // Selective, intent-driven warming to keep initial cold load lightweight (G06)
  const warmedGroups = new Set<string>();
  const warmGroup = (
    char: CharacterCollectionEntry,
    group: 'wardrobe' | 'expressions' | 'manifestation'
  ) => {
    const key = `${char.id}:${group}`;
    if (warmedGroups.has(key)) return;
    warmedGroups.add(key);

    if (group === 'wardrobe') {
      for (const w of char.wardrobe) {
        if (w.presentationKind === 'interactive-sprite') {
          const asset = getAsset(char, w.primaryAssetId);
          if (asset) void renderer.preload(asset.src, asset.srcset, resolveStageSizes(asset));
        }
      }
    } else if (group === 'expressions') {
      for (const ex of char.expressions) {
        const asset = getAsset(char, ex.assetId);
        if (asset) void renderer.preload(asset.src, asset.srcset, resolveStageSizes(asset));
      }
    } else if (group === 'manifestation') {
      const manifAsset = getAsset(char, char.manifestations.primaryAssetId);
      if (manifAsset) {
        void renderer.preload(manifAsset.src, manifAsset.srcset, resolveStageSizes(manifAsset));
      }
      if (char.manifestations.effectLayers) {
        compositor?.preloadAssets(char.manifestations.effectLayers);
      }
    }
  };

  // Initialize stage renderer cleanly with primary full-body transparent sprite
  const initialChar = getChar();
  if (stageViewport && initialChar) {
    const initialAsset = getPrimaryStageAsset(initialChar);
    if (initialAsset) {
      const pCopy = pickLocale(initialAsset.localized, locale);
      syncArtworkBadge(initialAsset);
      renderer.init(stageViewport, {
        initialAsset: {
          id: initialAsset.id,
          src: initialAsset.src,
          srcset: initialAsset.srcset,
          sizes: resolveStageSizes(initialAsset),
          width: initialAsset.width,
          height: initialAsset.height,
          alt: pCopy.alt,
          objectPosition: initialAsset.objectPosition,
          displayMode: initialAsset.displayMode ?? 'illustration',
          anchors: initialAsset.anchors,
          label: pCopy.title,
        },
        motionProfile: currentPrefs.preset,
        onStateChange: (snap) => {
          if (zoomReadoutEl) {
            zoomReadoutEl.textContent = `${Math.round(snap.zoom * 100)}%`;
          }
        },
      });
    }
  }

  const updateLightboxSlides = (char: CharacterCollectionEntry) => {
    const slides: LightboxSlide[] = char.visualAssets
      .filter((a) => a.editorialStatus === 'published')
      .map((a) => {
        const c = pickLocale(a.localized, locale);
        return {
          id: a.id,
          src: a.src,
          alt: c.alt,
          title: c.title,
          caption: c.caption,
          tag: c.tag,
          width: a.width,
          height: a.height,
        };
      });
    lightbox.setSlides(slides);
  };

  const renderCategoryNavigation = (char: CharacterCollectionEntry) => {
    const cats = computeCategories(char);
    if (!cats.includes(activeCategory)) activeCategory = 'identity';

    const buildButtons = (isMobile: boolean) =>
      cats
        .map((catId, idx) => {
          const meta = ui.categories[catId];
          const seqCode = String(idx + 1).padStart(2, '0');
          const isActive = catId === activeCategory;
          return `<button type="button" class="${isMobile ? 'cc-mobile-pill' : 'cc-cat-btn'}${isActive ? ' is-active' : ''}" role="tab" aria-selected="${isActive}" data-cc-category="${catId}"><span class="cc-cat-code">${seqCode}</span><span class="cc-cat-label">${escapeHtml(meta.label)}</span></button>`;
        })
        .join('');

    if (categoryRailEl) categoryRailEl.innerHTML = buildButtons(false);
    if (mobilePillsEl) mobilePillsEl.innerHTML = buildButtons(true);
  };

  const renderCharacterSelector = () => {
    if (!selectorListEl) return;
    if (characters.length === 0) {
      selectorListEl.innerHTML = `<span class="cc-selector-empty">${escapeHtml(ui.selector.emptyTitle)}</span>`;
      return;
    }

    const cards = characters
      .map((char, idx) => {
        const thumbId =
          char.expressions.find((e) => e.editorialStatus === 'published')?.assetId ??
          char.rendererConfiguration.preferredPortraitAssetId;
        const portrait = getAsset(char, thumbId);
        const lc = pickLocale(char.localizedContent, locale);
        const selected = idx === activeCharIndex;
        return `<button type="button" class="cc-char-chip${selected ? ' is-active' : ''}" data-cc-select-char="${idx}" aria-pressed="${selected}"><img src="${escapeHtml(portrait?.thumbSrc || '')}" alt="" width="44" height="44" loading="lazy" decoding="async" /><span class="cc-char-chip-meta"><span class="cc-char-chip-code">${escapeHtml(char.identity.codeName)}</span><span class="cc-char-chip-name">${escapeHtml(lc.name)}</span></span></button>`;
      })
      .join('');

    selectorListEl.innerHTML = cards;
  };

  const renderPhotoModeBar = (char: CharacterCollectionEntry) => {
    if (photoOutfitsEl) {
      const interactiveOutfits = char.wardrobe.filter(
        (w) => w.editorialStatus === 'published' && w.presentationKind === 'interactive-sprite'
      );
      if (interactiveOutfits.length <= 1) {
        photoOutfitsEl.hidden = true;
        photoOutfitsEl.innerHTML = '';
      } else {
        photoOutfitsEl.hidden = false;
        photoOutfitsEl.innerHTML = interactiveOutfits
          .map((w) => {
            const copy = pickLocale(w.localized, locale);
            const isSelected = w.id === activeWardrobeId && !compositor?.isActive;
            return `<button type="button" class="cc-photo-outfit-pill${isSelected ? ' is-active' : ''}" data-cc-photo-outfit="${escapeHtml(w.id)}" aria-pressed="${isSelected}">${escapeHtml(copy.name)}</button>`;
          })
          .join('');
      }
    }
    if (photoSmokeBtn) {
      const hasManifEffects = Boolean(char.manifestations.effectLayers);
      photoSmokeBtn.hidden = !hasManifEffects;
      const stateLabel = compositor?.isActive
        ? ui.manifestationPanel.intensityStates[manifestationIntensity]
        : ui.categories.manifestation.label;
      photoSmokeBtn.textContent = stateLabel;
      photoSmokeBtn.classList.toggle('is-active', Boolean(compositor?.isActive));
    }
    if (photoPauseBtn) {
      photoPauseBtn.textContent = effectsPaused ? ui.photoMode.resumeFx : ui.photoMode.pauseFx;
      photoPauseBtn.setAttribute('aria-pressed', String(effectsPaused));
    }
  };

  const renderPanelContent = (char: CharacterCollectionEntry) => {
    if (!panelEl) return;
    const lc = pickLocale(char.localizedContent, locale);
    let html = '';

    if (activeCategory === 'identity') {
      html = `
        <div class="cc-panel-head">
          <p class="cc-eyebrow">${escapeHtml(ui.identityPanel.eyebrow)}</p>
          <h2>${escapeHtml(ui.identityPanel.factsHeading)}</h2>
        </div>
        <p class="cc-panel-lead">${escapeHtml(lc.summary)}</p>
        <dl class="cc-facts-grid">
          ${lc.facts
            .map(
              (f) => `<div class="cc-fact-row" data-fact-id="${escapeHtml(f.id)}">
                <dt>${escapeHtml(f.label)}</dt>
                <dd>${escapeHtml(f.value)}</dd>
              </div>`
            )
            .join('')}
        </dl>
        <div class="cc-panel-block">
          <p class="cc-mini-heading">${escapeHtml(ui.identityPanel.visualTagsHeading)}</p>
          <div class="cc-tag-row">
            ${lc.visualTags.map((t) => `<span class="cc-chip">${escapeHtml(t)}</span>`).join('')}
          </div>
        </div>
      `;
    } else if (activeCategory === 'appearance') {
      html = `
        <div class="cc-panel-head">
          <p class="cc-eyebrow">${escapeHtml(ui.appearancePanel.eyebrow)}</p>
          <h2>${escapeHtml(ui.appearancePanel.heading)}</h2>
        </div>
        <p class="cc-panel-lead">${escapeHtml(ui.appearancePanel.lead)}</p>
        <div class="cc-focus-list">
          ${char.appearance.focusPoints
            .map((fp) => {
              const copy = pickLocale(fp.localized, locale);
              return `<button type="button" class="cc-focus-card" data-cc-focus-id="${escapeHtml(fp.id)}">
                <div class="cc-focus-title-row">
                  <strong>${escapeHtml(copy.title)}</strong>
                  <span>${fp.recommendedZoom.toFixed(2)}×</span>
                </div>
                <span class="cc-focus-sub">${escapeHtml(copy.subtitle)}</span>
                <p class="cc-focus-detail">${escapeHtml(copy.detail)}</p>
                <span class="cc-focus-zoom-note">${escapeHtml(copy.zoomNote)}</span>
              </button>`;
            })
            .join('')}
        </div>
        <div class="cc-panel-block">
          <p class="cc-mini-heading">${escapeHtml(ui.appearancePanel.paletteHeading)}</p>
          <div class="cc-palette-list">
            ${char.appearance.palette
              .map(
                (sw) => `<div class="cc-swatch-item">
                  <span class="cc-swatch-dot" style="background:${escapeHtml(sw.hex)}"></span>
                  <div>
                    <code>${escapeHtml(sw.hex)}</code>
                    <span>${escapeHtml(pickLocale(sw.role, locale))}</span>
                  </div>
                </div>`
              )
              .join('')}
          </div>
          <div class="cc-panel-actions-row">
            <button type="button" class="cc-btn-ghost" data-cc-reset-framing>${escapeHtml(ui.appearancePanel.resetFocus)}</button>
          </div>
          <p class="cc-panel-footnote">${escapeHtml(ui.appearancePanel.resolutionNote)}</p>
        </div>
      `;
    } else if (activeCategory === 'wardrobe') {
      const publishedOutfits = char.wardrobe.filter((w) => w.editorialStatus === 'published');
      const currentOutfit =
        publishedOutfits.find((w) => w.id === activeWardrobeId) ?? publishedOutfits[0];
      if (currentOutfit) activeWardrobeId = currentOutfit.id;

      html = `
        <div class="cc-panel-head">
          <p class="cc-eyebrow">${escapeHtml(ui.wardrobePanel.eyebrow)}</p>
          <h2>${escapeHtml(ui.wardrobePanel.heading)}</h2>
        </div>
        <p class="cc-panel-lead">${escapeHtml(ui.wardrobePanel.lead)}</p>
        <div class="cc-wardrobe-list">
          ${publishedOutfits
            .map((w) => {
              const copy = pickLocale(w.localized, locale);
              const thumbAsset = getAsset(char, w.primaryAssetId);
              const isSelected = w.id === activeWardrobeId;
              const isInteractive = w.presentationKind !== 'official-illustration';
              const modeBadge = isInteractive
                ? ui.wardrobePanel.interactiveSpriteBadge
                : ui.wardrobePanel.officialIllustrationBadge;
              const swatches = (w.paletteSwatches || [])
                .map((hex) => `<span class="cc-mini-swatch" style="background:${escapeHtml(hex)}"></span>`)
                .join('');
              return `<button type="button" class="cc-wardrobe-card${isSelected ? ' is-active' : ''}${!isInteractive ? ' is-illustration' : ''}" data-cc-outfit-id="${escapeHtml(w.id)}" data-outfit-kind="${isInteractive ? 'interactive-sprite' : 'official-illustration'}" aria-pressed="${isSelected}">
                <div class="cc-wardrobe-thumb-wrap${thumbAsset?.hasAlpha ? ' is-alpha' : ''}">
                  <img src="${escapeHtml(thumbAsset?.thumbSrc || '')}" alt="" width="64" height="84" loading="lazy" decoding="async" />
                </div>
                <div class="cc-wardrobe-info">
                  <div class="cc-wardrobe-top">
                    <strong>${escapeHtml(copy.name)}</strong>
                    ${isSelected ? `<span class="cc-status-tag">${escapeHtml(ui.wardrobePanel.activeBadge)}</span>` : ''}
                  </div>
                  <div class="cc-wardrobe-badges">
                    <span class="cc-kind-pill${isInteractive ? ' is-sprite' : ' is-art'}">${escapeHtml(modeBadge)}</span>
                    ${swatches ? `<span class="cc-swatch-strip">${swatches}</span>` : ''}
                  </div>
                  <p>${escapeHtml(copy.description)}</p>
                  <span class="cc-palette-note">${escapeHtml(copy.paletteNote)}</span>
                </div>
              </button>`;
            })
            .join('')}
        </div>
        ${
          currentOutfit?.presentationKind === 'official-illustration'
            ? `<p class="cc-disclaimer-box">${escapeHtml(ui.wardrobePanel.illustrationNotice)}</p>`
            : ''
        }
        ${
          currentOutfit && currentOutfit.poses.length > 0
            ? `<div class="cc-panel-block">
                <p class="cc-mini-heading">${escapeHtml(ui.wardrobePanel.posesHeading)}</p>
                <div class="cc-pose-strip">
                  ${currentOutfit.poses
                    .map((p) => {
                      const pLabel = pickLocale(p.localized, locale).label;
                      const isPoseActive = (activePoseAssetId || currentOutfit.primaryAssetId) === p.assetId;
                      return `<button type="button" class="cc-pose-pill${isPoseActive ? ' is-active' : ''}" data-cc-pose-asset="${escapeHtml(p.assetId)}" aria-pressed="${isPoseActive}">${escapeHtml(pLabel)}</button>`;
                    })
                    .join('')}
                </div>
              </div>`
            : ''
        }
      `;
    } else if (activeCategory === 'expressions') {
      const exprs = char.expressions.filter((e) => e.editorialStatus === 'published');
      if (exprs.length > 0 && !exprs.some((e) => e.id === activeExpressionId)) {
        activeExpressionId = exprs[0].id;
      }
      html = `
        <div class="cc-panel-head">
          <p class="cc-eyebrow">${escapeHtml(ui.expressionsPanel.eyebrow)}</p>
          <h2>${escapeHtml(ui.expressionsPanel.heading)}</h2>
        </div>
        <p class="cc-panel-lead">${escapeHtml(ui.expressionsPanel.lead)}</p>
        <div class="cc-expression-grid">
          ${exprs
            .map((ex) => {
              const copy = pickLocale(ex.localized, locale);
              const asset = getAsset(char, ex.assetId);
              const isCurrent = ex.id === activeExpressionId;
              return `<button type="button" class="cc-expression-card${isCurrent ? ' is-active' : ''}" data-cc-expr-id="${escapeHtml(ex.id)}" data-cc-expr-asset="${escapeHtml(ex.assetId)}" aria-pressed="${isCurrent}">
                <div class="cc-expr-thumb-wrap">
                  <img src="${escapeHtml(asset?.thumbSrc || asset?.src || '')}" alt="" width="68" height="68" decoding="async" />
                </div>
                <div>
                  <strong>${escapeHtml(copy.name)}</strong>
                  <span>${escapeHtml(copy.description)}</span>
                </div>
              </button>`;
            })
            .join('')}
        </div>
        <p class="cc-disclaimer-box">${escapeHtml(ui.expressionsPanel.framingNote)}</p>
        <div class="cc-panel-actions-row">
          <button type="button" class="cc-btn-ghost" data-cc-return-character>${escapeHtml(ui.expressionsPanel.returnToFullBody)}</button>
        </div>
      `;
    } else if (activeCategory === 'manifestation') {
      const mAssets = char.manifestations.relatedAssetIds
        .map((id) => getAsset(char, id))
        .filter((a): a is CharacterVisualAsset => Boolean(a));
      const states: ManifestationIntensity[] = ['dormant', 'active', 'intensified'];
      html = `
        <div class="cc-panel-head">
          <p class="cc-eyebrow">${escapeHtml(ui.manifestationPanel.eyebrow)}</p>
          <h2>${escapeHtml(lc.manifestationTitle)}</h2>
        </div>
        <p class="cc-panel-lead">${escapeHtml(lc.manifestationSummary)}</p>
        <div class="cc-intensity-box">
          <p class="cc-mini-heading">${escapeHtml(ui.manifestationPanel.intensityHeading)}</p>
          <div class="cc-segmented-control" role="group" aria-label="${escapeHtml(ui.manifestationPanel.intensityHeading)}">
            ${states
              .map((st) => {
                const selected = manifestationIntensity === st;
                return `<button type="button" class="cc-seg-btn${selected ? ' is-active' : ''}" data-cc-intensity="${st}" aria-pressed="${selected}">${escapeHtml(ui.manifestationPanel.intensityStates[st])}</button>`;
              })
              .join('')}
          </div>
          <div class="cc-manifest-controls-row">
            <button type="button" class="cc-btn-ghost" data-cc-toggle-smoke-pause aria-pressed="${effectsPaused}">
              ${escapeHtml(effectsPaused ? ui.manifestationPanel.resumeEffects : ui.manifestationPanel.pauseEffects)}
            </button>
            <button type="button" class="cc-btn-ghost" data-cc-stage-asset="${escapeHtml(char.manifestations.primaryAssetId)}">
              ${escapeHtml(ui.viewer.fullBodyPreset)}
            </button>
          </div>
        </div>
        <p class="cc-mini-heading">${escapeHtml(ui.manifestationPanel.artworksHeading)}</p>
        <div class="cc-manifestation-grid">
          ${mAssets
            .map((a) => {
              const c = pickLocale(a.localized, locale);
              return `<button type="button" class="cc-mini-art-card" data-cc-stage-asset="${escapeHtml(a.id)}">
                <img src="${escapeHtml(a.thumbSrc)}" alt="" width="${a.width}" height="${a.height}" loading="lazy" />
                <div>
                  <span class="cc-mini-tag">${escapeHtml(c.tag)}</span>
                  <strong>${escapeHtml(c.title)}</strong>
                  <span>${escapeHtml(c.caption)}</span>
                </div>
              </button>`;
            })
            .join('')}
        </div>
        <p class="cc-disclaimer-box">${escapeHtml(lc.manifestationDisclaimer)}</p>
      `;
    } else if (activeCategory === 'archive') {
      const publishedArts = char.visualAssets.filter((a) => a.editorialStatus === 'published');
      const filtered =
        archiveFilter === 'all'
          ? publishedArts
          : publishedArts.filter((a) => a.archiveCategory === archiveFilter);
      const filterKeys: ArchiveFilterCategory[] = [
        'all',
        'key-art',
        'portraits',
        'sheets',
        'manifestation',
        'scenes',
      ];

      html = `
        <div class="cc-panel-head">
          <p class="cc-eyebrow">${escapeHtml(ui.archivePanel.eyebrow)}</p>
          <div class="cc-archive-title-row">
            <h2>${escapeHtml(ui.archivePanel.heading)}</h2>
            <span class="cc-count-pill" data-cc-archive-count>${filtered.length} ${escapeHtml(ui.archivePanel.itemsSuffix)}</span>
          </div>
        </div>
        <div class="cc-archive-filters" role="group" aria-label="${escapeHtml(ui.archivePanel.heading)}">
          ${filterKeys
            .map((fk) => {
              const isSelected = fk === archiveFilter;
              return `<button type="button" class="cc-filter-pill${isSelected ? ' is-active' : ''}" data-cc-archive-filter="${fk}" aria-pressed="${isSelected}">${escapeHtml(ui.archivePanel.filters[fk])}</button>`;
            })
            .join('')}
        </div>
        <div class="cc-archive-grid">
          ${filtered
            .map((art) => {
              const copy = pickLocale(art.localized, locale);
              return `<article class="cc-archive-card">
                <button type="button" class="cc-archive-thumb${art.hasAlpha ? ' is-alpha' : ''}" data-cc-stage-asset="${escapeHtml(art.id)}" aria-label="${escapeHtml(ui.archivePanel.inspectOnStage)}: ${escapeHtml(copy.title)}">
                  <img src="${escapeHtml(art.thumbSrc)}" alt="${escapeHtml(copy.alt)}" width="${art.width}" height="${art.height}" style="object-position:${escapeHtml(art.objectPosition)}" decoding="async" />
                </button>
                <div class="cc-archive-meta">
                  <span class="cc-mini-tag">${escapeHtml(copy.tag)}</span>
                  <strong>${escapeHtml(copy.title)}</strong>
                  <div class="cc-archive-actions">
                    <button type="button" class="cc-text-action" data-cc-stage-asset="${escapeHtml(art.id)}">${escapeHtml(ui.archivePanel.inspectOnStage)}</button>
                    <button type="button" class="cc-text-action" data-cc-open-lightbox="${escapeHtml(art.id)}">${escapeHtml(ui.archivePanel.openLightbox)}</button>
                  </div>
                </div>
              </article>`;
            })
            .join('')}
        </div>
      `;
    } else if (activeCategory === 'voice') {
      const lines = char.voiceArchive.filter((v) => v.editorialStatus === 'published');
      html = `
        <div class="cc-panel-head">
          <p class="cc-eyebrow">${escapeHtml(ui.voicePanel.eyebrow)}</p>
          <h2>${escapeHtml(ui.voicePanel.heading)}</h2>
        </div>
        ${
          lines.length === 0
            ? `<p class="cc-panel-lead">${escapeHtml(ui.voicePanel.emptyNotice)}</p>`
            : `<div class="cc-voice-list" data-cc-voice-container>
                ${lines
                  .map(
                    (ln) => `<div class="cc-voice-card" data-voice-line="${escapeHtml(ln.id)}" data-playing="false">
                      <div class="cc-voice-head">
                        <button type="button" class="cc-btn-gold" data-voice-toggle="${escapeHtml(ln.id)}" aria-pressed="false">${escapeHtml(ui.voicePanel.play)}</button>
                        <div>
                          <strong>${escapeHtml(ln.title)}</strong>
                          <span>${ln.durationSec.toFixed(1)}s · ${escapeHtml(ln.locale)}</span>
                        </div>
                      </div>
                      <p class="cc-voice-transcript">${escapeHtml(ln.transcript)}</p>
                      ${ln.credits ? `<span class="cc-panel-footnote">${escapeHtml(ui.voicePanel.creditsLabel)}: ${escapeHtml(ln.credits)}</span>` : ''}
                      <div class="cc-voice-bar"><span data-voice-progress></span></div>
                    </div>`
                  )
                  .join('')}
              </div>`
        }
      `;
    } else if (activeCategory === 'connections') {
      const links = char.narrativeLinks.filter((l) => l.editorialStatus === 'published');
      html = `
        <div class="cc-panel-head">
          <p class="cc-eyebrow">${escapeHtml(ui.connectionsPanel.eyebrow)}</p>
          <h2>${escapeHtml(ui.connectionsPanel.heading)}</h2>
        </div>
        <p class="cc-panel-lead">${escapeHtml(ui.connectionsPanel.lead)}</p>
        <div class="cc-connections-list">
          ${links
            .map((lk) => {
              const copy = pickLocale(lk.localized, locale);
              const extAttrs = lk.isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
              return `<a class="cc-connection-card" href="${escapeHtml(lk.url)}"${extAttrs}>
                ${
                  lk.coverSrc
                    ? `<img class="cc-connection-cover" src="${escapeHtml(lk.coverSrc)}" alt="" width="68" height="105" loading="lazy" />`
                    : ''
                }
                <div class="cc-connection-body">
                  <span class="cc-mini-tag">${escapeHtml(copy.eyebrow)}</span>
                  <strong>${escapeHtml(copy.title)}</strong>
                  <p>${escapeHtml(copy.summary)}</p>
                  <div class="cc-connection-footer">
                    <span>${escapeHtml(copy.ctaLabel)} ↗</span>
                    ${copy.meta ? `<em>${escapeHtml(copy.meta)}</em>` : ''}
                  </div>
                </div>
              </a>`;
            })
            .join('')}
        </div>
        <p class="cc-panel-footnote">${escapeHtml(ui.connectionsPanel.externalNote)}</p>
      `;
    }

    panelEl.innerHTML = html;
    if (activeCategory === 'voice') {
      const voiceBox = panelEl.querySelector<HTMLElement>('[data-cc-voice-container]');
      if (voiceBox) {
        voicePlayer.mount(voiceBox, (playingId) => {
          for (const btn of voiceBox.querySelectorAll<HTMLButtonElement>('[data-voice-toggle]')) {
            const isPlaying = btn.dataset.voiceToggle === playingId;
            btn.textContent = isPlaying ? ui.voicePanel.pause : ui.voicePanel.play;
          }
        });
      }
    }
  };

  const activateManifestationStage = (char: CharacterCollectionEntry) => {
    const mAsset = getAsset(char, char.manifestations.primaryAssetId);
    if (mAsset) {
      loadAssetOnStage(char, mAsset.id);
    }
    if (compositor) {
      compositor.configure(char.manifestations.effectLayers, mAsset?.anchors);
      compositor.setPaused(effectsPaused);
      compositor.activate(manifestationIntensity);
    }
    ambientEngine?.setManifestationBoost(manifestationIntensity !== 'dormant');
    if (photoMode) renderPhotoModeBar(char);
  };

  const deactivateManifestationStage = (char: CharacterCollectionEntry) => {
    compositor?.deactivate();
    ambientEngine?.setManifestationBoost(false);
    if (photoMode) renderPhotoModeBar(char);
  };

  const selectCharacter = (index: number, keepCategory = false) => {
    voicePlayer.stop();
    activeCharIndex = index;
    const char = getChar();
    if (!char) {
      compositor?.deactivate();
      if (nameEl) nameEl.textContent = ui.selector.emptyTitle;
      if (roleEl) roleEl.textContent = ui.selector.emptyBody;
      if (codeEl) codeEl.textContent = 'WHITEWAKE';
      if (pillarsEl) pillarsEl.textContent = '';
      if (watermarkEl) watermarkEl.textContent = 'WHITEWAKE';
      if (categoryRailEl) categoryRailEl.innerHTML = '';
      if (mobilePillsEl) mobilePillsEl.innerHTML = '';
      if (panelEl) {
        panelEl.innerHTML = `<div class="cc-empty-state"><h2>${escapeHtml(ui.selector.emptyTitle)}</h2><p>${escapeHtml(ui.selector.emptyBody)}</p></div>`;
      }
      renderCharacterSelector();
      return;
    }

    const lc = pickLocale(char.localizedContent, locale);
    if (nameEl) nameEl.textContent = lc.name;
    if (roleEl) roleEl.textContent = `${lc.speciesLabel} · ${lc.universeLabel}`;
    if (codeEl) codeEl.textContent = char.identity.codeName;
    if (pillarsEl) pillarsEl.textContent = lc.heroQuote;
    if (profileLinkEl) profileLinkEl.href = char.identity.portalProfileUrl[locale] || char.identity.portalProfileUrl['pt-BR'];
    if (watermarkEl) watermarkEl.textContent = lc.name.toUpperCase();

    activeWardrobeId =
      char.wardrobe.find((w) => w.isDefault)?.id ?? char.wardrobe[0]?.id ?? '';
    activePoseAssetId = '';
    activeExpressionId = char.expressions.find((e) => e.editorialStatus === 'published')?.id ?? '';
    manifestationIntensity = 'active';
    effectsPaused = false;
    ambientEngine?.setTheme(char.presentationTheme);
    deactivateManifestationStage(char);

    if (!keepCategory) activeCategory = 'identity';
    renderCategoryNavigation(char);
    renderCharacterSelector();
    updateLightboxSlides(char);

    const hasFull = Boolean(
      char.rendererConfiguration.preferredSpriteAssetId ||
        char.rendererConfiguration.preferredFullBodyAssetId
    );
    if (fullBodyBtn) fullBodyBtn.hidden = !hasFull;

    const initialStage = getPrimaryStageAsset(char);
    if (initialStage) {
      loadAssetOnStage(char, initialStage.id);
    }
    renderPanelContent(char);
    if (photoMode) renderPhotoModeBar(char);
  };

  const switchCategory = (nextCat: CharacterCategoryId) => {
    const char = getChar();
    if (!char) return;
    const prevCat = activeCategory;
    activeCategory = nextCat;
    root.dataset.activeCategory = nextCat;
    prefs.playUiTick();

    if (prevCat === 'manifestation' && nextCat !== 'manifestation') {
      deactivateManifestationStage(char);
    }

    if (nextCat === 'manifestation') {
      warmGroup(char, 'manifestation');
      activateManifestationStage(char);
    } else if (nextCat === 'expressions') {
      warmGroup(char, 'expressions');
      const exprs = char.expressions.filter((e) => e.editorialStatus === 'published');
      const currentExpr = exprs.find((e) => e.id === activeExpressionId) ?? exprs[0];
      if (currentExpr) {
        activeExpressionId = currentExpr.id;
        loadAssetOnStage(char, currentExpr.assetId);
      }
    } else if (nextCat === 'wardrobe') {
      warmGroup(char, 'wardrobe');
      const outfitAsset = getWardrobeSpriteAsset(char);
      if (outfitAsset) loadAssetOnStage(char, outfitAsset.id);
    } else if (prevCat === 'expressions' || prevCat === 'manifestation') {
      // Restore selected wardrobe outfit when leaving Expressions or Manifestation
      const restoreAsset = getWardrobeSpriteAsset(char);
      if (restoreAsset) loadAssetOnStage(char, restoreAsset.id);
    }

    renderCategoryNavigation(char);
    renderPanelContent(char);

    // G04: Start new contextual panel cleanly from the top while keeping active mobile tab reachable
    if (nextCat !== prevCat && panelEl) {
      panelEl.scrollTop = 0;
    }
    const activePill = mobilePillsEl?.querySelector<HTMLElement>('.cc-mobile-pill.is-active');
    if (activePill && typeof activePill.scrollIntoView === 'function') {
      activePill.scrollIntoView({
        behavior: currentPrefs.preset === 'reduced' ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  };

  const setCinematicMode = (enabled: boolean) => {
    cinematic = enabled;
    root.classList.toggle('is-cinematic', enabled);
    root.setAttribute('data-cinematic', String(enabled));
    if (enabled) {
      priorDrawerState =
        root.dataset.mobileDrawer === 'expanded' ? 'expanded' : 'collapsed';
      root.dataset.mobileDrawer = 'collapsed';
    } else {
      photoMode = false;
      photoUiHidden = false;
      root.setAttribute('data-photo-mode', 'false');
      root.setAttribute('data-photo-ui-hidden', 'false');
      if (photoRestoreBtn) photoRestoreBtn.hidden = true;
      root.dataset.mobileDrawer = priorDrawerState;
    }
  };

  const setPhotoMode = (enabled: boolean) => {
    const char = getChar();
    photoMode = enabled;
    root.setAttribute('data-photo-mode', String(enabled));
    if (enabled) {
      setCinematicMode(true);
      photoUiHidden = false;
      root.setAttribute('data-photo-ui-hidden', 'false');
      if (photoRestoreBtn) photoRestoreBtn.hidden = true;
      if (char) {
        warmGroup(char, 'wardrobe');
        renderPhotoModeBar(char);
      }
    } else {
      photoUiHidden = false;
      root.setAttribute('data-photo-ui-hidden', 'false');
      if (photoRestoreBtn) photoRestoreBtn.hidden = true;
      if (char && activeCategory !== 'manifestation' && compositor?.isActive) {
        deactivateManifestationStage(char);
        if (activeCategory === 'expressions') {
          const expr = char.expressions.find((e) => e.id === activeExpressionId) ?? char.expressions[0];
          if (expr) loadAssetOnStage(char, expr.assetId);
        } else {
          const restore = getWardrobeSpriteAsset(char);
          if (restore) loadAssetOnStage(char, restore.id);
        }
      }
      setCinematicMode(false);
    }
  };

  const setPhotoUiHidden = (hide: boolean) => {
    photoUiHidden = hide;
    root.setAttribute('data-photo-ui-hidden', String(hide));
    if (photoRestoreBtn) photoRestoreBtn.hidden = !hide;
  };

  // Delegated UI events
  root.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const catBtn = target.closest<HTMLElement>('[data-cc-category]');
    if (catBtn?.dataset.ccCategory) {
      switchCategory(catBtn.dataset.ccCategory as CharacterCategoryId);
      return;
    }

    const charBtn = target.closest<HTMLElement>('[data-cc-select-char]');
    if (charBtn?.dataset.ccSelectChar !== undefined) {
      const idx = Number(charBtn.dataset.ccSelectChar);
      if (Number.isInteger(idx) && idx !== activeCharIndex) {
        prefs.playUiTick();
        selectCharacter(idx);
      }
      return;
    }

    const focusBtn = target.closest<HTMLElement>('[data-cc-focus-id]');
    if (focusBtn?.dataset.ccFocusId) {
      const char = getChar();
      const fp = char?.appearance.focusPoints.find((f) => f.id === focusBtn.dataset.ccFocusId);
      if (char && fp) {
        prefs.playUiTick();
        for (const el of root.querySelectorAll('.cc-focus-card')) {
          el.classList.toggle('is-active', el === focusBtn);
        }
        const snap = renderer.getSnapshot();
        if (snap.currentAssetId !== char.manifestations.primaryAssetId && compositor?.isActive) {
          deactivateManifestationStage(char);
        }
        if (fp.assetId !== char.manifestations.primaryAssetId) {
          deactivateManifestationStage(char);
        }
        if (snap.currentAssetId !== fp.assetId) {
          loadAssetOnStage(char, fp.assetId);
        }
        window.setTimeout(() => {
          renderer.setFraming({
            zoom: fp.recommendedZoom,
            focusXPercent: fp.focusXPercent,
            focusYPercent: fp.focusYPercent,
          });
        }, 70);
      }
      return;
    }

    const outfitBtn = target.closest<HTMLElement>('[data-cc-outfit-id]');
    if (outfitBtn?.dataset.ccOutfitId) {
      const char = getChar();
      const outfit = char?.wardrobe.find((w) => w.id === outfitBtn.dataset.ccOutfitId);
      if (char && outfit) {
        prefs.playUiTick();
        activeWardrobeId = outfit.id;
        activePoseAssetId = outfit.primaryAssetId;
        deactivateManifestationStage(char);
        loadAssetOnStage(char, outfit.primaryAssetId);
        renderPanelContent(char);
      }
      return;
    }

    const photoOutfitBtn = target.closest<HTMLElement>('[data-cc-photo-outfit]');
    if (photoOutfitBtn?.dataset.ccPhotoOutfit) {
      const char = getChar();
      const outfit = char?.wardrobe.find((w) => w.id === photoOutfitBtn.dataset.ccPhotoOutfit);
      if (char && outfit) {
        prefs.playUiTick();
        activeWardrobeId = outfit.id;
        activePoseAssetId = outfit.primaryAssetId;
        deactivateManifestationStage(char);
        loadAssetOnStage(char, outfit.primaryAssetId);
        renderPhotoModeBar(char);
      }
      return;
    }

    const poseBtn = target.closest<HTMLElement>('[data-cc-pose-asset]');
    if (poseBtn?.dataset.ccPoseAsset) {
      const char = getChar();
      if (char) {
        prefs.playUiTick();
        activePoseAssetId = poseBtn.dataset.ccPoseAsset;
        if (activePoseAssetId !== char.manifestations.primaryAssetId) {
          deactivateManifestationStage(char);
        }
        loadAssetOnStage(char, activePoseAssetId);
        renderPanelContent(char);
      }
      return;
    }

    const exprBtn = target.closest<HTMLElement>('[data-cc-expr-id]');
    if (exprBtn?.dataset.ccExprId && exprBtn.dataset.ccExprAsset) {
      const char = getChar();
      if (char) {
        prefs.playUiTick();
        activeExpressionId = exprBtn.dataset.ccExprId;
        deactivateManifestationStage(char);
        loadAssetOnStage(char, exprBtn.dataset.ccExprAsset);
        renderPanelContent(char);
      }
      return;
    }

    if (target.closest('[data-cc-return-character]')) {
      const char = getChar();
      if (char) {
        prefs.playUiTick();
        deactivateManifestationStage(char);
        if (activeCategory === 'expressions') {
          switchCategory('identity');
        } else {
          const restoreAsset = getWardrobeSpriteAsset(char);
          if (restoreAsset) loadAssetOnStage(char, restoreAsset.id);
        }
      }
      return;
    }

    const stageAssetBtn = target.closest<HTMLElement>('[data-cc-stage-asset]');
    if (stageAssetBtn?.dataset.ccStageAsset) {
      const char = getChar();
      if (char) {
        prefs.playUiTick();
        const assetId = stageAssetBtn.dataset.ccStageAsset;
        if (assetId === char.manifestations.primaryAssetId && activeCategory === 'manifestation') {
          activateManifestationStage(char);
        } else {
          if (assetId !== char.manifestations.primaryAssetId) {
            compositor?.deactivate();
          }
          loadAssetOnStage(char, assetId);
        }
      }
      return;
    }

    const intensityBtn = target.closest<HTMLElement>('[data-cc-intensity]');
    if (intensityBtn?.dataset.ccIntensity) {
      const char = getChar();
      manifestationIntensity = intensityBtn.dataset.ccIntensity as ManifestationIntensity;
      prefs.playUiTick();
      if (char) {
        if (renderer.getSnapshot().currentAssetId !== char.manifestations.primaryAssetId) {
          activateManifestationStage(char);
        } else {
          compositor?.setIntensity(manifestationIntensity);
          ambientEngine?.setManifestationBoost(manifestationIntensity !== 'dormant');
        }
        renderPanelContent(char);
        if (photoMode) renderPhotoModeBar(char);
      }
      return;
    }

    if (target.closest('[data-cc-toggle-smoke-pause]') || target.closest('[data-cc-photo-pause]')) {
      effectsPaused = !effectsPaused;
      compositor?.setPaused(effectsPaused);
      if (effectsPaused) {
        ambientEngine?.suspend();
      } else {
        ambientEngine?.resume();
      }
      const char = getChar();
      if (char) {
        if (activeCategory === 'manifestation') renderPanelContent(char);
        if (photoMode) renderPhotoModeBar(char);
      }
      return;
    }

    if (target.closest('[data-cc-photo-smoke-cycle]')) {
      const char = getChar();
      if (char) {
        prefs.playUiTick();
        if (!compositor?.isActive) {
          manifestationIntensity = 'active';
          activateManifestationStage(char);
        } else if (manifestationIntensity === 'active') {
          manifestationIntensity = 'intensified';
          compositor.setIntensity('intensified');
          ambientEngine?.setManifestationBoost(true);
        } else if (manifestationIntensity === 'intensified') {
          manifestationIntensity = 'dormant';
          compositor.setIntensity('dormant');
          ambientEngine?.setManifestationBoost(false);
        } else {
          deactivateManifestationStage(char);
          const restore = getWardrobeSpriteAsset(char);
          if (restore) loadAssetOnStage(char, restore.id);
        }
        renderPhotoModeBar(char);
      }
      return;
    }

    const lbBtn = target.closest<HTMLElement>('[data-cc-open-lightbox]');
    if (lbBtn?.dataset.ccOpenLightbox) {
      lightbox.openAtId(lbBtn.dataset.ccOpenLightbox, lbBtn);
      return;
    }

    const filterBtn = target.closest<HTMLElement>('[data-cc-archive-filter]');
    if (filterBtn?.dataset.ccArchiveFilter) {
      const char = getChar();
      if (char) {
        prefs.playUiTick();
        archiveFilter = filterBtn.dataset.ccArchiveFilter as ArchiveFilterCategory;
        renderPanelContent(char);
      }
      return;
    }

    const voiceBtn = target.closest<HTMLElement>('[data-voice-toggle]');
    if (voiceBtn?.dataset.voiceToggle) {
      const char = getChar();
      const line = char?.voiceArchive.find((v) => v.id === voiceBtn.dataset.voiceToggle);
      if (line) voicePlayer.toggleLine(line);
      return;
    }

    if (target.closest('[data-cc-preset-portrait]')) {
      renderer.setFraming({ zoom: 1.9, focusXPercent: 50, focusYPercent: 22 });
      return;
    }
    if (target.closest('[data-cc-preset-upper]')) {
      renderer.setFraming({ zoom: 1.48, focusXPercent: 50, focusYPercent: 30 });
      return;
    }
    if (target.closest('[data-cc-preset-fullbody]')) {
      const char = getChar();
      const snap = renderer.getSnapshot();
      const activeAsset = char ? getAsset(char, snap.currentAssetId) : undefined;
      if (activeAsset?.displayMode === 'transparent-sprite') {
        renderer.resetFraming();
      } else if (char) {
        const sprite = getWardrobeSpriteAsset(char);
        if (sprite) loadAssetOnStage(char, sprite.id);
      }
      return;
    }
    if (target.closest('[data-cc-zoom-in]')) {
      renderer.setFraming({ zoom: renderer.getSnapshot().zoom + 0.25 });
      return;
    }
    if (target.closest('[data-cc-zoom-out]')) {
      renderer.setFraming({ zoom: renderer.getSnapshot().zoom - 0.25 });
      return;
    }
    if (target.closest('[data-cc-reset-framing]')) {
      renderer.resetFraming();
      return;
    }
    if (target.closest('[data-cc-stage-lightbox]')) {
      const snap = renderer.getSnapshot();
      lightbox.openAtId(snap.currentAssetId, target);
      return;
    }
    if (target.closest('[data-cc-retry]')) {
      renderer.retryCurrent();
      return;
    }
    if (target.closest('[data-cc-cinematic-toggle]')) {
      setCinematicMode(!cinematic);
      return;
    }
    if (target.closest('[data-cc-cinematic-exit]')) {
      setCinematicMode(false);
      return;
    }
    if (target.closest('[data-cc-photo-toggle]')) {
      setPhotoMode(!photoMode);
      return;
    }
    if (target.closest('[data-cc-photo-exit]')) {
      setPhotoMode(false);
      return;
    }
    if (target.closest('[data-cc-photo-hide-ui]')) {
      setPhotoUiHidden(true);
      return;
    }
    if (target.closest('[data-cc-photo-restore]')) {
      setPhotoUiHidden(false);
      return;
    }
    if (target.closest('[data-cc-browser-fullscreen]')) {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      } else {
        void root.requestFullscreen?.().catch(() => {});
      }
      return;
    }
    if (target.closest('[data-cc-mobile-drawer-toggle]')) {
      const toggleBtn = target.closest<HTMLButtonElement>('[data-cc-mobile-drawer-toggle]');
      const expanded = root.dataset.mobileDrawer !== 'expanded';
      root.dataset.mobileDrawer = expanded ? 'expanded' : 'collapsed';
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', String(expanded));
        toggleBtn.setAttribute(
          'aria-label',
          expanded ? ui.mobile.collapseDrawer : ui.mobile.expandDrawer
        );
      }
      return;
    }
    if (target.closest('[data-cc-open-settings]')) {
      if (settingsDialog) {
        syncSettingsDialog(prefs.get());
        if (typeof settingsDialog.showModal === 'function') settingsDialog.showModal();
        else settingsDialog.setAttribute('open', '');
      }
    }
  });

  // Experience Settings binding
  const syncSettingsDialog = (p: ReturnType<PreferencesManager['get']>) => {
    if (!settingsDialog) return;
    for (const btn of settingsDialog.querySelectorAll<HTMLElement>('[data-cc-preset-btn]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.ccPresetBtn === p.preset));
      btn.classList.toggle('is-active', btn.dataset.ccPresetBtn === p.preset);
    }
    const partEl = settingsDialog.querySelector<HTMLInputElement>('[data-cc-toggle-particles]');
    const paraEl = settingsDialog.querySelector<HTMLInputElement>('[data-cc-toggle-parallax]');
    const sndEl = settingsDialog.querySelector<HTMLInputElement>('[data-cc-toggle-sound]');
    if (partEl) partEl.checked = p.particles;
    if (paraEl) paraEl.checked = p.parallax;
    if (sndEl) sndEl.checked = p.uiSound;
  };

  if (settingsDialog) {
    settingsDialog.addEventListener('click', (e) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (t === settingsDialog || t.closest('[data-cc-close-settings]')) {
        if (typeof settingsDialog.close === 'function') settingsDialog.close();
        else settingsDialog.removeAttribute('open');
        return;
      }
      const presetBtn = t.closest<HTMLElement>('[data-cc-preset-btn]');
      if (presetBtn?.dataset.ccPresetBtn) {
        prefs.applyPreset(presetBtn.dataset.ccPresetBtn as ExperiencePreset);
      }
    });

    settingsDialog.addEventListener('change', (e) => {
      const input = e.target as HTMLInputElement | null;
      if (!input) return;
      if (input.hasAttribute('data-cc-toggle-particles')) {
        prefs.update({ particles: input.checked });
      } else if (input.hasAttribute('data-cc-toggle-parallax')) {
        prefs.update({ parallax: input.checked });
      } else if (input.hasAttribute('data-cc-toggle-sound')) {
        prefs.update({ uiSound: input.checked });
      }
    });
  }

  prefs.subscribe((nextPrefs) => {
    ambientEngine?.setSettings(nextPrefs.preset, nextPrefs.particles);
    compositor?.setMotionSettings(nextPrefs.preset, nextPrefs.particles);
    renderer.setMotionProfile(nextPrefs.preset);
    syncSettingsDialog(nextPrefs);
  });

  // Subtle pointer depth parallax throttled to 1 RAF frame
  let parallaxRaf = 0;
  let pxTarget = 0;
  let pyTarget = 0;
  window.addEventListener(
    'pointermove',
    (e) => {
      const p = prefs.get();
      if (!p.parallax || p.preset === 'reduced') return;
      pxTarget = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 14;
      pyTarget = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 10;
      if (!parallaxRaf) {
        parallaxRaf = window.requestAnimationFrame(() => {
          root.style.setProperty('--cc-px', `${pxTarget.toFixed(1)}px`);
          root.style.setProperty('--cc-py', `${pyTarget.toFixed(1)}px`);
          parallaxRaf = 0;
        });
      }
    },
    { passive: true }
  );

  // Global keyboard shortcuts & ARIA keyboard navigation
  categoryRailEl?.addEventListener('keydown', (e) => {
    const btns = Array.from(categoryRailEl.querySelectorAll<HTMLButtonElement>('[data-cc-category]'));
    const curIdx = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (curIdx < 0 || btns.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = btns[(curIdx + 1) % btns.length];
      next.focus();
      next.click();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = btns[(curIdx - 1 + btns.length) % btns.length];
      prev.focus();
      prev.click();
    } else if (e.key === 'Home') {
      e.preventDefault();
      btns[0].focus();
      btns[0].click();
    } else if (e.key === 'End') {
      e.preventDefault();
      btns[btns.length - 1].focus();
      btns[btns.length - 1].click();
    }
  });

  window.addEventListener('keydown', (e) => {
    const lbOpen = Boolean(document.querySelector('[data-cc-lightbox][open]'));
    const stOpen = Boolean(settingsDialog?.open);
    if (lbOpen || stOpen) return;

    if (e.key === 'Escape') {
      if (photoUiHidden) {
        e.preventDefault();
        setPhotoUiHidden(false);
        return;
      }
      if (photoMode) {
        e.preventDefault();
        setPhotoMode(false);
        return;
      }
      if (cinematic) {
        e.preventDefault();
        setCinematicMode(false);
        return;
      }
    }

    const activeEl = document.activeElement as HTMLElement | null;
    if (activeEl?.closest('input, textarea, select')) return;

    if (e.key === 'h' || e.key === 'H') {
      if (photoMode) {
        e.preventDefault();
        setPhotoUiHidden(!photoUiHidden);
      }
    } else if (e.key === 'c' || e.key === 'C') {
      e.preventDefault();
      setCinematicMode(!cinematic);
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      renderer.resetFraming();
    } else if (e.key === '+' || e.key === '=') {
      renderer.setFraming({ zoom: renderer.getSnapshot().zoom + 0.25 });
    } else if (e.key === '-' || e.key === '_') {
      renderer.setFraming({ zoom: renderer.getSnapshot().zoom - 0.25 });
    }
  });

  // Opportunistic warm-up on pointer hover/focus of category tabs & Photo Mode button
  const handleWarmIntent = (e: Event) => {
    const t = e.target as HTMLElement | null;
    if (!t) return;
    const char = getChar();
    if (!char) return;
    const cat = t.closest<HTMLElement>('[data-cc-category]')?.dataset.ccCategory;
    if (cat === 'wardrobe' || cat === 'expressions' || cat === 'manifestation') {
      warmGroup(char, cat);
    } else if (t.closest('[data-cc-photo-toggle]')) {
      warmGroup(char, 'wardrobe');
    }
  };
  root.addEventListener('pointerenter', handleWarmIntent, true);
  root.addEventListener('focusin', handleWarmIntent);

  // Single tap on stage restores controls when HUD is hidden in Photo Mode
  if (stageViewport) {
    let tapStartX = 0;
    let tapStartY = 0;
    stageViewport.addEventListener('pointerdown', (e) => {
      tapStartX = e.clientX;
      tapStartY = e.clientY;
    });
    stageViewport.addEventListener('pointerup', (e) => {
      if (!photoMode || !photoUiHidden) return;
      if ((e.target as HTMLElement)?.closest('button, a')) return;
      if (Math.hypot(e.clientX - tapStartX, e.clientY - tapStartY) <= 6) {
        setPhotoUiHidden(false);
      }
    });
  }

  // Render initial state cleanly
  if (characters.length === 0) {
    selectCharacter(-1);
  } else {
    const startIdx = Math.max(0, Math.min(characters.length - 1, activeCharIndex));
    if (startIdx !== 0) {
      selectCharacter(startIdx);
    } else {
      renderCategoryNavigation(characters[0]);
      renderCharacterSelector();
      updateLightboxSlides(characters[0]);
      renderPanelContent(characters[0]);
    }
  }

  // Read-only inspection API for Playwright quality, suspension & anchor regression tests
  (window as unknown as Record<string, unknown>).__WW_CC_DEBUG__ = {
    getMetrics: () => ({
      characterCount: characters.length,
      activeCharacterId: getChar()?.id ?? null,
      activeCategory,
      activeWardrobeId,
      activeExpressionId,
      cinematic,
      photoMode,
      photoUiHidden,
      debugMode,
      preferences: prefs.get(),
      renderer: renderer.getSnapshot(),
      ambient: ambientEngine?.getMetrics() ?? null,
      manifestation: compositor?.getMetrics() ?? null,
    }),
    selectCharacterByIndex: (idx: number) => selectCharacter(idx),
  };
}
