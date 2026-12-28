import { toPng } from 'html-to-image';

export async function exportElementAsPng(element: HTMLElement, fileName: string): Promise<void> {
  // Ensure web fonts and images settle before capturing
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: undefined,
  });

  const link = document.createElement('a');
  const cleanName = fileName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || '2027-poster';
  link.download = `${cleanName}-dec-2027-poster.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
