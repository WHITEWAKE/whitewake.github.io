export interface LightboxSlide {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  tag: string;
  width: number;
  height: number;
}

/**
 * CC-09 Lightbox dialog controller with keyboard prev/next, focus restoration,
 * aspect-ratio preservation, and Esc dismissal.
 */
export class LightboxController {
  private dialog: HTMLDialogElement | null;
  private imgEl: HTMLImageElement | null;
  private titleEl: HTMLElement | null;
  private captionEl: HTMLElement | null;
  private counterEl: HTMLElement | null;
  private metaEl: HTMLElement | null;
  private slides: LightboxSlide[] = [];
  private index = 0;
  private zoomed = false;
  private triggerEl: HTMLElement | null = null;

  constructor(dialog: HTMLDialogElement | null) {
    this.dialog = dialog;
    this.imgEl = dialog?.querySelector<HTMLImageElement>('[data-cc-lightbox-img]') ?? null;
    this.titleEl = dialog?.querySelector<HTMLElement>('[data-cc-lightbox-title]') ?? null;
    this.captionEl = dialog?.querySelector<HTMLElement>('[data-cc-lightbox-caption]') ?? null;
    this.counterEl = dialog?.querySelector<HTMLElement>('[data-cc-lightbox-counter]') ?? null;
    this.metaEl = dialog?.querySelector<HTMLElement>('[data-cc-lightbox-meta]') ?? null;

    if (!dialog) return;

    dialog.querySelector('[data-cc-lightbox-close]')?.addEventListener('click', () => this.close());
    dialog.querySelector('[data-cc-lightbox-prev]')?.addEventListener('click', () => this.step(-1));
    dialog.querySelector('[data-cc-lightbox-next]')?.addEventListener('click', () => this.step(1));
    dialog.querySelector('[data-cc-lightbox-zoom]')?.addEventListener('click', () => this.toggleZoom());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) this.close();
    });
    dialog.addEventListener('close', () => {
      this.zoomed = false;
      this.imgEl?.classList.remove('is-zoomed');
      this.triggerEl?.focus?.();
    });
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.step(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.step(1);
      }
    });
  }

  public setSlides(slides: LightboxSlide[]): void {
    this.slides = slides;
  }

  public openAtId(id: string, trigger?: HTMLElement | null): void {
    if (!this.dialog || this.slides.length === 0) return;
    const found = this.slides.findIndex((s) => s.id === id);
    this.index = found >= 0 ? found : 0;
    this.triggerEl = trigger ?? null;
    this.zoomed = false;
    this.render();
    if (!this.dialog.open) {
      if (typeof this.dialog.showModal === 'function') {
        this.dialog.showModal();
      } else {
        this.dialog.setAttribute('open', '');
      }
    }
  }

  public close(): void {
    if (!this.dialog) return;
    if (this.dialog.open && typeof this.dialog.close === 'function') {
      this.dialog.close();
    } else {
      this.dialog.removeAttribute('open');
    }
  }

  public step(delta: number): void {
    if (this.slides.length === 0) return;
    this.index = (this.index + delta + this.slides.length) % this.slides.length;
    this.zoomed = false;
    this.render();
  }

  public toggleZoom(): void {
    this.zoomed = !this.zoomed;
    this.imgEl?.classList.toggle('is-zoomed', this.zoomed);
  }

  private render(): void {
    const slide = this.slides[this.index];
    if (!slide || !this.imgEl) return;
    this.imgEl.classList.toggle('is-zoomed', this.zoomed);
    this.imgEl.src = slide.src;
    this.imgEl.alt = slide.alt;
    this.imgEl.width = slide.width;
    this.imgEl.height = slide.height;
    if (this.titleEl) this.titleEl.textContent = slide.title;
    if (this.captionEl) this.captionEl.textContent = `${slide.tag} — ${slide.caption}`;
    if (this.counterEl) this.counterEl.textContent = `${this.index + 1} / ${this.slides.length}`;
    if (this.metaEl) this.metaEl.textContent = `${slide.width} × ${slide.height} px`;
  }
}

