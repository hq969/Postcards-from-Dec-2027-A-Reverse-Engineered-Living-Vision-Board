import LZString from 'lz-string';
import { VisionBoardSchema, type VisionBoard } from '../../shared/types';
import { THEMES } from '../../shared/themes';

export function buildShareUrl(board: VisionBoard): string {
  // Replace huge inline base64 images with theme cover path so URLs stay compact and shareable
  const shareable: VisionBoard = {
    ...board,
    coverImage: board.coverImage.startsWith('data:') ? THEMES[board.aesthetic].coverImage : board.coverImage,
  };
  const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(shareable));
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = `issue=${compressed}`;
  return url.toString();
}

export function readBoardFromUrlHash(): VisionBoard | null {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith('#issue=')) return null;
    const encoded = hash.slice('#issue='.length);
    const jsonStr = LZString.decompressFromEncodedURIComponent(encoded);
    if (!jsonStr) return null;
    const parsed = VisionBoardSchema.safeParse(JSON.parse(jsonStr));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
