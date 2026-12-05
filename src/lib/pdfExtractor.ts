/**
 * Lazy PDF text extractor: pdfjs-dist is imported dynamically so it never
 * appears in the initial JS bundle (saves ~443 KB / 133 KB gzip at startup).
 */
export async function extractPdfTextLocally(file: File): Promise<{ text: string; pageCount: number }> {
  // Dynamic import — Vite puts this in a separate chunk loaded only here
  const [pdfjsLib, { default: pdfWorkerUrl }] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);

  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl as unknown as string;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pages: string[] = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const lineParts: string[] = [];
    let lastY: number | null = null;

    for (const item of textContent.items) {
      if ('str' in item) {
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          lineParts.push('\n');
        }
        lineParts.push(item.str);
        if (item.hasEOL) lineParts.push('\n');
        lastY = y;
      }
    }
    pages.push(lineParts.join(' ').replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n'));
  }

  return {
    text: pages.join('\n\n').trim(),
    pageCount: pdf.numPages,
  };
}
