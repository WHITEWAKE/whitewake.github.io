import { AudioMeter, AudioTowers } from './analyser';
import { currentLineIndices, localAsset, parseTrack, voices } from './track';
import type { Lyric, TimedText, Track, TranscriptEntry } from './track';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing listening room element: ${id}`);
  return element as T;
}

const room = byId('music-experience');
const audio = byId<HTMLAudioElement>('track-audio');
const seek = byId<HTMLInputElement>('seek');
const volume = byId<HTMLInputElement>('volume');
const elapsed = byId<HTMLOutputElement>('elapsed');
const duration = byId<HTMLOutputElement>('duration');
const play = byId<HTMLButtonElement>('control-play');
const restart = byId<HTMLButtonElement>('control-restart');
const back = byId<HTMLButtonElement>('control-back');
const forward = byId<HTMLButtonElement>('control-forward');
const repeat = byId<HTMLButtonElement>('control-repeat');
const mute = byId<HTMLButtonElement>('mute-button');
const fullscreen = byId<HTMLButtonElement>('fullscreen-button');
const motion = byId<HTMLButtonElement>('motion-button');
const status = byId('player-status');
const retry = byId<HTMLButtonElement>('retry-track');
const title = byId('track-title');
const soundtrack = byId('track-soundtrack');
const credits = byId('track-credits');
const voiceIndicator = byId('voice-indicator');
const cover = byId<HTMLImageElement>('cover-image');
const lyricCover = byId<HTMLImageElement>('lyric-cover-image');
const alignmentNote = byId('alignment-note');
const lyricScroll = byId('lyric-scroll');
const lyricList = byId('lyric-lines');
const readingLyrics = byId('reading-lyrics');
const lyricSection = byId('lyric-section');
const lyricEmpty = byId('lyric-empty');
const followButton = byId<HTMLButtonElement>('follow-lyrics');
const transcript = byId<HTMLDetailsElement>('lyrics-transcript');
const transcriptBody = byId('transcript-body');

const base = new URL(location.href);
const meter = new AudioMeter(audio);
const towers = new AudioTowers(byId<HTMLCanvasElement>('audio-towers'), audio, meter);
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const modeButtons = Array.from(room.querySelectorAll<HTMLButtonElement>('[data-view]'));
const voiceLabels = {
  ...voices,
  SMOKE: 'Sydney Smoke',
  BELLINI: 'Sydney Bellini',
  BOTH: 'Smoke e Bellini',
  CHOIR: 'Coro',
  SMOKE_AND_CHOIR: 'Smoke e coro',
  BELLINI_AND_CHOIR: 'Bellini e coro',
  INSTRUMENTAL: 'Pausa',
};

let motionPaused = motionPreference.matches;
let manualMotion = false;
let muted = false;
let unmutedVolume = Number(volume.value);
let following = true;
let loadFailed = false;
let loadPending = false;
let track: Track | undefined;

let lyricFrame = 0;
let finaleStart: number | undefined;
let previousLyricTime = 0;
let activeLines: number[] = [];
let sectionStarts: Array<{ time: number; label: string }> = [];
let lyricElements: Array<{
  element: HTMLElement;
  timed: boolean;
  words: { time: TimedText; element: HTMLSpanElement }[];
}> = [];

function formatTime(seconds: number): string {
  const whole = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60);
  const clock = `${minutes % 60}:${String(whole % 60).padStart(2, '0')}`;
  return hours ? `${hours}:${clock.padStart(5, '0')}` : clock;
}

function setStatus(message = '', canRetry = false): void {
  status.textContent = message;
  retry.hidden = !canRetry;
}

function setIcon(button: HTMLButtonElement, icon: string, label: string): void {
  button.querySelector('use')?.setAttribute('href', `#mp-icon-${icon}`);
  button.setAttribute('aria-label', label);
  button.title = label;
}

function setPressed(button: HTMLButtonElement, pressed: boolean): void {
  button.setAttribute('aria-pressed', String(pressed));
}

function setProgress(input: HTMLInputElement, ratio: number): void {
  input.style.setProperty('--progress', `${Math.max(0, Math.min(1, ratio)) * 100}%`);
}

function updateTimeline(): void {
  const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
  const time = audio.currentTime;
  const elapsedText = formatTime(time);
  const durationText = formatTime(total);
  if (elapsed.value !== elapsedText) elapsed.value = elapsedText;
  if (duration.value !== durationText) duration.value = durationText;
  seek.disabled = !total || loadFailed;
  seek.max = String(total);
  seek.value = String(time);
  seek.setAttribute('aria-valuetext', `${elapsedText} de ${durationText}`);
  setProgress(seek, total ? time / total : 0);
  for (const button of [restart, back, forward]) button.disabled = seek.disabled;
}

function seekTo(time: number): void {
  if (seek.disabled || !Number.isFinite(time)) return;
  audio.currentTime = Math.max(0, Math.min(audio.duration, time));
  updateTimeline();
  syncLyrics();
}

function updateVolume(): void {
  const level = Number(volume.value);
  const silent = muted || level === 0;
  meter.setVolume(level, silent);
  setPressed(mute, silent);
  setIcon(mute, silent ? 'mute' : 'volume', silent ? 'Ativar som' : 'Silenciar');
  volume.setAttribute('aria-valuetext', `${Math.round(level * 100)}%`);
  setProgress(volume, muted ? 0 : level);
}

function toggleMute(): void {
  if (Number(volume.value) === 0) {
    volume.value = String(unmutedVolume || 0.85);
    muted = false;
  } else {
    muted = !muted;
  }
  updateVolume();
}

function followActiveLine(): void {
  const index = activeLines.at(-1);
  if (index === undefined || room.dataset.mode === 'immersive') return;
  const target = lyricElements[index]?.element;
  if (!target) return;
  const viewport = lyricScroll.getBoundingClientRect();
  const line = target.getBoundingClientRect();
  const top =
    lyricScroll.scrollTop + line.top - viewport.top - Math.max(8, (viewport.height - line.height) * 0.31);
  lyricScroll.scrollTo({ top, behavior: motionPaused ? 'instant' : 'smooth' });
}

function syncFinale(lines: Lyric[], indices: number[], time: number): void {
  if (audio.seeking || time < previousLyricTime) finaleStart = undefined;
  previousLyricTime = time;
  if (!audio.seeking && !audio.paused && !audio.ended && finaleStart === undefined) {
    const finale = indices.find((index) => lines[index].finale);
    if (finale !== undefined && lines[finale].start !== null) {
      finaleStart = lines[finale].start;
    }
  }
  if (
    motionPaused ||
    finaleStart === undefined ||
    !Number.isFinite(audio.duration) ||
    audio.duration <= finaleStart
  ) {
    room.style.removeProperty('--finale-progress');
    return;
  }
  const progress = Math.max(0, Math.min(1, (time - finaleStart) / (audio.duration - finaleStart)));
  room.style.setProperty('--finale-progress', String(progress));
}

function syncLyrics(): void {
  if (!track?.lines.length) return;
  const time = audio.currentTime;
  const indices = currentLineIndices(track.lines, time);
  syncFinale(track.lines, indices, time);
  const changed =
    indices.length !== activeLines.length || indices.some((index, at) => index !== activeLines[at]);
  if (changed) {
    for (const index of activeLines) {
      if (indices.includes(index)) continue;
      const item = lyricElements[index];
      if (!item) continue;
      item.element.removeAttribute('aria-current');
      for (const { element } of item.words) element.removeAttribute('data-active');
    }
    for (const index of indices) lyricElements[index]?.element.setAttribute('aria-current', 'true');
    activeLines = indices;
    const activeEntries = indices.map((index) => track!.lines[index]);
    const vocalLines = activeEntries.filter((line) => line.voice !== 'INSTRUMENTAL');
    const identities = new Set(vocalLines.map((line) => line.voice));
    const paired =
      identities.has('BOTH') ||
      ((identities.has('SMOKE') || identities.has('SMOKE_AND_CHOIR')) &&
        (identities.has('BELLINI') || identities.has('BELLINI_AND_CHOIR')));
    const voice = paired
      ? 'BOTH'
      : vocalLines.at(-1)?.voice ?? activeEntries.at(-1)?.voice;
    const choir = vocalLines.some((line) => line.choir || line.voice.includes('CHOIR'));
    if (voice) {
      room.dataset.voice = voice;
      voiceIndicator.textContent =
        choir && voice === 'BOTH' ? 'Smoke, Bellini e coro' : voiceLabels[voice];
      voiceIndicator.hidden = false;
    } else {
      delete room.dataset.voice;
      voiceIndicator.hidden = true;
    }
    room.dataset.choir = String(choir);
    towers.setVoiceContext(voice, choir);
    if (following) followActiveLine();
  }
  let label = '';
  for (const section of sectionStarts) {
    if (section.time > time) break;
    label = section.label;
  }
  if (lyricSection.textContent !== label) lyricSection.textContent = label;
  lyricSection.hidden = !label;
  for (const index of indices) {
    const item = lyricElements[index];
    if (!item) continue;
    for (const { time: word, element } of item.words) {
      element.toggleAttribute('data-active', word.start <= time && time < word.end);
    }
  }
}

function lyricTick(): void {
  updateTimeline();
  syncLyrics();
  lyricFrame = requestAnimationFrame(lyricTick);
}

function updateFrames(): void {
  towers.setState(!motionPaused, !document.hidden);
  const shouldRun = !document.hidden && !audio.paused && !audio.ended;
  if (shouldRun && !lyricFrame) {
    lyricFrame = requestAnimationFrame(lyricTick);
  } else if (!shouldRun && lyricFrame) {
    cancelAnimationFrame(lyricFrame);
    lyricFrame = 0;
  }
}

function syncPlayback(): void {
  const playing = !audio.paused && !audio.ended;
  room.dataset.playing = String(playing);
  const playLabel = audio.ended ? 'Reproduzir novamente' : 'Reproduzir';
  setIcon(play, playing ? 'pause' : 'play', playing ? 'Pausar' : playLabel);
  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
  }
  updateTimeline();
  syncLyrics();
  updateFrames();
}

function playTrack(): void {
  if (!track || loadFailed) return;
  meter.activate();
  if (audio.ended) seekTo(0);
  void audio.play().catch((error: unknown) => {
    if (error instanceof DOMException && error.name === 'AbortError') return;
    if (audio.error) {
      showAudioError();
    } else {
      setStatus('Toque em Reproduzir para iniciar a música.');
    }
  });
}

function togglePlay(): void {
  if (audio.paused || audio.ended) playTrack();
  else audio.pause();
}

function lyricContent(
  line: Lyric,
  text: HTMLSpanElement
): { time: TimedText; element: HTMLSpanElement }[] {
  const value = line.text || (line.voice === 'INSTRUMENTAL' ? 'Pausa instrumental' : '');
  if (!line.words.length) {
    text.textContent = value;
    return [];
  }

  const fragment = document.createDocumentFragment();
  const words: { time: TimedText; element: HTMLSpanElement }[] = [];
  let cursor = 0;
  for (const word of line.words) {
    const start = value.indexOf(word.text, cursor);
    if (start < 0 || !word.text) {
      text.textContent = value;
      return [];
    }
    fragment.append(value.slice(cursor, start));
    const element = document.createElement('span');
    element.className = 'lyric-word';
    element.textContent = word.text;
    fragment.append(element);
    words.push({ time: word, element });
    cursor = start + word.text.length;
  }
  fragment.append(value.slice(cursor));
  text.append(fragment);
  return words;
}

function renderTranscript(container: HTMLElement, entries: TranscriptEntry[]): void {
  for (const { kind, text } of entries) {
    const element = document.createElement(kind === 'section' ? 'h3' : 'p');
    element.className = `reading-${kind}`;
    if (kind === 'blank') element.setAttribute('aria-hidden', 'true');
    element.textContent = text;
    container.append(element);
  }
}

function renderLyrics(manifest: Track, { preservePosition = false } = {}): void {
  const scrollTop = lyricScroll.scrollTop;
  const wasFollowing = following;
  delete room.dataset.voice;
  delete room.dataset.choir;
  voiceIndicator.hidden = true;
  lyricList.replaceChildren();
  readingLyrics.replaceChildren();
  transcriptBody.replaceChildren();
  lyricScroll.scrollTop = 0;
  lyricSection.textContent = '';
  lyricSection.hidden = true;

  const hasTimedLyrics = manifest.timedCount > 0;
  const hasTranscript = manifest.transcript.length > 0;
  lyricList.hidden = !hasTimedLyrics;
  lyricEmpty.hidden = hasTimedLyrics || hasTranscript;
  readingLyrics.hidden = hasTimedLyrics || !hasTranscript;
  transcript.hidden = !hasTimedLyrics;

  if (manifest.alignmentPending) {
    alignmentNote.textContent =
      'Sincronização pendente. A letra integral está disponível para leitura durante a reprodução.';
    alignmentNote.hidden = false;
  } else if (manifest.untimedCount > 0) {
    alignmentNote.textContent =
      'Sincronização ativa nas passagens validadas; trechos suaves ou sobrepostos seguem visíveis para leitura contínua.';
    alignmentNote.hidden = false;
  } else {
    alignmentNote.hidden = true;
  }

  lyricScroll.setAttribute('aria-label', hasTimedLyrics ? 'Letras sincronizadas' : 'Letra para leitura');
  finaleStart = undefined;
  previousLyricTime = 0;
  room.style.removeProperty('--finale-progress');
  activeLines = [];
  sectionStarts = [];
  following = !preservePosition || wasFollowing;
  followButton.hidden = following || !hasTimedLyrics;

  if (hasTranscript) {
    renderTranscript(hasTimedLyrics ? transcriptBody : readingLyrics, manifest.transcript);
  }

  let lastSection: string | undefined;
  lyricElements = manifest.lines.map((line) => {
    const listItem = document.createElement('li');
    const voice = document.createElement('span');
    voice.className = 'lyric-voice';
    const voiceLabel =
      line.choir && line.voice === 'BOTH' ? 'Smoke, Bellini e coro' : voiceLabels[line.voice];
    voice.append(voiceLabel);

    const text = document.createElement('span');
    text.className = 'lyric-text';
    const words = lyricContent(line, text);

    let container: HTMLElement;
    if (line.timed && line.start !== null) {
      const button = document.createElement('button');
      button.className = 'lyric-button';
      button.type = 'button';
      button.dataset.voice = line.voice;
      button.dataset.start = String(line.start);
      if (line.id) button.dataset.lyricId = line.id;
      const time = document.createElement('span');
      time.className = 'lyric-time';
      time.textContent = formatTime(line.start);
      voice.append(time);
      button.append(voice, text);
      const targetTime = line.start;
      button.addEventListener('click', () => seekTo(targetTime));
      container = button;

      if (line.section && line.section !== lastSection) {
        const label = manifest.sections.get(line.section);
        if (label) sectionStarts.push({ time: line.start, label });
      }
      lastSection = line.section;
    } else {
      const block = document.createElement('div');
      block.className = 'lyric-untimed';
      block.dataset.voice = line.voice;
      if (line.id) block.dataset.lyricId = line.id;
      block.append(voice, text);
      container = block;
    }

    listItem.append(container);
    lyricList.append(listItem);
    return { element: container, timed: line.timed, words };
  });

  if (preservePosition) lyricScroll.scrollTop = scrollTop;
}

function updateMediaMetadata(manifest: Track, artwork?: URL, official = false): void {
  if (!('mediaSession' in navigator) || !('MediaMetadata' in window)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: manifest.title,
    artist: 'WHITEWAKE',
    album: manifest.soundtrack,
    artwork: artwork
      ? [{ src: artwork.href, ...(official ? { sizes: '500x500', type: 'image/webp' } : {}) }]
      : [],
  });
}

function showAudioError(): void {
  loadFailed = true;
  play.disabled = true;
  repeat.disabled = true;
  setStatus('Não foi possível carregar o áudio.', true);
  syncPlayback();
}

async function loadTrack(): Promise<void> {
  if (loadPending) return;
  loadPending = true;
  loadFailed = false;
  const retryFocused = document.activeElement === retry;
  setStatus('Carregando faixa…');
  play.disabled = true;
  repeat.disabled = true;
  try {
    const response = await fetch(new URL('track.json', location.href), {
      credentials: 'same-origin',
      redirect: 'error',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw new Error('Track manifest unavailable.');
    const source: unknown = await response.json();
    const manifest = parseTrack(source);
    const file = localAsset(base, manifest.audio ?? 'track.mp3');
    if (!file) throw new Error('Track filename is invalid.');
    const artwork = manifest.cover ? localAsset(base, manifest.cover) : undefined;
    track = manifest;
    title.textContent = manifest.title;
    soundtrack.textContent = manifest.soundtrack;
    document.title = `${manifest.title} · WHITEWAKE`;
    credits.textContent = manifest.credits ?? '';
    credits.hidden = !manifest.credits;
    cover.hidden = true;
    lyricCover.hidden = true;
    const officialCover = manifest.cover === 'cover.webp' && Boolean(artwork);
    delete room.dataset.cover;
    room.style.removeProperty('--official-cover');
    if (artwork) {
      cover.alt = officialCover
        ? 'Capa oficial da trilha sonora, com Sydney Smoke e Sydney Bellini'
        : '';
      cover.src = artwork.href;
    } else {
      cover.removeAttribute('src');
    }
    towers.setCues(manifest.cues);
    renderLyrics(manifest);
    updateMediaMetadata(manifest, artwork, officialCover);
    audio.src = file.href;
    audio.load();
    play.disabled = false;
    repeat.disabled = false;
    if (retryFocused) play.focus();
    syncPlayback();
  } catch {
    showAudioError();
    setStatus('Não foi possível carregar a faixa.', true);
  } finally {
    loadPending = false;
  }
}

function releaseFollowing(): void {
  if (!track?.timedCount || !following) return;
  following = false;
  followButton.hidden = false;
}

function setMotionPreference(): void {
  room.dataset.motion = motionPaused ? 'off' : 'on';
  setPressed(motion, motionPaused);
  const label = motionPaused ? 'Ativar movimento' : 'Pausar movimento';
  motion.title = label;
  motion.setAttribute('aria-label', label);
  syncLyrics();
  updateFrames();
}

async function toggleFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await room.requestFullscreen();
  } catch {
    setStatus('Tela cheia indisponível neste navegador.');
  }
}

function keyboardShortcut(event: KeyboardEvent): void {
  if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || event.repeat) {
    return;
  }
  const target = event.target;
  if (
    target instanceof Element &&
    target.closest('button,input,textarea,select,summary,[contenteditable],#lyric-scroll')
  ) {
    return;
  }
  switch (event.key.toLowerCase()) {
    case ' ':
    case 'k':
      togglePlay();
      break;
    case 'arrowleft':
      seekTo(audio.currentTime - 10);
      break;
    case 'arrowright':
      seekTo(audio.currentTime + 10);
      break;
    case 'm':
      toggleMute();
      break;
    case 'f':
      if (fullscreen.hidden) return;
      void toggleFullscreen();
      break;
    default:
      return;
  }
  event.preventDefault();
}

cover.addEventListener('load', () => {
  cover.hidden = false;
  if (track?.cover === 'cover.webp') {
    room.dataset.cover = 'official';
    room.style.setProperty('--official-cover', `url("${cover.src}")`);
    lyricCover.alt = cover.alt;
    lyricCover.src = cover.src;
    lyricCover.hidden = false;
  }
});

cover.addEventListener('error', () => {
  cover.hidden = true;
  lyricCover.hidden = true;
  room.style.removeProperty('--official-cover');
  delete room.dataset.cover;
});

play.addEventListener('click', togglePlay);
restart.addEventListener('click', () => seekTo(0));
back.addEventListener('click', () => seekTo(audio.currentTime - 10));
forward.addEventListener('click', () => seekTo(audio.currentTime + 10));
seek.addEventListener('input', () => seekTo(Number(seek.value)));
repeat.addEventListener('click', () => {
  audio.loop = !audio.loop;
  setPressed(repeat, audio.loop);
});
volume.addEventListener('input', () => {
  muted = false;
  if (Number(volume.value) > 0) unmutedVolume = Number(volume.value);
  updateVolume();
});
mute.addEventListener('click', toggleMute);
retry.addEventListener('click', () => void loadTrack());

for (const event of [
  'play',
  'pause',
  'ended',
  'seeking',
  'seeked',
  'durationchange',
  'timeupdate',
  'loadedmetadata',
]) {
  audio.addEventListener(event, syncPlayback);
}

audio.addEventListener('waiting', () => {
  if (!audio.paused && !loadFailed) setStatus('Carregando áudio…');
});
for (const event of ['playing', 'canplay']) {
  audio.addEventListener(event, () => {
    if (!loadFailed) setStatus();
  });
}
audio.addEventListener('error', showAudioError);
document.addEventListener('visibilitychange', syncPlayback);
document.addEventListener('keydown', keyboardShortcut);

lyricScroll.addEventListener('wheel', releaseFollowing, { passive: true });
lyricScroll.addEventListener('touchmove', releaseFollowing, { passive: true });
lyricScroll.addEventListener('pointerdown', (event) => {
  if (event.target === lyricScroll) releaseFollowing();
});
lyricScroll.addEventListener('focusin', (event) => {
  if (event.target instanceof HTMLElement && event.target.matches('.lyric-button:focus-visible')) {
    releaseFollowing();
  }
});
lyricScroll.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowUp', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
    releaseFollowing();
  }
});
followButton.addEventListener('click', () => {
  following = true;
  followButton.hidden = true;
  lyricScroll.focus({ preventScroll: true });
  followActiveLine();
});

function showMode(view: string): void {
  const button = modeButtons.find((mode) => mode.dataset.view === view);
  if (!button) return;
  room.dataset.mode = view;
  for (const mode of modeButtons) setPressed(mode, mode === button);
  if (following) followActiveLine();
}

function openLinkedMode(): void {
  const view = location.hash.slice(1);
  if (view) showMode(view);
}

for (const button of modeButtons) {
  button.addEventListener('click', () => showMode(button.dataset.view ?? 'now'));
}
window.addEventListener('hashchange', openLinkedMode);
openLinkedMode();

motion.addEventListener('click', () => {
  manualMotion = true;
  motionPaused = !motionPaused;
  setMotionPreference();
});
motionPreference.addEventListener('change', (event) => {
  if (manualMotion) return;
  motionPaused = event.matches;
  setMotionPreference();
});
fullscreen.hidden = !document.fullscreenEnabled || typeof room.requestFullscreen !== 'function';
fullscreen.addEventListener('click', () => void toggleFullscreen());
document.addEventListener('fullscreenchange', () => {
  const active = Boolean(document.fullscreenElement);
  setIcon(fullscreen, active ? 'shrink' : 'full', active ? 'Sair da tela cheia' : 'Abrir tela cheia');
});

if ('mediaSession' in navigator) {
  const actions: Partial<Record<MediaSessionAction, MediaSessionActionHandler>> = {
    play: playTrack,
    pause: () => audio.pause(),
    stop: () => {
      audio.pause();
      seekTo(0);
    },
    seekbackward: ({ seekOffset }) => seekTo(audio.currentTime - (seekOffset ?? 10)),
    seekforward: ({ seekOffset }) => seekTo(audio.currentTime + (seekOffset ?? 10)),
    seekto: ({ seekTime }) => {
      if (seekTime !== undefined) seekTo(seekTime);
    },
  };
  for (const [action, handler] of Object.entries(actions)) {
    try {
      navigator.mediaSession.setActionHandler(action as MediaSessionAction, handler);
    } catch {
      // Media Session action support varies by browser.
    }
  }
}

setMotionPreference();
updateVolume();
void loadTrack();
