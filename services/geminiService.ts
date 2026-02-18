
import { GoogleGenAI } from "@google/genai";
import { RAGResult, CitedChunk } from "../types";

export class GeminiRAGService {
  private ai: GoogleGenAI;
  private modelName: string = 'gemini-3-flash-preview';

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateAnswer(query: string, contextParts: CitedChunk[]): Promise<RAGResult> {
    try {
      const contextText = contextParts.length > 0 
        ? contextParts
            .map((p, i) => `[Source ${i + 1}: ${p.source}]\n${p.content}`)
            .join('\n\n---\n\n')
        : "No relevant content found in the documents.";

      const systemPrompt = `
        You are an expert Research Assistant. Use the provided context to answer the user's question accurately.
        
        RULES:
        1. Use Markdown for formatting (headings, lists, bold text).
        2. Citations MUST be formatted as strictly [1], [2], etc., corresponding to the Source index.
        3. IMPORTANT: Do NOT include a "Sources" or "References" section at the end.
        4. If the information is missing from the provided context, state that clearly.
        5. Provide a professional, clean, and helpful response.
      `;

      const userContent = `
        CONTEXT:
        ${contextText}

        USER QUESTION:
        ${query}
      `;

      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: [{ role: 'user', parts: [{ text: userContent }] }],
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.1,
          topP: 0.95,
        }
      });

      // Directly access .text property
      const answer = response.text || "I was unable to find an answer based on the provided documents.";
      const sources = Array.from(new Set(contextParts.map(p => p.source)));
      
      return {
        answer,
        sources,
        citedChunks: contextParts
      };
    } catch (error: any) {
      console.error("Gemini RAG Service Error:", error);
      throw new Error(error?.message || "Internal RAG engine error.");
    }
  }
}
