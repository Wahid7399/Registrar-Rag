
import * as pdfjsLib from 'pdfjs-dist';

// Setting workerSrc to a reliable matched version from cdnjs
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';

/**
 * Extracts all text content from a PDF file with improved error resilience.
 */
export const extractTextFromPDF = async (file: File): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      try {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + '\n\n';
      } catch (pageError) {
        console.warn(`Could not parse page ${i} of PDF`, pageError);
      }
    }

    if (!fullText.trim()) {
      throw new Error("No readable text found in PDF. It may be a scanned image.");
    }

    return fullText.trim();
  } catch (error: any) {
    console.error("Critical PDF Parsing Error:", error);
    throw new Error(error?.message || "Failed to process PDF file.");
  }
};
