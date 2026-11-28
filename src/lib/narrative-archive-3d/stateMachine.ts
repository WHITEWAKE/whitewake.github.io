import type { Archive3DAnimationMap, Archive3DAnimationSlot } from './contracts';

export type Archive3DState =
  | 'library'
  | 'selecting'
  | 'selected'
  | 'opening'
  | 'reading'
  | 'turning_page'
  | 'closing'
  | 'returning'
  | 'error';

export type Archive3DEvent =
  | { type: 'SELECT_BOOK'; bookId: string }
  | { type: 'HIGHLIGHT_COMPLETE' }
  | { type: 'OPEN_BOOK' }
  | { type: 'OPEN_COMPLETE' }
  | { type: 'NEXT_PAGE' }
  | { type: 'PREV_PAGE' }
  | { type: 'PAGE_TURN_COMPLETE' }
  | { type: 'CLOSE_BOOK' }
  | { type: 'CLOSE_COMPLETE' }
  | { type: 'RETURN_TO_LIBRARY' }
  | { type: 'RETURN_COMPLETE' }
  | { type: 'CANCEL' }
  | { type: 'FAIL'; reason: string }
  | { type: 'RECOVER_2D' };

/**
 * Recommended candidate clip names for Blender NLA/Action exports. Authors may
 * override any slot per book via `Archive3DAnimationMap` in `narrativeArchive.ts`.
 */
export const DEFAULT_BLENDER_CLIP_CANDIDATES: Readonly<Record<Archive3DAnimationSlot, string>> = {
  idleClosed: 'idle_closed',
  select: 'select',
  open: 'open',
  idleOpen: 'idle_open',
  turnPageForward: 'turn_page_forward',
  turnPageBackward: 'turn_page_backward',
  close: 'close',
  return: 'return',
};

const ANIMATING_STATES: ReadonlySet<Archive3DState> = new Set([
  'selecting',
  'opening',
  'turning_page',
  'closing',
  'returning',
]);

export interface Archive3DMachineSnapshot {
  state: Archive3DState;
  activeBookId: string | null;
  currentChapterIndex: number;
  totalChapters: number;
  errorReason: string | null;
  fallbackModeActive: boolean;
}

export interface Archive3DMachine {
  getSnapshot(): Readonly<Archive3DMachineSnapshot>;
  isAnimationLocked(): boolean;
  dispatch(event: Archive3DEvent): Readonly<Archive3DMachineSnapshot>;
}

/**
 * Resolves the effective GLB clip name from a book's optional custom mapping,
 * checking against the clip list actually present in the loaded GLB asset so a
 * missing animation clip never blocks book navigation.
 */
export function resolveAnimationClip(
  slot: Archive3DAnimationSlot,
  customMap: Archive3DAnimationMap | undefined,
  availableClipsInGlb: readonly string[]
): string | null {
  const configuredName = customMap?.[slot] ?? DEFAULT_BLENDER_CLIP_CANDIDATES[slot];
  return availableClipsInGlb.includes(configuredName) ? configuredName : null;
}

export function createArchive3DMachine(totalChapters: number): Archive3DMachine {
  const snapshot: Archive3DMachineSnapshot = {
    state: 'library',
    activeBookId: null,
    currentChapterIndex: 0,
    totalChapters: Math.max(1, totalChapters),
    errorReason: null,
    fallbackModeActive: false,
  };

  const isAnimationLocked = (): boolean => ANIMATING_STATES.has(snapshot.state);

  const dispatch = (event: Archive3DEvent): Readonly<Archive3DMachineSnapshot> => {
    if (event.type === 'FAIL') {
      snapshot.state = 'error';
      snapshot.errorReason = event.reason;
      snapshot.fallbackModeActive = true;
      return { ...snapshot };
    }

    if (event.type === 'RECOVER_2D') {
      snapshot.state = 'library';
      snapshot.activeBookId = null;
      snapshot.errorReason = null;
      snapshot.fallbackModeActive = true;
      return { ...snapshot };
    }

    if (event.type === 'CANCEL') {
      if (snapshot.state === 'selecting' || snapshot.state === 'selected') {
        snapshot.state = 'library';
        snapshot.activeBookId = null;
      } else if (
        snapshot.state === 'opening' ||
        snapshot.state === 'turning_page' ||
        snapshot.state === 'closing'
      ) {
        snapshot.state = 'returning';
      }
      return { ...snapshot };
    }

    // Prevent concurrent conflicting transitions while an animation state is active
    if (isAnimationLocked()) {
      switch (snapshot.state) {
        case 'selecting':
          if (event.type === 'HIGHLIGHT_COMPLETE') snapshot.state = 'selected';
          break;
        case 'opening':
          if (event.type === 'OPEN_COMPLETE') snapshot.state = 'reading';
          break;
        case 'turning_page':
          if (event.type === 'PAGE_TURN_COMPLETE') snapshot.state = 'reading';
          break;
        case 'closing':
          if (event.type === 'CLOSE_COMPLETE') snapshot.state = 'selected';
          break;
        case 'returning':
          if (event.type === 'RETURN_COMPLETE') {
            snapshot.state = 'library';
            snapshot.activeBookId = null;
          }
          break;
      }
      return { ...snapshot };
    }

    switch (snapshot.state) {
      case 'library':
        if (event.type === 'SELECT_BOOK') {
          snapshot.activeBookId = event.bookId;
          snapshot.currentChapterIndex = 0;
          snapshot.state = 'selecting';
        }
        break;

      case 'selected':
        if (event.type === 'OPEN_BOOK') {
          snapshot.state = 'opening';
        } else if (event.type === 'RETURN_TO_LIBRARY') {
          snapshot.state = 'returning';
        } else if (event.type === 'SELECT_BOOK') {
          snapshot.activeBookId = event.bookId;
          snapshot.currentChapterIndex = 0;
          snapshot.state = 'selecting';
        }
        break;

      case 'reading':
        if (event.type === 'NEXT_PAGE' && snapshot.currentChapterIndex < snapshot.totalChapters - 1) {
          snapshot.currentChapterIndex += 1;
          snapshot.state = 'turning_page';
        } else if (event.type === 'PREV_PAGE' && snapshot.currentChapterIndex > 0) {
          snapshot.currentChapterIndex -= 1;
          snapshot.state = 'turning_page';
        } else if (event.type === 'CLOSE_BOOK') {
          snapshot.state = 'closing';
        } else if (event.type === 'RETURN_TO_LIBRARY') {
          snapshot.state = 'returning';
        }
        break;

      case 'error':
        break;
    }

    return { ...snapshot };
  };

  return {
    getSnapshot: () => ({ ...snapshot }),
    isAnimationLocked,
    dispatch,
  };
}

