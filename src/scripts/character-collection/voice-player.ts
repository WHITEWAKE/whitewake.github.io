import type { CharacterVoiceLine } from '../../lib/character-collection/contracts/character';

/**
 * CC-10 Voice Archive audio player controller.
 * Remains completely unrendered when a character has 0 published voice lines;
 * activated seamlessly for characters or fixtures providing audio tracks.
 */
export class VoiceArchiveController {
  private audio: HTMLAudioElement | null = null;
  private activeLineId: string | null = null;
  private container: HTMLElement | null = null;
  private onStateChange?: (playingId: string | null, progressPct: number) => void;

  public mount(
    container: HTMLElement,
    onStateChange?: (playingId: string | null, progressPct: number) => void
  ): void {
    this.container = container;
    this.onStateChange = onStateChange;
  }

  public toggleLine(line: CharacterVoiceLine): void {
    if (this.audio && this.activeLineId === line.id) {
      if (this.audio.paused) {
        void this.audio.play().catch(() => {});
      } else {
        this.audio.pause();
      }
      return;
    }

    this.stop();
    const audio = new Audio(line.audioSrc);
    this.audio = audio;
    this.activeLineId = line.id;

    audio.addEventListener('timeupdate', () => {
      const pct = audio.duration > 0 ? (audio.currentTime / audio.duration) * 100 : 0;
      this.syncDom(pct, !audio.paused);
      this.onStateChange?.(audio.paused ? null : this.activeLineId, pct);
    });
    audio.addEventListener('play', () => {
      this.syncDom(0, true);
      this.onStateChange?.(this.activeLineId, 0);
    });
    audio.addEventListener('pause', () => {
      this.syncDom(audio.duration > 0 ? (audio.currentTime / audio.duration) * 100 : 0, false);
      this.onStateChange?.(null, 0);
    });
    audio.addEventListener('ended', () => {
      this.stop();
    });

    void audio.play().catch(() => {
      this.syncDom(0, false);
    });
  }

  public stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      this.audio = null;
    }
    this.activeLineId = null;
    this.syncDom(0, false);
    this.onStateChange?.(null, 0);
  }

  public destroy(): void {
    this.stop();
    this.container = null;
  }

  private syncDom(progressPct: number, playing: boolean): void {
    if (!this.container) return;
    const rows = this.container.querySelectorAll<HTMLElement>('[data-voice-line]');
    for (const row of rows) {
      const id = row.dataset.voiceLine || '';
      const isCurrent = id === this.activeLineId;
      row.dataset.playing = String(isCurrent && playing);
      const btn = row.querySelector<HTMLButtonElement>('[data-voice-toggle]');
      if (btn) btn.setAttribute('aria-pressed', String(isCurrent && playing));
      const bar = row.querySelector<HTMLElement>('[data-voice-progress]');
      if (bar) {
        bar.style.width = isCurrent ? `${Math.min(100, Math.max(0, progressPct)).toFixed(1)}%` : '0%';
      }
    }
  }
}

