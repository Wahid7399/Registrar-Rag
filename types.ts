
export interface Document {
  id: string;
  name: string;
  content: string;
  type: string;
  size: number;
  uploadedAt: Date;
  chunks: string[];
}

export interface CitedChunk {
  content: string;
  source: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  sources?: string[];
  citedChunks?: CitedChunk[];
}

export interface RAGResult {
  answer: string;
  sources: string[];
  citedChunks: CitedChunk[];
}

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  QUERYING = 'QUERYING',
}
