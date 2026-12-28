import type { VisionBoard } from '../../shared/types';

const LIBRARY_KEY = 'postcards_2027_library_v1';
const ACTIVE_KEY = 'postcards_2027_active_id_v1';

export function loadSavedBoards(): VisionBoard[] {
  try {
    const raw = window.localStorage.getItem(LIBRARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VisionBoard[]) : [];
  } catch {
    return [];
  }
}

export function saveBoardToLibrary(board: VisionBoard): VisionBoard[] {
  const existing = loadSavedBoards().filter((b) => b.id !== board.id);
  const next = [board, ...existing].slice(0, 12);
  try {
    window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(next));
  } catch {
    // Handle storage quota gracefully if a custom base64 cover image is huge
    const ext = board.aesthetic === 'linen' ? 'jpg' : 'svg';
    const stripped = { ...board, coverImage: `/images/cover-${board.aesthetic}.${ext}` };
    const safeNext = [stripped, ...existing].slice(0, 12);
    try {
      window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(safeNext));
      return safeNext;
    } catch {
      return existing;
    }
  }
  return next;
}

export function deleteBoardFromLibrary(id: string): VisionBoard[] {
  const next = loadSavedBoards().filter((b) => b.id !== id);
  try {
    window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadLastActiveId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function saveLastActiveId(id: string | null): void {
  try {
    if (id) {
      window.localStorage.setItem(ACTIVE_KEY, id);
    } else {
      window.localStorage.removeItem(ACTIVE_KEY);
    }
  } catch {
    // ignore
  }
}
