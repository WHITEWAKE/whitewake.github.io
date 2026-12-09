import { initLocalization } from './localization';
import { initNavigation } from './navigation';
import { initPreferences } from './preferences';
import { initAmbientExperience } from '../experience/ambient';
import { initBootSequence } from '../experience/boot-sequence';
import { initScrollReveal } from '../experience/scroll-reveal';

export function bootstrapPortal(): void {
  if (document.documentElement.dataset.wwBootstrapped === 'true') return;
  document.documentElement.dataset.wwBootstrapped = 'true';

  initPreferences();
  initBootSequence();
  initNavigation();
  initLocalization();
  initScrollReveal();
  initAmbientExperience();
}

bootstrapPortal();

