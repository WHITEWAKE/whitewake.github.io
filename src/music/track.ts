export const voices = {
  SMOKE: 'Smoke',
  BELLINI: 'Bellini',
  BOTH: 'Smoke & Bellini',
  CHOIR: 'Choir',
  SMOKE_AND_CHOIR: 'Smoke & Choir',
  BELLINI_AND_CHOIR: 'Bellini & Choir',
  INSTRUMENTAL: 'Instrumental',
} as const;

export type Voice = keyof typeof voices;
export type TimedText = { start: number; end: number; text: string };
export type Lyric = {
  id?: string;
  kind: 'verse' | 'pause';
  start: number | null;
  end: number | null;
  timed: boolean;
  text: string;
  voice: Voice;
  section?: string;
  words: TimedText[];
  finale: boolean;
  choir: boolean;
};
export type Cue = { time: number; strength: number };
export type TranscriptEntry = { kind: 'section' | 'direction' | 'verse' | 'blank'; text: string };
export type AlignmentStatus = 'approved' | 'auto-aligned' | 'pending';
export type Track = {
  title: string;
  soundtrack: string;
  credits?: string;
  cover?: string;
  audio?: string;
  alignmentStatus: AlignmentStatus;
  alignmentPending: boolean;
  timedCount: number;
  untimedCount: number;
  sections: Map<string, string>;
  lines: Lyric[];
  transcript: TranscriptEntry[];
  cues: Cue[];
};

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function string(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function timestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function trackVoice(value: unknown): Voice | undefined {
  return typeof value === 'string' && Object.hasOwn(voices, value) ? (value as Voice) : undefined;
}

function timedText(value: unknown): TimedText | undefined {
  const entry = record(value);
  if (!entry) return;
  const { start, end, text } = entry;
  if (!timestamp(start) || !timestamp(end) || end <= start || typeof text !== 'string') return;
  return { start, end, text };
}

export function parseTrack(value: unknown): Track {
  const input = record(value);
  const title = string(input?.title);
  const soundtrack = string(input?.soundtrack);
  if (!input || !title || !soundtrack || !Array.isArray(input.lines)) {
    throw new Error('Track information is incomplete.');
  }

  const sections = new Map<string, string>();
  for (const item of Array.isArray(input.sections) ? input.sections : []) {
    const section = record(item);
    const id = string(section?.id);
    const label = string(section?.label);
    if (id && label) sections.set(id, label);
  }

  const rawStatus = input.alignmentStatus;
  const alignmentStatus: AlignmentStatus =
    rawStatus === 'approved' ? 'approved' : rawStatus === 'auto-aligned' ? 'auto-aligned' : 'pending';
  const alignmentPending = alignmentStatus === 'pending';

  const lines: Lyric[] = [];
  let timedCount = 0;
  let untimedCount = 0;

  if (!alignmentPending) {
    for (const item of input.lines) {
      const entry = record(item);
      if (!entry) continue;
      const voice = trackVoice(entry.voice);
      const text = typeof entry.text === 'string' ? entry.text : '';
      if (!voice) continue;
      const kind: 'verse' | 'pause' = entry.kind === 'pause' ? 'pause' : 'verse';
      const start = entry.start;
      const end = entry.end;
      const validTiming =
        timestamp(start) &&
        timestamp(end) &&
        end > start &&
        (!timestamp(input.duration) || end <= input.duration);

      const words: TimedText[] = [];
      if (validTiming) {
        for (const wItem of Array.isArray(entry.words) ? entry.words : []) {
          const word = timedText(wItem);
          if (word && word.start >= start && word.end <= end) words.push(word);
        }
        words.sort((left, right) => left.start - right.start);
        timedCount += 1;
      } else {
        untimedCount += 1;
      }

      lines.push({
        id: string(entry.id),
        kind,
        start: validTiming ? start : null,
        end: validTiming ? end : null,
        timed: validTiming,
        text,
        voice,
        section: string(entry.section),
        words,
        finale: entry.finale === true && validTiming,
        choir: entry.choir === true,
      });
    }
  }

  const cues: Cue[] = [];
  for (const item of !alignmentPending && Array.isArray(input.cues) ? input.cues : []) {
    const cue = record(item);
    if (cue && timestamp(cue.time) && timestamp(cue.strength)) {
      cues.push({ time: cue.time, strength: Math.min(1, cue.strength) });
    }
  }
  cues.sort((left, right) => left.time - right.time);

  const transcript: TranscriptEntry[] = [];
  for (const item of Array.isArray(input.transcript) ? input.transcript : []) {
    const entry = record(item);
    const kind = entry?.kind;
    if (kind !== 'section' && kind !== 'direction' && kind !== 'verse' && kind !== 'blank') continue;
    if (typeof entry?.text === 'string') {
      transcript.push({ kind, text: entry.text });
    }
  }

  return {
    title,
    soundtrack,
    credits: string(input.credits),
    cover: string(input.cover),
    audio: string(input.audio),
    alignmentStatus,
    alignmentPending,
    timedCount,
    untimedCount,
    sections,
    lines,
    transcript,
    cues,
  };
}

export function localAsset(base: URL, value: string): URL | undefined {
  if (
    !/^(?!(?:con|prn|aux|nul|com[0-9]|lpt[0-9])\.)(?!.*\.\.)[a-z0-9][a-z0-9._-]{0,127}\.(?:wav|mp3|mpeg|m4a|aac|ogg|opus|flac|webm|png|jpe?g|webp|avif|gif)$/i.test(
      value
    )
  ) {
    return;
  }
  return new URL(value, base);
}

export function currentLineIndices(lines: Lyric[], time: number): number[] {
  const active: number[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.timed || line.start === null || line.end === null) continue;
    if (line.start <= time && time < line.end) {
      active.push(index);
    }
  }
  return active;
}
