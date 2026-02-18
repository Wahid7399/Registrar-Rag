
import { Document } from '../types';

/**
 * Splits text into overlapping chunks for better context retention.
 */
export const chunkText = (text: string, chunkSize: number = 800, overlap: number = 100): string[] => {
  if (chunkSize <= overlap) chunkSize = overlap + 100; // Safety against infinite loop
  
  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    const endIndex = Math.min(startIndex + chunkSize, text.length);
    chunks.push(text.substring(startIndex, endIndex));
    startIndex += chunkSize - overlap;
    
    // Safety break
    if (startIndex >= text.length) break;
  }

  return chunks;
};

/**
 * Performs keyword-based similarity search to retrieve relevant chunks.
 */
export const retrieveContext = (query: string, documents: Document[], topK: number = 5): { content: string, source: string }[] => {
  const queryWords = query.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  
  if (queryWords.length === 0 && query.trim().length > 0) {
    // If no words > 3 chars, use shorter words but exclude common ones
    queryWords.push(...query.toLowerCase().split(/\W+/).filter(w => w.length > 1));
  }

  if (queryWords.length === 0) return [];

  const results: { content: string, source: string, score: number }[] = [];

  documents.forEach(doc => {
    doc.chunks.forEach(chunk => {
      let score = 0;
      const lowerChunk = chunk.toLowerCase();
      
      queryWords.forEach(word => {
        // Boost scores for exact matches
        if (lowerChunk.includes(word)) {
          score += 1;
          // Bonus for whole word match
          if (new RegExp(`\\b${word}\\b`).test(lowerChunk)) {
            score += 2;
          }
        }
      });

      if (score > 0) {
        results.push({ content: chunk, source: doc.name, score });
      }
    });
  });

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(({ content, source }) => ({ content, source }));
};
