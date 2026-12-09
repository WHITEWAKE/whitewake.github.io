import type { Cue, Voice } from './track';

type AudioGraph = {
  context: AudioContext;
  analyser: AnalyserNode;
  gain: GainNode;
};

export class AudioMeter {
  private context?: AudioContext;
  private graph?: AudioGraph;
  private unavailable = false;
  private volume = 0.85;
  private muted = false;

  constructor(private readonly audio: HTMLAudioElement) {
    this.setVolume(this.volume, this.muted);
  }

  get signal(): AudioGraph | undefined {
    return this.graph?.context.state === 'running' ? this.graph : undefined;
  }

  activate(): void {
    if (this.unavailable) return;
    const AudioContextClass =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      const context = (this.context ??= new AudioContextClass());
      if (context.state === 'running') {
        this.attach(context);
      } else {
        void context
          .resume()
          .then(() => this.attach(context))
          .catch(() => {
            // Audio gesture can be retried cleanly.
          });
      }
    } catch {
      this.unavailable = true;
    }
  }

  private attach(context: AudioContext): void {
    if (this.graph || this.unavailable || context.state !== 'running') return;
    let source: MediaElementAudioSourceNode | undefined;
    try {
      const analyser = context.createAnalyser();
      const gain = context.createGain();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.58;
      analyser.minDecibels = -92;
      analyser.maxDecibels = -18;
      analyser.connect(gain);
      gain.connect(context.destination);
      source = context.createMediaElementSource(this.audio);
      source.connect(analyser);
      this.graph = { context, analyser, gain };
      this.setVolume(this.volume, this.muted);
    } catch {
      source?.disconnect();
      source?.connect(context.destination);
      this.unavailable = true;
    }
  }

  setVolume(volume: number, muted: boolean): void {
    this.volume = volume;
    this.muted = muted;
    if (this.graph) {
      this.audio.volume = 1;
      this.audio.muted = false;
      const { gain, context } = this.graph;
      gain.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, 0.018);
    } else {
      this.audio.volume = volume;
      this.audio.muted = muted;
    }
  }
}

export class AudioTowers {
  private readonly paint: CanvasRenderingContext2D | null;
  private width = 0;
  private height = 0;
  private frame = 0;
  private lastFrame = 0;
  private frequency = new Uint8Array(2048);
  private waveform = new Uint8Array(4096);
  private bands: Array<[number, number]> = [];
  private heights = new Float32Array(0);
  private spectrumRate = 0;
  private energy = 0;
  private transient = 0;
  private cues: Cue[] = [];
  private voiceMode: Voice | undefined;
  private choirActive = false;
  private smokeGradient?: CanvasGradient;
  private belliniGradient?: CanvasGradient;
  private bothGradient?: CanvasGradient;
  private wisps: Array<{ x: number; y: number; r: number; drift: number; side: number }> = [];
  private visible = true;
  private enabled = true;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly audio: HTMLAudioElement,
    private readonly meter: AudioMeter
  ) {
    this.paint = canvas.getContext('2d');
    if (!this.paint) return;
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(() => this.resize()).observe(canvas);
    } else {
      window.addEventListener('resize', () => this.resize());
    }
    this.resize();
  }

  setState(enabled: boolean, visible: boolean): void {
    const motionStopped = this.enabled && !enabled;
    this.enabled = enabled;
    this.visible = visible;
    this.update();
    if (motionStopped) this.draw(false);
  }

  setCues(cues: Cue[]): void {
    this.cues = cues;
  }

  setVoiceContext(voice: Voice | undefined, choir: boolean): void {
    this.voiceMode = voice;
    this.choirActive = choir;
  }

  update(): void {
    if (!this.paint) return;
    const shouldRun = this.enabled && this.visible && !this.audio.paused && !this.audio.ended;
    if (shouldRun && !this.frame) {
      this.lastFrame = 0;
      this.frame = requestAnimationFrame(this.render);
    } else if (!shouldRun && this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }

  private resize(): void {
    const paint = this.paint;
    if (!paint) return;
    const { width, height } = this.canvas.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * scale);
    this.canvas.height = Math.round(height * scale);
    paint.setTransform(scale, 0, 0, scale, 0, 0);

    const gSmoke = paint.createLinearGradient(0, height * 0.22, 0, height * 0.92);
    gSmoke.addColorStop(0, '#ffffffde');
    gSmoke.addColorStop(0.38, '#dcd8e8ae');
    gSmoke.addColorStop(0.72, '#8b839d66');
    gSmoke.addColorStop(1, '#1d1b2600');
    this.smokeGradient = gSmoke;

    const gBellini = paint.createLinearGradient(0, height * 0.22, 0, height * 0.92);
    gBellini.addColorStop(0, '#f3d1ffce');
    gBellini.addColorStop(0.36, '#a567c9aa');
    gBellini.addColorStop(0.7, '#4f226d72');
    gBellini.addColorStop(1, '#14081e00');
    this.belliniGradient = gBellini;

    const gBoth = paint.createLinearGradient(0, height * 0.24, width, height * 0.9);
    gBoth.addColorStop(0, '#f2eef8cc');
    gBoth.addColorStop(0.45, '#d5c6e4aa');
    gBoth.addColorStop(0.55, '#bfa06aa8');
    gBoth.addColorStop(1, '#7a45a8b8');
    this.bothGradient = gBoth;

    const count = Math.max(64, Math.min(128, Math.floor(width / 10)));
    this.heights = new Float32Array(count);
    this.wisps = Array.from({ length: 18 }, (_, i) => ({
      x: ((i + 0.5) / 18) * width,
      y: height * (0.35 + (i % 5) * 0.11),
      r: 18 + (i % 4) * 14,
      drift: (i % 2 === 0 ? 1 : -1) * (0.25 + (i % 3) * 0.12),
      side: i % 2,
    }));
    this.spectrumRate = 0;
    this.draw(false);
  }

  private assignBands(sampleRate: number, fftSize: number): void {
    this.spectrumRate = sampleRate;
    const high = Math.min(14000, sampleRate / 2);
    const limit = fftSize / 2 - 1;
    const firstFrequency = 35;
    this.bands = Array.from(this.heights, (_, index): [number, number] => {
      const lower = firstFrequency * (high / firstFrequency) ** (index / this.heights.length);
      const upper = firstFrequency * (high / firstFrequency) ** ((index + 1) / this.heights.length);
      return [
        Math.max(1, Math.floor((lower * fftSize) / sampleRate)),
        Math.min(limit, Math.ceil((upper * fftSize) / sampleRate)),
      ];
    });
  }

  private readSignal(graph: AudioGraph): void {
    const { analyser, context } = graph;
    if (this.spectrumRate !== context.sampleRate) this.assignBands(context.sampleRate, analyser.fftSize);
    analyser.getByteFrequencyData(this.frequency);
    analyser.getByteTimeDomainData(this.waveform);
    let square = 0;
    for (let index = 0; index < this.waveform.length; index += 16) {
      const sample = (this.waveform[index] - 128) / 128;
      square += sample * sample;
    }
    const rms = Math.sqrt(square / (this.waveform.length / 16));
    this.transient = Math.max(this.transient * 0.87, (rms - this.energy) * 4);
    this.energy += (rms - this.energy) * 0.14;
    this.bands.forEach(([low, high], index) => {
      let sum = 0;
      for (let bin = low; bin <= high; bin += 1) sum += this.frequency[bin] ** 2;
      const magnitude = Math.sqrt(sum / (high - low + 1)) / 255;
      const level = magnitude ** 1.4;
      this.heights[index] += (level - this.heights[index]) * (level > this.heights[index] ? 0.5 : 0.17);
    });
  }

  private cueEnergy(time: number): number {
    let energy = 0;
    for (const cue of this.cues) {
      if (cue.time > time) break;
      const age = time - cue.time;
      if (age < 0.6) energy = Math.max(energy, cue.strength * (1 - age / 0.6) ** 2);
    }
    return energy;
  }

  private activeGradient(): CanvasGradient | undefined {
    if (this.voiceMode === 'BELLINI' || this.voiceMode === 'BELLINI_AND_CHOIR') {
      return this.belliniGradient;
    }
    if (this.voiceMode === 'BOTH') {
      return this.bothGradient;
    }
    return this.smokeGradient;
  }

  private draw(active: boolean): void {
    const paint = this.paint;
    const gradient = this.activeGradient();
    if (!paint || !gradient) return;
    const { width, height } = this;
    paint.clearRect(0, 0, width, height);

    const isPause = this.voiceMode === 'INSTRUMENTAL';
    const spacing = width / this.heights.length;
    const baseline = height * 0.82;
    const gate = active ? Math.min(1, this.energy * 2.9 + this.transient) : 0;
    const accent = active ? this.cueEnergy(this.audio.currentTime) * 0.15 : 0;
    const scaleFactor = isPause ? 0.55 : this.choirActive ? 1.12 : 1.0;

    // Audio-energy-driven smoke puffs (zero random generators)
    if (active && gate > 0.02) {
      for (let wIdx = 0; wIdx < this.wisps.length; wIdx += 1) {
        const w = this.wisps[wIdx];
        const bandVal = this.heights[Math.min(this.heights.length - 1, wIdx * 3)] || 0;
        const speed = w.drift * (0.4 + gate * 2.2);
        w.x = (w.x + speed + width) % width;
        const radius = w.r * (0.75 + bandVal * 1.45);
        const alpha = Math.min(0.16, (0.02 + bandVal * 0.16) * (isPause ? 0.4 : 1));
        const isDark =
          this.voiceMode === 'BELLINI' ||
          this.voiceMode === 'BELLINI_AND_CHOIR' ||
          (this.voiceMode === 'BOTH' && w.side === 1);
        paint.fillStyle = isDark
          ? `rgba(116, 68, 160, ${alpha})`
          : `rgba(236, 232, 245, ${alpha * 0.85})`;
        paint.beginPath();
        paint.arc(w.x, w.y - bandVal * 26, radius, 0, Math.PI * 2);
        paint.fill();
      }
    }

    paint.fillStyle = gradient;
    for (let index = 0; index < this.heights.length; index += 1) {
      const outline = 0.14 + 0.1 * Math.sin(index * 0.31) ** 2 + 0.06 * Math.cos(index * 1.79);
      const magnitude = active ? this.heights[index] * scaleFactor : 0;
      const towerHeight = Math.min(
        height * 0.68,
        height * (outline * 0.56 + magnitude * (0.34 + gate * 0.16 + accent))
      );
      const barWidth = spacing * 0.54;
      const x = (index + 0.23) * spacing;
      paint.globalAlpha = 0.14 + Math.min(0.8, magnitude * 0.78);
      paint.fillRect(x, baseline - towerHeight, barWidth, towerHeight);
      paint.globalAlpha *= 0.22;
      paint.fillRect(x, baseline + 1, barWidth, towerHeight * 0.28);
    }

    if (active) {
      paint.beginPath();
      paint.strokeStyle =
        this.voiceMode === 'BELLINI' || this.voiceMode === 'BELLINI_AND_CHOIR'
          ? '#e4b8ff'
          : this.voiceMode === 'BOTH'
            ? '#f0d8a8'
            : '#edeaf6';
      paint.globalAlpha = Math.min(0.42, gate * 0.52);
      paint.lineWidth = this.choirActive ? 1.5 : 1.1;
      const step = Math.floor(this.waveform.length / this.heights.length);
      for (let index = 0; index < this.heights.length; index += 1) {
        const x = index * spacing;
        const y = baseline - ((this.waveform[index * step] - 128) / 128) * height * 0.095 * scaleFactor;
        if (index === 0) paint.moveTo(x, y);
        else paint.lineTo(x, y);
      }
      paint.stroke();
    }
    paint.globalAlpha = 1;
  }

  private render = (now: number): void => {
    this.frame = requestAnimationFrame(this.render);
    if (now - this.lastFrame < 28) return;
    this.lastFrame = now;
    const graph = this.meter.signal;
    if (graph) this.readSignal(graph);
    this.draw(Boolean(graph));
  };
}
